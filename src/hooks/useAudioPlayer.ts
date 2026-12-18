import { useCallback, useEffect, useRef, useState } from "react";
import type { Track } from "../types";

export function useAudioPlayer(tracks: Track[]) {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const shouldPlayRef = useRef(false);

  useEffect(() => {
    const audio = new Audio();
    audio.volume = volume;
    audio.loop = true;

    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onTimeUpdate = () => setProgress(audio.currentTime || 0);
    const onLoadedMetadata = () => setDuration(audio.duration || 0);

    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("loadedmetadata", onLoadedMetadata);
    audioRef.current = audio;

    return () => {
      audio.pause();
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("loadedmetadata", onLoadedMetadata);
    };
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    const track = tracks[currentTrackIndex];
    if (!audio || !track) return;

    if (audio.src !== track.previewUrl) {
      audio.pause();
      audio.src = track.previewUrl;
      setProgress(0);
      setDuration(0);
    }
    audio.volume = volume;

    if (shouldPlayRef.current) {
      audio.play().catch(() => {
        shouldPlayRef.current = false;
        setIsPlaying(false);
      });
    }
  }, [currentTrackIndex, tracks]);

  const unlockAutoplay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.src =
      "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA";
    audio.play().catch(() => {});
  }, []);

  const selectTrack = useCallback((index: number, autoplay = true) => {
    shouldPlayRef.current = autoplay;
    setCurrentTrackIndex(index);
  }, []);

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      shouldPlayRef.current = false;
      audio.pause();
    } else {
      const track = tracks[currentTrackIndex];
      if (!audio.src && track) {
        audio.src = track.previewUrl;
      }
      shouldPlayRef.current = true;
      audio.play().catch(() => {
        shouldPlayRef.current = false;
        setIsPlaying(false);
      });
    }
  }, [currentTrackIndex, isPlaying, tracks]);

  const nextTrack = useCallback(() => {
    if (tracks.length === 0) return;
    shouldPlayRef.current = true;
    setCurrentTrackIndex((prev) => (prev + 1) % tracks.length);
  }, [tracks.length]);

  const prevTrack = useCallback(() => {
    if (tracks.length === 0) return;
    shouldPlayRef.current = true;
    setCurrentTrackIndex((prev) => (prev - 1 + tracks.length) % tracks.length);
  }, [tracks.length]);

  const changeVolume = useCallback((nextVolume: number) => {
    setVolume(nextVolume);
    if (audioRef.current) {
      audioRef.current.volume = nextVolume;
    }
  }, []);

  return {
    currentTrackIndex,
    isPlaying,
    volume,
    progress,
    duration,
    unlockAutoplay,
    selectTrack,
    togglePlay,
    nextTrack,
    prevTrack,
    changeVolume,
  };
}
