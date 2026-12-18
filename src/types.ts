export interface Track {
  id: string;
  title: string;
  artist: string;
  album: string;
  imageUrl: string;
  previewUrl: string;
  reason?: string;
  spotifyUrl: string;
}

export interface RecommendationMeta {
  source: "gemini" | "fallback";
  cached: boolean;
  spotifyVerifiedCount: number;
  latencyMs: number;
}

export type MusicRegion = "Indian" | "Western" | "K-pop" | "Global Pop";

export type MoodEmotion =
  | "Happy"
  | "Calm"
  | "Motivated"
  | "Heartbroken"
  | "Focused"
  | "Energetic"
  | "Romantic";

export type EnergyLevel = "Chill & Low" | "Steady & Mid" | "Vibrant & High";

export type ServicePreference = "spotify" | "youtube";

export interface MoodPrefState {
  region: MusicRegion;
  genre: string;
  emotion: MoodEmotion;
  energy: EnergyLevel;
  customPrefs: string;
}

export interface SpotifyUser {
  id: string;
  displayName: string;
  imageUrl?: string;
  product?: string;
}
