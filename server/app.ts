import express, { type Express, type Request, type Response } from "express";
import { loadConfig, type AppConfig } from "./config.js";
import { createRateLimiter, securityHeaders } from "./middleware/security.js";
import { RecommendationService } from "./services/recommendations.js";
import { SpotifyService } from "./services/spotify.js";

function renderCallbackPage(opts: {
  title: string;
  heading: string;
  subtitle: string;
  accentColor: string;
  payload: Record<string, unknown>;
  targetOrigin: string;
}): string {
  const safePayload = JSON.stringify(opts.payload).replace(/</g, "\\u003c");
  const safeOrigin = JSON.stringify(opts.targetOrigin);
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>${opts.title}</title>
  </head>
  <body style="background:#050308;color:#f4f4f5;font-family:system-ui,sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;margin:0;text-align:center;">
    <div style="padding:28px;border-radius:16px;border:1px solid #27272a;max-width:420px;background:#111118;">
      <p style="font-size:1.2rem;font-weight:700;margin:0 0 8px;color:${opts.accentColor};">${opts.heading}</p>
      <p style="font-size:0.875rem;color:#a1a1aa;margin:0;">${opts.subtitle}</p>
    </div>
    <script>
      (function () {
        var payload = ${safePayload};
        var targetOrigin = ${safeOrigin};
        if (window.opener) {
          window.opener.postMessage(payload, targetOrigin);
          setTimeout(function () { window.close(); }, 900);
        } else {
          window.location.href = "/";
        }
      })();
    </script>
  </body>
</html>`;
}

export function createApp(customConfig?: Partial<AppConfig>): Express {
  const config: AppConfig = { ...loadConfig(), ...customConfig };
  const app = express();
  const startedAt = Date.now();

  const spotifyService = new SpotifyService(config);
  const recommendationService = new RecommendationService(config, spotifyService);
  const recommendRateLimit = createRateLimiter(config.rateLimitMax, config.rateLimitWindowMs);

  app.disable("x-powered-by");
  app.use(securityHeaders);
  app.use(express.json({ limit: "32kb" }));

  app.get("/api/health", (_req: Request, res: Response) => {
    res.json({
      status: "ok",
      environment: config.nodeEnv,
      uptimeSeconds: Math.floor((Date.now() - startedAt) / 1000),
      geminiConfigured: recommendationService.geminiConfigured,
      spotifyConfigured: spotifyService.isConfigured,
      caches: {
        playlists: recommendationService.cacheStats(),
        spotifyTracks: spotifyService.cacheStats(),
      },
    });
  });

  app.post("/api/recommendations", recommendRateLimit, async (req: Request, res: Response) => {
    const { region, genre, emotion, energy, customPrefs, spotifyToken } = req.body || {};

    if (
      typeof region !== "string" ||
      typeof genre !== "string" ||
      typeof emotion !== "string" ||
      typeof energy !== "string" ||
      !region.trim() ||
      !genre.trim() ||
      !emotion.trim() ||
      !energy.trim()
    ) {
      res.status(400).json({ error: "Missing required fields: region, genre, emotion, energy." });
      return;
    }

    const result = await recommendationService.recommend({
      region,
      genre,
      emotion,
      energy,
      customPrefs: typeof customPrefs === "string" ? customPrefs : "",
      spotifyToken: typeof spotifyToken === "string" ? spotifyToken : undefined,
    });

    res.json(result);
  });

  app.get("/api/auth/spotify/url", (req: Request, res: Response) => {
    const result = spotifyService.createAuthUrl(req);
    res.json(result);
  });

  app.get(["/auth/callback", "/auth/callback/"], async (req: Request, res: Response) => {
    const code = typeof req.query.code === "string" ? req.query.code : "";
    const state = typeof req.query.state === "string" ? req.query.state : "";
    const targetOrigin = spotifyService.getOrigin(req);

    if (!spotifyService.verifyAndConsumeState(state)) {
      res.status(400).send(
        renderCallbackPage({
          title: "Mood Melody — Invalid Auth State",
          heading: "Authentication State Expired",
          subtitle: "Security check failed or timed out. Please retry pairing from Mood Melody.",
          accentColor: "#ef4444",
          payload: { type: "OAUTH_AUTH_ERROR", error: "Invalid OAuth state" },
          targetOrigin,
        })
      );
      return;
    }

    if (!code || !spotifyService.isConfigured || code.startsWith("simulated_")) {
      const fallbackUser = {
        id: "sim_spotify_user",
        displayName: "VibeSeeker_633",
        imageUrl:
          "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&h=150&fit=crop&q=80",
        product: "premium",
      };
      res.send(
        renderCallbackPage({
          title: "Mood Melody — Simulated Auth",
          heading: "Simulated Session Connected",
          subtitle: "Synchronized simulated Spotify session. Closing window...",
          accentColor: "#1db954",
          payload: {
            type: "OAUTH_AUTH_SUCCESS",
            user: fallbackUser,
            accessToken: "simulated_spotify_access_token",
          },
          targetOrigin,
        })
      );
      return;
    }

    try {
      const redirectUri = spotifyService.getRedirectUri(req);
      const { user, accessToken } = await spotifyService.exchangeAuthCode(code, redirectUri);
      res.send(
        renderCallbackPage({
          title: "Mood Melody — Spotify Connected",
          heading: "Spotify Successfully Connected",
          subtitle: "Authenticated secure handshake. Synced with your Spotify profile.",
          accentColor: "#1db954",
          payload: { type: "OAUTH_AUTH_SUCCESS", user, accessToken },
          targetOrigin,
        })
      );
    } catch (err) {
      console.error("Spotify callback exchange error:", err);
      res.status(502).send(
        renderCallbackPage({
          title: "Mood Melody — Auth Fallback",
          heading: "Spotify Exchange Failed",
          subtitle: "Falling back to simulated session mode. Closing window...",
          accentColor: "#f59e0b",
          payload: {
            type: "OAUTH_AUTH_SUCCESS",
            user: {
              id: "sim_spotify_user",
              displayName: "VibeSeeker_633",
              product: "free",
            },
            accessToken: "simulated_spotify_access_token",
          },
          targetOrigin,
        })
      );
    }
  });

  app.use("/api/*", (_req: Request, res: Response) => {
    res.status(404).json({ error: "API route not found." });
  });

  return app;
}
