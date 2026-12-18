import { useCallback, useEffect, useState } from "react";
import type { SpotifyUser } from "../types";

const USER_STORAGE_KEY = "mood_melody_spotify_user";
const TOKEN_STORAGE_KEY = "mood_melody_spotify_token";

export function useSpotifyAuth() {
  const [spotifyUser, setSpotifyUser] = useState<SpotifyUser | null>(() => {
    try {
      const saved = localStorage.getItem(USER_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as SpotifyUser) : null;
    } catch {
      return null;
    }
  });

  const [spotifyToken, setSpotifyToken] = useState<string | null>(() => {
    return localStorage.getItem(TOKEN_STORAGE_KEY) || null;
  });

  const [isConnecting, setIsConnecting] = useState(false);

  useEffect(() => {
    if (spotifyUser) {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(spotifyUser));
    } else {
      localStorage.removeItem(USER_STORAGE_KEY);
    }
  }, [spotifyUser]);

  useEffect(() => {
    if (spotifyToken) {
      localStorage.setItem(TOKEN_STORAGE_KEY, spotifyToken);
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  }, [spotifyToken]);

  useEffect(() => {
    const handleAuthMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) {
        return;
      }
      if (event.data?.type === "OAUTH_AUTH_SUCCESS") {
        const { user, accessToken } = event.data;
        setSpotifyUser(
          user || {
            id: "sim_spotify_user",
            displayName: "VibeSeeker_633",
            product: "free",
          }
        );
        setSpotifyToken(accessToken || "simulated_spotify_access_token");
        setIsConnecting(false);
      } else if (event.data?.type === "OAUTH_AUTH_ERROR") {
        setIsConnecting(false);
      }
    };

    window.addEventListener("message", handleAuthMessage);
    return () => window.removeEventListener("message", handleAuthMessage);
  }, []);

  const connectSpotify = useCallback(async () => {
    setIsConnecting(true);
    try {
      const response = await fetch("/api/auth/spotify/url");
      if (!response.ok) {
        throw new Error("Failed to initiate Spotify OAuth");
      }
      const { url } = (await response.json()) as { url: string };
      const width = 580;
      const height = 680;
      const left = Math.max(0, window.screen.width / 2 - width / 2);
      const top = Math.max(0, window.screen.height / 2 - height / 2);

      const authWindow = window.open(
        url,
        "mood_melody_spotify_connect",
        `width=${width},height=${height},left=${left},top=${top},status=0,resizable=1`
      );

      if (!authWindow) {
        setIsConnecting(false);
      }
    } catch (err) {
      console.error("Spotify connect error:", err);
      setIsConnecting(false);
    }
  }, []);

  const disconnectSpotify = useCallback(() => {
    setSpotifyUser(null);
    setSpotifyToken(null);
  }, []);

  return {
    spotifyUser,
    spotifyToken,
    isConnecting,
    connectSpotify,
    disconnectSpotify,
  };
}
