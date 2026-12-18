import { GoogleGenAI, Type } from "@google/genai";
import type { AppConfig } from "../config.js";
import {
  AUDIO_FALLBACK_PRESETS,
  MOOD_IMAGE_PRESETS,
  buildFallbackSongs,
  type CuratedTrack,
} from "../data/fallbackTracks.js";
import { TtlCache } from "./cache.js";
import type { SpotifyService } from "./spotify.js";

export interface RecommendationInput {
  region: string;
  genre: string;
  emotion: string;
  energy: string;
  customPrefs?: string;
  spotifyToken?: string;
}

export interface RecommendationResult {
  songs: CuratedTrack[];
  meta: {
    source: "gemini" | "fallback";
    cached: boolean;
    spotifyVerifiedCount: number;
    latencyMs: number;
  };
}

export class RecommendationService {
  private readonly aiClient: GoogleGenAI | null = null;
  private readonly playlistCache = new TtlCache<CuratedTrack[]>(120, 15 * 60 * 1000);

  constructor(
    private readonly config: AppConfig,
    private readonly spotify: SpotifyService
  ) {
    if (config.geminiApiKey) {
      this.aiClient = new GoogleGenAI({
        apiKey: config.geminiApiKey,
        httpOptions: {
          headers: { "User-Agent": "mood-melody-ai-server" },
        },
      });
    }
  }

  get geminiConfigured(): boolean {
    return this.aiClient !== null;
  }

  async recommend(input: RecommendationInput): Promise<RecommendationResult> {
    const startedAt = Date.now();
    const region = input.region.trim().slice(0, 40);
    const genre = input.genre.trim().slice(0, 60);
    const emotion = input.emotion.trim().slice(0, 40);
    const energy = input.energy.trim().slice(0, 40);
    const customPrefs = (input.customPrefs || "").trim().slice(0, 300);

    const cacheKey = customPrefs
      ? null
      : `${region.toLowerCase()}|${genre.toLowerCase()}|${emotion.toLowerCase()}|${energy.toLowerCase()}`;

    if (cacheKey) {
      const cached = this.playlistCache.get(cacheKey);
      if (cached) {
        return {
          songs: cached,
          meta: {
            source: this.aiClient ? "gemini" : "fallback",
            cached: true,
            spotifyVerifiedCount: 0,
            latencyMs: Date.now() - startedAt,
          },
        };
      }
    }

    if (!this.aiClient) {
      const fallback = buildFallbackSongs(emotion, region, energy);
      return {
        songs: fallback,
        meta: {
          source: "fallback",
          cached: false,
          spotifyVerifiedCount: 0,
          latencyMs: Date.now() - startedAt,
        },
      };
    }

    try {
      const emoKey = MOOD_IMAGE_PRESETS[emotion] ? emotion : "Calm";
      const prompt = `You are Mood Melody's neural musicologist.
Generate 5 real, popular songs available on Spotify matching these user preferences:
- Region/Style: ${region}
- Focus Genre: ${genre}
- Target Emotion: ${emotion}
- Sonic Energy: ${energy}
- Extra user notes: ${customPrefs || "none"}

For each song return:
1. "title": Exact song title
2. "artist": Primary artist name
3. "album": Album name
4. "id": Valid 22-character Spotify track ID
5. "reason": One concise, insightful sentence explaining why this track fits the emotional & sonic target.`;

      const response = await this.aiClient.models.generateContent({
        model: this.config.geminiModel,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            required: ["songs"],
            properties: {
              songs: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  required: ["id", "title", "artist", "album", "reason"],
                  properties: {
                    title: { type: Type.STRING },
                    artist: { type: Type.STRING },
                    album: { type: Type.STRING },
                    id: { type: Type.STRING },
                    reason: { type: Type.STRING },
                  },
                },
              },
            },
          },
        },
      });

      const parsed = JSON.parse(response.text?.trim() || "{}") as { songs?: any[] };
      if (!parsed.songs || parsed.songs.length === 0) {
        throw new Error("Gemini returned empty songs list.");
      }

      let spotifyVerifiedCount = 0;
      const settled = await Promise.allSettled(
        parsed.songs.slice(0, 5).map(async (song): Promise<CuratedTrack> => {
          const verified = await this.spotify.searchTrack(
            String(song.title || ""),
            String(song.artist || ""),
            input.spotifyToken
          );
          if (verified) {
            spotifyVerifiedCount += 1;
            return {
              id: verified.id,
              title: verified.title,
              artist: verified.artist,
              album: verified.album,
              imageUrl: verified.imageUrl || MOOD_IMAGE_PRESETS[emoKey],
              previewUrl: verified.previewUrl || AUDIO_FALLBACK_PRESETS[emoKey],
              spotifyUrl: verified.spotifyUrl,
              reason: String(song.reason || ""),
            };
          }
          const trackId = String(song.id || "0VjIjW4GlUZAMYd2vXMi3b").trim();
          return {
            id: trackId,
            title: String(song.title || "Unknown Track"),
            artist: String(song.artist || "Unknown Artist"),
            album: String(song.album || ""),
            imageUrl: MOOD_IMAGE_PRESETS[emoKey],
            previewUrl: AUDIO_FALLBACK_PRESETS[emoKey],
            spotifyUrl: `https://open.spotify.com/track/${trackId}`,
            reason: String(song.reason || ""),
          };
        })
      );

      const songs = settled
        .filter((r): r is PromiseFulfilledResult<CuratedTrack> => r.status === "fulfilled")
        .map((r) => r.value);

      if (songs.length === 0) {
        throw new Error("Failed to resolve any curated tracks.");
      }

      if (cacheKey) {
        this.playlistCache.set(cacheKey, songs);
      }

      return {
        songs,
        meta: {
          source: "gemini",
          cached: false,
          spotifyVerifiedCount,
          latencyMs: Date.now() - startedAt,
        },
      };
    } catch (err) {
      console.error("Gemini curation fallback triggered:", err);
      return {
        songs: buildFallbackSongs(emotion, region, energy),
        meta: {
          source: "fallback",
          cached: false,
          spotifyVerifiedCount: 0,
          latencyMs: Date.now() - startedAt,
        },
      };
    }
  }

  cacheStats() {
    return this.playlistCache.stats();
  }
}
