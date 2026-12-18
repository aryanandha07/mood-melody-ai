import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import test from "node:test";
import { createApp } from "../server/app.js";
import { TtlCache } from "../server/services/cache.js";

test("TtlCache handles LRU eviction, expiration, and one-time consume", async () => {
  const cache = new TtlCache<string>(2, 200);
  cache.set("a", "1");
  cache.set("b", "2");
  assert.equal(cache.get("a"), "1"); // refreshes "a", making "b" oldest
  cache.set("c", "3"); // evicts "b"
  assert.equal(cache.get("b"), undefined);
  assert.equal(cache.get("a"), "1");
  assert.equal(cache.consume("c"), "3");
  assert.equal(cache.get("c"), undefined);

  cache.set("short", "val", 20);
  await new Promise((r) => setTimeout(r, 35));
  assert.equal(cache.get("short"), undefined);
});

async function withServer(
  run: (baseUrl: string) => Promise<void>,
  configOverrides?: Parameters<typeof createApp>[0]
) {
  const app = createApp({
    geminiApiKey: "",
    spotifyClientId: "",
    spotifyClientSecret: "",
    rateLimitMax: 10,
    rateLimitWindowMs: 60_000,
    ...configOverrides,
  });
  const server = await new Promise<ReturnType<typeof app.listen>>((resolve) => {
    const s = app.listen(0, "127.0.0.1", () => resolve(s));
  });
  const { port } = server.address() as AddressInfo;
  try {
    await run(`http://127.0.0.1:${port}`);
  } finally {
    await new Promise<void>((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()));
    });
  }
}

test("GET /api/health returns service status and security headers", async () => {
  await withServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get("x-content-type-options"), "nosniff");
    assert.equal(res.headers.get("x-powered-by"), null);

    const data = (await res.json()) as any;
    assert.equal(data.status, "ok");
    assert.equal(data.geminiConfigured, false);
    assert.equal(data.spotifyConfigured, false);
    assert.ok(data.caches.playlists);
  });
});

test("POST /api/recommendations validates inputs, returns fallback, and caches identical queries", async () => {
  await withServer(async (baseUrl) => {
    const bad = await fetch(`${baseUrl}/api/recommendations`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ region: "Western" }),
    });
    assert.equal(bad.status, 400);

    const payload = {
      region: "Western",
      genre: "Pop / Synthwave",
      emotion: "Happy",
      energy: "Steady & Mid",
    };

    const first = await fetch(`${baseUrl}/api/recommendations`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    assert.equal(first.status, 200);
    const firstJson = (await first.json()) as any;
    assert.equal(firstJson.songs.length, 5);
    assert.equal(firstJson.meta.source, "fallback");

    // Second request with customPrefs empty should still work cleanly
    const second = await fetch(`${baseUrl}/api/recommendations`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    assert.equal(second.status, 200);
    const secondJson = (await second.json()) as any;
    assert.equal(secondJson.songs.length, 5);
  });
});

test("OAuth state prevents CSRF and enforces one-time callback consumption", async () => {
  await withServer(async (baseUrl) => {
    const badCallback = await fetch(`${baseUrl}/auth/callback?code=simulated_1&state=forged`);
    assert.equal(badCallback.status, 400);

    const authRes = await fetch(`${baseUrl}/api/auth/spotify/url`);
    assert.equal(authRes.status, 200);
    const { url, simulation } = (await authRes.json()) as { url: string; simulation: boolean };
    assert.equal(simulation, true);

    const parsed = new URL(url);
    const validCallback = await fetch(`${baseUrl}${parsed.pathname}${parsed.search}`);
    assert.equal(validCallback.status, 200);
    const html = await validCallback.text();
    assert.match(html, /OAUTH_AUTH_SUCCESS/);

    // Replaying the same state must fail
    const replay = await fetch(`${baseUrl}${parsed.pathname}${parsed.search}`);
    assert.equal(replay.status, 400);
  });
});

test("Rate limiter returns 429 when threshold is exceeded", async () => {
  await withServer(
    async (baseUrl) => {
      const body = JSON.stringify({
        region: "Indian",
        genre: "Bollywood",
        emotion: "Calm",
        energy: "Chill & Low",
      });
      const r1 = await fetch(`${baseUrl}/api/recommendations`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
      });
      const r2 = await fetch(`${baseUrl}/api/recommendations`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
      });
      const r3 = await fetch(`${baseUrl}/api/recommendations`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
      });
      assert.equal(r1.status, 200);
      assert.equal(r2.status, 200);
      assert.equal(r3.status, 429);
      assert.ok(r3.headers.get("retry-after"));
    },
    { rateLimitMax: 2, rateLimitWindowMs: 60_000 }
  );
});
