import express, { type Request, type Response } from "express";
import path from "path";
import { createApp } from "./server/app.js";
import { loadConfig } from "./server/config.js";

async function startServer(): Promise<void> {
  const config = loadConfig();
  const runningBundledServer = process.argv[1]?.endsWith("server.cjs") ?? false;
  const serveStatic = config.isProduction || runningBundledServer;

  const app = createApp({
    ...config,
    nodeEnv: serveStatic ? "production" : config.nodeEnv,
    isProduction: serveStatic,
  });

  if (!serveStatic) {
    // Dynamically import Vite only in development so production builds stay lean
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const clientDist = path.resolve(process.cwd(), "dist", "client");
    app.use(
      "/assets",
      express.static(path.join(clientDist, "assets"), {
        maxAge: "1y",
        immutable: true,
      })
    );
    app.use(express.static(clientDist));
    app.get("*", (_req: Request, res: Response) => {
      res.sendFile(path.join(clientDist, "index.html"));
    });
  }

  app.listen(config.port, "0.0.0.0", () => {
    console.log(
      `Mood Melody AI running on http://0.0.0.0:${config.port} (${serveStatic ? "production" : config.nodeEnv})`
    );
  });
}

startServer().catch((err) => {
  console.error("Fatal error starting Mood Melody server:", err);
  process.exit(1);
});
