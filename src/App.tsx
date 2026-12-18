import { lazy, Suspense, useState } from "react";
import { AnimatePresence } from "motion/react";
import { Header } from "./components/Header";
import { WizardSteps } from "./components/WizardSteps";
import { useAudioPlayer } from "./hooks/useAudioPlayer";
import { useSpotifyAuth } from "./hooks/useSpotifyAuth";
import type {
  MoodPrefState,
  RecommendationMeta,
  ServicePreference,
  Track,
} from "./types";

const PlaylistView = lazy(() => import("./components/PlaylistView"));

export default function App() {
  const [step, setStep] = useState<number>(0);
  const [prefState, setPrefState] = useState<MoodPrefState>({
    region: "Western",
    genre: "Pop / Synthwave",
    emotion: "Happy",
    energy: "Steady & Mid",
    customPrefs: "",
  });

  const [servicePreference, setServicePreference] = useState<ServicePreference>("spotify");
  const [recommendedTracks, setRecommendedTracks] = useState<Track[]>([]);
  const [recommendationMeta, setRecommendationMeta] = useState<RecommendationMeta | null>(null);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generationError, setGenerationError] = useState<string | null>(null);

  const {
    spotifyUser,
    spotifyToken,
    isConnecting,
    connectSpotify,
    disconnectSpotify,
  } = useSpotifyAuth();

  const player = useAudioPlayer(recommendedTracks);

  const generatePlaylist = async () => {
    player.unlockAutoplay();
    setIsGenerating(true);
    setGenerationError(null);
    setStep(6);

    try {
      const response = await fetch("/api/recommendations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...prefState, spotifyToken }),
      });

      if (!response.ok) {
        const errBody = (await response.json().catch(() => ({}))) as { error?: string };
        throw new Error(errBody.error || "Unable to synthesize audio moodscape.");
      }

      const data = (await response.json()) as { songs?: Track[]; meta?: RecommendationMeta };
      if (data.songs && data.songs.length > 0) {
        setRecommendedTracks(data.songs);
        setRecommendationMeta(data.meta || null);
        player.selectTrack(0, true);
      } else {
        throw new Error("No tracks synthesized for requested parameters.");
      }
    } catch (err: any) {
      setGenerationError(err?.message || "Failed to communicate with recommendation core.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-[#050308] text-white font-sans selection:bg-[#1DB954] selection:text-black">
      <div className="absolute inset-0 bg-glow pointer-events-none z-0" />

      <div className="relative z-10 min-h-screen flex flex-col justify-between w-full max-w-7xl mx-auto px-4 sm:px-6">
        <Header
          onHome={() => setStep(0)}
          servicePreference={servicePreference}
          onChangeService={setServicePreference}
          spotifyUser={spotifyUser}
          spotifyToken={spotifyToken}
          isConnecting={isConnecting}
          onConnect={connectSpotify}
          onDisconnect={disconnectSpotify}
        />

        <main className="flex-1 flex flex-col justify-center py-8">
          <AnimatePresence mode="wait">
            {step < 6 ? (
              <WizardSteps
                step={step}
                prefState={prefState}
                setPrefState={setPrefState}
                setStep={setStep}
                onGenerate={generatePlaylist}
              />
            ) : (
              <Suspense
                fallback={
                  <div className="text-center py-20 text-zinc-400 font-mono text-xs">
                    Loading player interface...
                  </div>
                }
              >
                <PlaylistView
                  prefState={prefState}
                  servicePreference={servicePreference}
                  tracks={recommendedTracks}
                  meta={recommendationMeta}
                  isGenerating={isGenerating}
                  generationError={generationError}
                  currentTrackIndex={player.currentTrackIndex}
                  isPlaying={player.isPlaying}
                  volume={player.volume}
                  progress={player.progress}
                  duration={player.duration}
                  onSelectTrack={(idx) => player.selectTrack(idx, true)}
                  onTogglePlay={player.togglePlay}
                  onNext={player.nextTrack}
                  onPrev={player.prevTrack}
                  onVolumeChange={player.changeVolume}
                  onRegenerate={generatePlaylist}
                  onRefine={() => setStep(5)}
                  onReset={() => setStep(0)}
                />
              </Suspense>
            )}
          </AnimatePresence>
        </main>

        <div className="flex justify-center items-center gap-2 my-8">
          {[0, 1, 2, 3, 4, 5, 6].map((num) => (
            <div
              key={num}
              className={`step-dot w-2 h-2 rounded-full transition-all duration-300 ${
                step === num
                  ? "active bg-[#1DB954] shadow-[0_0_10px_#1DB954] scale-125"
                  : "bg-white/20"
              }`}
            />
          ))}
        </div>

        <footer className="py-6 border-t border-zinc-900 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500 font-mono">
          <p>&copy; 2026 Mood Melody AI &middot; Google Gemini &amp; Spotify Curation Engine</p>
          <div className="flex items-center gap-4">
            <span>API Health: /api/health</span>
            <span>LRU Cache: Enabled</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
