import { motion } from "motion/react";
import {
  ArrowLeft,
  ExternalLink,
  HelpCircle,
  Music,
  Pause,
  Play,
  Radio,
  Shuffle,
  SkipBack,
  SkipForward,
  Sliders,
  Volume2,
  Youtube,
} from "lucide-react";
import type {
  MoodPrefState,
  RecommendationMeta,
  ServicePreference,
  Track,
} from "../types";

interface PlaylistViewProps {
  prefState: MoodPrefState;
  servicePreference: ServicePreference;
  tracks: Track[];
  meta: RecommendationMeta | null;
  isGenerating: boolean;
  generationError: string | null;
  currentTrackIndex: number;
  isPlaying: boolean;
  volume: number;
  progress: number;
  duration: number;
  onSelectTrack: (index: number) => void;
  onTogglePlay: () => void;
  onNext: () => void;
  onPrev: () => void;
  onVolumeChange: (val: number) => void;
  onRegenerate: () => void;
  onRefine: () => void;
  onReset: () => void;
}

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return "0:00";
  const mins = Math.floor(sec / 60);
  const rem = Math.floor(sec % 60);
  return `${mins}:${rem.toString().padStart(2, "0")}`;
}

export default function PlaylistView({
  prefState,
  servicePreference,
  tracks,
  meta,
  isGenerating,
  generationError,
  currentTrackIndex,
  isPlaying,
  volume,
  progress,
  duration,
  onSelectTrack,
  onTogglePlay,
  onNext,
  onPrev,
  onVolumeChange,
  onRegenerate,
  onRefine,
  onReset,
}: PlaylistViewProps) {
  const activeTrack = tracks[currentTrackIndex];
  const progressPct = duration > 0 ? Math.min(100, (progress / duration) * 100) : 0;

  return (
    <motion.div
      key="step-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="w-full max-w-5xl mx-auto"
    >
      {isGenerating ? (
        <div className="min-h-[440px] flex flex-col items-center justify-center text-center py-20 glass-panel rounded-[40px] p-10 shadow-2xl">
          <div className="relative mb-6">
            <div className="w-16 h-16 rounded-full border-2 border-white/5 border-t-[#1DB954] animate-spin" />
            <div className="absolute inset-0 flex items-center justify-center">
              <Music className="w-6 h-6 text-[#1DB954] animate-pulse" />
            </div>
          </div>
          <h3 className="text-2xl font-black text-zinc-100">Synthesizing Soundscape...</h3>
          <p className="text-zinc-400 text-sm mt-1 max-w-sm mx-auto leading-relaxed font-sans">
            Mapping {prefState.region} / {prefState.genre} coordinates for your {prefState.emotion.toLowerCase()} session.
          </p>
          <div className="mt-8 flex gap-1.5 h-6">
            <div className="w-1 bg-[#1DB954] rounded animate-audio-wave-1" />
            <div className="w-1 bg-[#7c3aed] rounded animate-audio-wave-2" />
            <div className="w-1 bg-pink-500 rounded animate-audio-wave-3" />
            <div className="w-1 bg-[#1DB954] rounded animate-audio-wave-4" />
            <div className="w-1 bg-[#7c3aed] rounded animate-audio-wave-5" />
          </div>
        </div>
      ) : generationError ? (
        <div className="glass-panel rounded-[40px] p-8 text-center max-w-md mx-auto py-12">
          <p className="text-red-400 text-base font-extrabold tracking-tight">Curation Interrupted</p>
          <p className="text-zinc-400 text-xs mt-2 mb-6 font-sans">{generationError}</p>
          <button
            type="button"
            onClick={onRefine}
            className="bg-white text-black font-extrabold hover:bg-zinc-200 text-xs px-5 py-2.5 rounded-full transition uppercase tracking-wider cursor-pointer"
          >
            Refine Preferences &amp; Retry
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[10px] font-mono text-[#1DB954] tracking-widest uppercase font-bold">
                    {prefState.region} &bull; {prefState.emotion}
                  </span>
                  {meta && (
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/5 border border-white/10 text-zinc-400">
                      {meta.source.toUpperCase()} {meta.cached ? "• CACHED" : ""} &bull; {meta.latencyMs}ms
                    </span>
                  )}
                </div>
                <h2 className="text-3xl font-black tracking-tight">Your Synthetic Wave</h2>
              </div>
              <button
                type="button"
                onClick={onReset}
                className="text-xs text-zinc-400 hover:text-white transition flex items-center gap-1 font-bold cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Start Over
              </button>
            </div>

            {tracks.map((song, idx) => {
              const isCurrent = currentTrackIndex === idx;
              const ytUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(
                `${song.title} ${song.artist}`
              )}`;
              return (
                <div
                  key={`${song.id}-${idx}`}
                  onClick={() => onSelectTrack(idx)}
                  className={`p-4 rounded-2xl border flex items-center justify-between gap-4 transition cursor-pointer ${
                    isCurrent
                      ? "bg-[#1DB954]/10 border-[#1DB954] shadow-md text-white font-bold"
                      : "bg-white/5 hover:bg-white/10 border-white/10 text-zinc-300 hover:border-white/20"
                  }`}
                >
                  <div className="flex items-center gap-3.5 flex-1 min-w-0">
                    <div className="relative w-12 h-12 rounded-xl overflow-hidden shrink-0 bg-white/5 border border-white/10">
                      <img
                        src={song.imageUrl}
                        alt={song.title}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                      {isCurrent && isPlaying ? (
                        <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                          <div className="flex gap-1 h-3 items-end">
                            <div className="w-0.5 bg-[#1DB954] rounded animate-audio-wave-1" />
                            <div className="w-0.5 bg-[#1DB954] rounded animate-audio-wave-2" />
                            <div className="w-0.5 bg-[#1DB954] rounded animate-audio-wave-3" />
                          </div>
                        </div>
                      ) : (
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition">
                          <Play className="w-4 h-4 text-white fill-white" />
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h4 className="font-bold text-sm truncate">{song.title}</h4>
                      <p className="text-xs text-zinc-400 truncate -mt-0.5 font-sans">{song.artist}</p>
                      <p className="text-[10px] text-zinc-500 truncate mt-0.5 font-mono">
                        Album: {song.album}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {isCurrent && (
                      <span className="text-[9px] bg-[#1DB954]/20 text-[#1DB954] border border-[#1DB954]/30 px-2 py-0.5 rounded font-mono uppercase font-bold">
                        ACTIVE
                      </span>
                    )}
                    <a
                      href={ytUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`p-2.5 rounded-xl border transition flex items-center gap-1.5 text-xs font-bold ${
                        servicePreference === "youtube"
                          ? "bg-red-500/20 text-red-300 border-red-500/40"
                          : "bg-white/5 text-red-400 border-white/10 hover:border-red-500/25"
                      }`}
                      title="Open on YouTube"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Youtube className="w-3.5 h-3.5 text-red-500" />
                      {servicePreference === "youtube" && (
                        <span className="hidden sm:inline">YouTube</span>
                      )}
                    </a>
                    <a
                      href={song.spotifyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`p-2.5 rounded-xl border transition flex items-center gap-1.5 font-bold text-xs ${
                        servicePreference === "spotify"
                          ? "bg-[#1DB954]/15 text-[#1DB954] hover:bg-[#1DB954] hover:text-black border-[#1DB954]/30"
                          : "bg-white/5 text-zinc-300 border-white/10 hover:border-[#1DB954]/30"
                      }`}
                      title="Open in Spotify"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      {servicePreference === "spotify" && (
                        <span className="hidden sm:inline">Spotify</span>
                      )}
                    </a>
                  </div>
                </div>
              );
            })}

            <div className="p-5 glass-panel rounded-[24px] space-y-2 mt-4">
              <div className="flex items-center gap-1.5 text-zinc-300 font-bold text-xs uppercase tracking-wider">
                <HelpCircle className="w-4 h-4 text-[#1DB954]" />
                <span>Playback Compatibility</span>
              </div>
              <p className="text-xs text-gray-300 leading-relaxed font-sans">
                Works seamlessly with Spotify Free, Spotify Premium, or YouTube Music. Preview audio streams inside your browser while embedded Spotify &amp; external playback links stay one click away.
              </p>
            </div>
          </div>

          {activeTrack && (
            <div className="lg:col-span-5 sticky top-6 space-y-4">
              <div className="glass-panel rounded-[32px] p-6 overflow-hidden relative shadow-2xl">
                <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-[#1DB954] to-[#7c3aed]" />

                <div className="flex flex-col items-center text-center mt-2">
                  <div className="relative w-40 h-40 rounded-2xl overflow-hidden mb-4 shadow-2xl shadow-black/80 group bg-white/5 border border-white/10">
                    <img
                      src={activeTrack.imageUrl}
                      alt={activeTrack.title}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
                      <div className="w-12 h-12 rounded-full border border-white/30 flex items-center justify-center animate-spin">
                        <Radio className="w-5 h-5 text-white" />
                      </div>
                    </div>
                  </div>

                  <h3 className="font-extrabold text-lg text-zinc-100 truncate w-full px-2">
                    {activeTrack.title}
                  </h3>
                  <p className="text-xs text-zinc-400 truncate w-full -mt-0.5 font-sans">
                    {activeTrack.artist}
                  </p>

                  {activeTrack.reason && (
                    <div className="p-3 bg-white/5 rounded-xl text-xs text-zinc-400 font-sans leading-relaxed mt-4 mb-5 border border-white/10 border-dashed">
                      <span className="text-[#1DB954] font-semibold font-mono">AI Rationale:</span>{" "}
                      &ldquo;{activeTrack.reason}&rdquo;
                    </div>
                  )}

                  <div className="w-full space-y-3 p-4 bg-white/5 rounded-2xl border border-white/10 mb-4">
                    <div className="flex justify-between items-center text-[10px] text-zinc-400 uppercase font-mono tracking-widest font-bold">
                      <span>Audio Preview</span>
                      <span className="text-[#1DB954]">
                        {formatTime(progress)} / {formatTime(duration)}
                      </span>
                    </div>

                    <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#1DB954] transition-all duration-150"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>

                    <div className="flex items-center justify-center gap-4 py-1">
                      <button
                        type="button"
                        onClick={onPrev}
                        className="p-2.5 rounded-full hover:bg-white/5 transition text-zinc-400 hover:text-white cursor-pointer"
                        title="Previous song"
                      >
                        <SkipBack className="w-5 h-5 fill-current" />
                      </button>
                      <button
                        type="button"
                        onClick={onTogglePlay}
                        className="w-12 h-12 rounded-full bg-[#1DB954] hover:bg-[#1ed760] text-black flex items-center justify-center transition hover:scale-105 shadow-md cursor-pointer"
                        title={isPlaying ? "Pause preview" : "Play preview"}
                      >
                        {isPlaying ? (
                          <Pause className="w-5 h-5 fill-current" />
                        ) : (
                          <Play className="w-5 h-5 fill-current ml-0.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={onNext}
                        className="p-2.5 rounded-full hover:bg-white/5 transition text-zinc-400 hover:text-white cursor-pointer"
                        title="Next song"
                      >
                        <SkipForward className="w-5 h-5 fill-current" />
                      </button>
                    </div>

                    <div className="flex items-center gap-3">
                      <Volume2 className="w-3.5 h-3.5 text-zinc-400" />
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.05"
                        value={volume}
                        onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
                        className="flex-1 accent-[#1DB954] bg-zinc-800 h-1 rounded-lg cursor-pointer"
                      />
                      <span className="text-[9px] font-mono text-zinc-400">
                        {Math.round(volume * 100)}%
                      </span>
                    </div>
                  </div>

                  <div className="w-full space-y-2 mt-2 pt-3 border-t border-white/10">
                    <div className="flex justify-between items-center text-[10px] text-zinc-400 uppercase font-mono tracking-widest pl-1 font-bold">
                      <span>Official Spotify Embed</span>
                      <span className="text-zinc-500">Interactive</span>
                    </div>
                    <iframe
                      src={`https://open.spotify.com/embed/track/${activeTrack.id}?utm_source=generator&theme=0`}
                      width="100%"
                      height="80"
                      frameBorder="0"
                      allowFullScreen={false}
                      allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                      loading="lazy"
                      className="rounded-2xl border border-white/5 bg-black"
                    />
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2 w-full mt-4">
                    <a
                      href={activeTrack.spotifyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 bg-[#1DB954] hover:bg-[#1ed760] text-black font-extrabold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-1.5 transition"
                    >
                      <ExternalLink className="w-4 h-4 text-black" />
                      OPEN IN SPOTIFY
                    </a>
                    <a
                      href={`https://www.youtube.com/results?search_query=${encodeURIComponent(
                        `${activeTrack.title} ${activeTrack.artist}`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 bg-red-600/20 hover:bg-red-600/35 border border-red-500/20 text-red-400 font-bold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-1.5 transition"
                    >
                      <Youtube className="w-4 h-4 text-red-500" />
                      YOUTUBE
                    </a>
                  </div>

                  <div className="grid grid-cols-2 gap-2 w-full mt-4">
                    <button
                      type="button"
                      onClick={onRegenerate}
                      className="bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-100 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1 cursor-pointer transition"
                    >
                      <Shuffle className="w-3.5 h-3.5" /> Shuffle Vibe
                    </button>
                    <button
                      type="button"
                      onClick={onRefine}
                      className="bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-100 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1 cursor-pointer transition"
                    >
                      <Sliders className="w-3.5 h-3.5" /> Adjust Fine
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
}
