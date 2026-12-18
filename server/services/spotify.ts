import crypto from "crypto";
import type { Request } from "express";
import type { AppConfig } from "../config.js";
import { TtlCache } from "./cache.js";

export interface SpotifyTrackDetails {
  id: string;
  title: string;
  artist: string;
  album: string;
  imageUrl: string | null;
  previewUrl: string | null;
  spotifyUrl: string;
}

export interface SpotifyProfile {
  id: string;
  displayName: string;
  imageUrl?: string;
  product?: string;
}

const FETCH_TIMEOUT_MS = 6000;

export class SpotifyService {
  private readonly trackCache = new TtlCache<SpotifyTrackDetails | null>(400, 6 * 60 * 60 * 1000);
  private readonly oauthStates = new TtlCache<boolean>(500, 10 * 60 * 1000);
  private cachedAppToken: { token: string; expiresAt: number } | null = null;
  private inflightTokenRequest: Promise<string | null> | null = null;

  constructor(private readonly config: AppConfig) {}

  get isConfigured(): boolean {
    return Boolean(this.config.spotifyClientId && this.config.spotifyClientSecret);
  }

  getRedirectUri(req: Request): string {
    const base = this.config.appUrl || `${req.protocol}://${req.get("host")}`;
    return `${base.replace(/\/$/, "")}/auth/callback`;
  }

  getOrigin(req: Request): string {
    if (this.config.appUrl) {
      try {
        return new URL(this.config.appUrl).origin;
      } catch {
        // Fall through to request origin
      }
    }
    return `${req.protocol}://${req.get("host")}`;
  }

  createAuthUrl(req: Request): { url: string; simulation: boolean } {
    const redirectUri = this.getRedirectUri(req);
    const state = crypto.randomBytes(24).toString("hex");
    this.oauthStates.set(state, true);

    if (!this.config.spotifyClientId) {
      return {
        url: `${redirectUri}?code=simulated_auth_code&state=${encodeURIComponent(state)}`,
        simulation: true,
      };
    }

    const params = new URLSearchParams({
      response_type: "code",
      client_id: this.config.spotifyClientId,
      scope: "user-read-private user-read-email",
      redirect_uri: redirectUri,
      state,
    });

    return {
      url: `https://accounts.spotify.com/authorize?${params.toString()}`,
      simulation: false,
    };
  }

  verifyAndConsumeState(state: string | undefined): boolean {
    if (!state) return false;
    return this.oauthStates.consume(state) === true;
  }

  async getClientCredentialsToken(): Promise<string | null> {
    if (!this.isConfigured) return null;

    if (this.cachedAppToken && Date.now() < this.cachedAppToken.expiresAt) {
      return this.cachedAppToken.token;
    }

    // Deduplicate concurrent token fetches
    if (this.inflightTokenRequest) {
      return this.inflightTokenRequest;
    }

    this.inflightTokenRequest = (async () => {
      try {
        const authHeader = Buffer.from(
          `${this.config.spotifyClientId}:${this.config.spotifyClientSecret}`
        ).toString("base64");

        const response = await fetch("https://accounts.spotify.com/api/token", {
          method: "POST",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            Authorization: `Basic ${authHeader}`,
          },
          body: new URLSearchParams({ grant_type: "client_credentials" }).toString(),
          signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
        });

        if (!response.ok) {
          console.warn(`Spotify client credentials token failed with HTTP ${response.status}`);
          return null;
        }

        const data = (await response.json()) as { access_token?: string; expires_in?: number };
        if (!data.access_token) return null;

        const ttlMs = Math.max(60, (data.expires_in || 3600) - 60) * 1000;
        this.cachedAppToken = {
          token: data.access_token,
          expiresAt: Date.now() + ttlMs,
        };
        return data.access_token;
      } catch (err) {
        console.error("Failed to fetch Spotify client credentials token:", err);
        return null;
      } finally {
        this.inflightTokenRequest = null;
      }
    })();

    return this.inflightTokenRequest;
  }

  async searchTrack(title: string, artist: string, userToken?: string): Promise<SpotifyTrackDetails | null> {
    const cleanTitle = title.replace(/['"()]/g, "").trim();
    const cleanArtist = artist.split(/, |&| ft\./i)[0].replace(/['"()]/g, "").trim();
    const cacheKey = `${cleanTitle.toLowerCase()}::${cleanArtist.toLowerCase()}`;

    const cached = this.trackCache.get(cacheKey);
    if (cached !== undefined) {
      return cached;
    }

    const token =
      userToken && !userToken.startsWith("simulated_")
        ? userToken
        : await this.getClientCredentialsToken();

    if (!token) {
      return null;
    }

    try {
      const query = `track:${cleanTitle} artist:${cleanArtist}`;
      const response = await fetch(
        `https://api.spotify.com/v1/search?q=${encodeURIComponent(query)}&type=track&limit=1`,
        {
          headers: { Authorization: `Bearer ${token}` },
          signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
        }
      );

      if (!response.ok) {
        console.warn(`Spotify search "${query}" returned HTTP ${response.status}`);
        return null;
      }

      const data = (await response.json()) as { tracks?: { items?: any[] } };
      const track = data.tracks?.items?.[0];
      if (!track) {
        this.trackCache.set(cacheKey, null, 15 * 60 * 1000);
        return null;
      }

      const resolved: SpotifyTrackDetails = {
        id: track.id,
        title: track.name,
        artist: (track.artists || []).map((a: any) => a.name).join(", "),
        album: track.album?.name || "",
        imageUrl: track.album?.images?.[0]?.url || null,
        previewUrl: track.preview_url || null,
        spotifyUrl: track.external_urls?.spotify || `https://open.spotify.com/track/${track.id}`,
      };
      this.trackCache.set(cacheKey, resolved);
      return resolved;
    } catch (err) {
      console.error("Spotify track search error:", err);
      return null;
    }
  }

  async exchangeAuthCode(
    code: string,
    redirectUri: string
  ): Promise<{ user: SpotifyProfile; accessToken: string }> {
    const authHeader = Buffer.from(
      `${this.config.spotifyClientId}:${this.config.spotifyClientSecret}`
    ).toString("base64");

    const tokenResponse = await fetch("https://accounts.spotify.com/api/token", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Authorization: `Basic ${authHeader}`,
      },
      body: new URLSearchParams({
        grant_type: "authorization_code",
        code,
        redirect_uri: redirectUri,
      }).toString(),
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });

    if (!tokenResponse.ok) {
      const msg = await tokenResponse.text();
      throw new Error(`Spotify token exchange failed (${tokenResponse.status}): ${msg}`);
    }

    const tokens = (await tokenResponse.json()) as { access_token: string };
    const accessToken = tokens.access_token;

    let profileData: any = {};
    const userMeResponse = await fetch("https://api.spotify.com/v1/me", {
      headers: { Authorization: `Bearer ${accessToken}` },
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });
    if (userMeResponse.ok) {
      profileData = await userMeResponse.json();
    }

    return {
      accessToken,
      user: {
        id: profileData.id || "spotify_user",
        displayName: profileData.display_name || "Spotify User",
        imageUrl:
          profileData.images?.[0]?.url ||
          "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&h=150&fit=crop&q=80",
        product: profileData.product || "free",
      },
    };
  }

  cacheStats() {
    return this.trackCache.stats();
  }
}
