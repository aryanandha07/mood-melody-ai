import dotenv from "dotenv";

dotenv.config();

export interface AppConfig {
  port: number;
  nodeEnv: string;
  isProduction: boolean;
  geminiApiKey: string;
  geminiModel: string;
  appUrl: string;
  spotifyClientId: string;
  spotifyClientSecret: string;
  rateLimitMax: number;
  rateLimitWindowMs: number;
}

export function loadConfig(): AppConfig {
  const nodeEnv = process.env.NODE_ENV || "development";
  return {
    port: Number(process.env.PORT || 3000),
    nodeEnv,
    isProduction: nodeEnv === "production",
    geminiApiKey: (process.env.GEMINI_API_KEY || "").trim(),
    geminiModel: (process.env.GEMINI_MODEL || "gemini-2.5-flash").trim(),
    appUrl: (process.env.APP_URL || "").trim().replace(/\/$/, ""),
    spotifyClientId: (process.env.SPOTIFY_CLIENT_ID || "").trim(),
    spotifyClientSecret: (process.env.SPOTIFY_CLIENT_SECRET || "").trim(),
    rateLimitMax: Math.max(1, Number(process.env.RATE_LIMIT_MAX || 25)),
    rateLimitWindowMs: Math.max(1000, Number(process.env.RATE_LIMIT_WINDOW_MS || 60_000)),
  };
}
