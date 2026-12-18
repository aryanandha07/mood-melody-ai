import type { Dispatch, SetStateAction } from "react";
import { motion } from "motion/react";
import { ArrowLeft, ArrowRight, Check, Compass, Sliders, Sparkles } from "lucide-react";
import { EMOTIONS, ENERGIES, GENRES_BY_REGION, REGIONS } from "../constants/music";
import type { MoodPrefState } from "../types";

interface WizardStepsProps {
  step: number;
  prefState: MoodPrefState;
  setPrefState: Dispatch<SetStateAction<MoodPrefState>>;
  setStep: (step: number) => void;
  onGenerate: () => void;
}

export function WizardSteps({
  step,
  prefState,
  setPrefState,
  setStep,
  onGenerate,
}: WizardStepsProps) {
  if (step === 0) {
    return (
      <motion.div
        key="step-0"
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.98 }}
        transition={{ duration: 0.3 }}
        className="max-w-4xl mx-auto glass-panel p-8 sm:p-12 rounded-[40px] flex flex-col justify-center items-start relative overflow-hidden shadow-2xl"
      >
        <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/5 border border-white/10 text-[#1DB954] text-xs rounded-full font-mono mb-6 relative z-10 font-bold uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5 text-[#1DB954] animate-pulse" />
          NEURAL MOOD ALIGNMENT ENGINE
        </span>

        <div className="absolute top-0 right-0 p-8 hidden md:block select-none pointer-events-none z-0">
          <div className="text-[120px] font-black opacity-[0.03] leading-none tracking-tighter">
            SOUND
          </div>
        </div>

        <h1 className="text-4xl sm:text-7xl font-black mb-6 leading-[0.95] tracking-tight text-left relative z-10">
          Find the{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#1DB954] to-[#7c3aed]">
            vibe
          </span>
          <br />
          for right now.
        </h1>

        <p className="text-lg sm:text-xl text-gray-400 mb-10 max-w-lg text-left relative z-10 leading-relaxed font-sans">
          AI-powered music curation mapped to your cultural soundscape, genre preferences, and live emotional state.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 w-full mb-10 relative z-10">
          <button
            type="button"
            onClick={() => setStep(3)}
            id="listen-mood-now"
            className="flex-1 bg-white hover:bg-zinc-200 text-black font-extrabold h-16 rounded-2xl text-lg transition cursor-pointer flex items-center justify-center gap-2"
          >
            <Sparkles className="w-5 h-5 text-purple-600" />
            Listen to My Mood Now
          </button>

          <button
            type="button"
            onClick={() => setStep(1)}
            id="tweak-genre-region"
            className="flex-1 border border-white/20 bg-white/5 hover:bg-white/10 text-white font-extrabold h-16 rounded-2xl text-lg transition cursor-pointer flex items-center justify-center gap-2"
          >
            <Sliders className="w-5 h-5 text-[#1DB954]" />
            Tweak Genre &amp; Region
          </button>
        </div>

        <div className="w-full glass-panel rounded-[24px] p-5 flex flex-col sm:flex-row items-center gap-4 relative z-10">
          <div className="w-16 h-16 bg-white/5 rounded-xl overflow-hidden flex items-center justify-center shrink-0 border border-white/10">
            <div className="animate-pulse flex items-end gap-1 h-8">
              <div className="w-1 h-5 bg-[#1DB954] rounded-full" />
              <div className="w-1 h-8 bg-[#1DB954] rounded-full" />
              <div className="w-1 h-4 bg-[#1DB954] rounded-full" />
            </div>
          </div>
          <div className="text-left">
            <h3 className="text-xs font-black uppercase tracking-widest text-[#1DB954] mb-1">
              100% COMPATIBLE: SPOTIFY FREE, PREMIUM &amp; YOUTUBE
            </h3>
            <p className="text-xs text-gray-300 leading-relaxed font-sans">
              Works instantly with or without login. Pair any Spotify account for verified track metadata, stream instant browser audio previews, or launch directly in Spotify or YouTube.
            </p>
          </div>
        </div>
      </motion.div>
    );
  }

  if (step === 1) {
    return (
      <motion.div
        key="step-1"
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.98 }}
        transition={{ duration: 0.25 }}
        className="max-w-2xl mx-auto glass-panel p-8 sm:p-10 rounded-[32px] shadow-2xl"
      >
        <div className="text-center mb-8">
          <span className="text-xs font-mono text-[#1DB954] tracking-widest uppercase font-bold">
            STAGE 1 OF 5
          </span>
          <h2 className="text-3xl font-black mt-1 tracking-tight">Select Cultural Sound Space</h2>
          <p className="text-gray-400 text-xs mt-1 font-sans">
            Choose the geographic and production origin of your curated catalog
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
          {REGIONS.map((item) => {
            const isSelected = prefState.region === item.value;
            return (
              <button
                type="button"
                key={item.value}
                onClick={() =>
                  setPrefState((prev) => ({
                    ...prev,
                    region: item.value,
                    genre: GENRES_BY_REGION[item.value][0],
                  }))
                }
                className={`text-left p-5 rounded-2xl border transition duration-200 cursor-pointer ${
                  isSelected
                    ? "bg-[#1DB954]/10 border-[#1DB954] text-white shadow-lg shadow-[#1DB954]/5 font-bold"
                    : "bg-white/5 hover:bg-white/10 border-white/10 hover:border-white/20 text-zinc-300"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-mono px-2 py-0.5 rounded bg-white/10 text-zinc-200">
                    {item.badge}
                  </span>
                  {isSelected && (
                    <div className="w-5 h-5 rounded-full bg-[#1DB954] text-black flex items-center justify-center">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </div>
                  )}
                </div>
                <h4 className="font-bold text-base text-zinc-100">{item.label}</h4>
                <p className="text-xs text-zinc-400 mt-1 leading-relaxed font-sans">{item.desc}</p>
              </button>
            );
          })}
        </div>

        <div className="flex justify-between items-center border-t border-white/10 pt-6">
          <button
            type="button"
            onClick={() => setStep(0)}
            className="flex items-center gap-2 text-zinc-400 hover:text-white transition text-xs font-semibold cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Dashboard
          </button>
          <button
            type="button"
            onClick={() => setStep(2)}
            className="flex items-center gap-2 bg-white text-black hover:bg-zinc-200 px-6 py-2.5 rounded-full text-xs font-extrabold transition shadow-md cursor-pointer uppercase tracking-wider"
          >
            Next Stage <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </motion.div>
    );
  }

  if (step === 2) {
    return (
      <motion.div
        key="step-2"
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.98 }}
        transition={{ duration: 0.25 }}
        className="max-w-xl mx-auto glass-panel p-8 sm:p-10 rounded-[32px] shadow-2xl"
      >
        <div className="text-center mb-8">
          <span className="text-xs font-mono text-[#1DB954] tracking-widest uppercase font-bold">
            STAGE 2 OF 5
          </span>
          <h2 className="text-3xl font-black mt-1 tracking-tight">Lock in Focus Genre</h2>
          <p className="text-gray-400 text-xs mt-1 font-sans">
            Refined selections for <span className="text-[#1DB954] font-semibold">{prefState.region}</span>
          </p>
        </div>

        <div className="space-y-2 mb-8">
          {GENRES_BY_REGION[prefState.region].map((genreOption) => {
            const isSelected = prefState.genre === genreOption;
            return (
              <button
                type="button"
                key={genreOption}
                onClick={() => setPrefState((prev) => ({ ...prev, genre: genreOption }))}
                className={`w-full text-left p-4 rounded-xl border flex items-center justify-between transition cursor-pointer ${
                  isSelected
                    ? "bg-[#1DB954]/10 border-[#1DB954] text-white font-bold"
                    : "bg-white/5 hover:bg-white/10 border-white/10 text-zinc-300"
                }`}
              >
                <div className="flex items-center gap-3">
                  <Compass className={`w-4 h-4 ${isSelected ? "text-[#1DB954]" : "text-zinc-400"}`} />
                  <span className="text-sm font-semibold">{genreOption}</span>
                </div>
                {isSelected && (
                  <div className="w-4 h-4 rounded-full bg-[#1DB954] text-black flex items-center justify-center">
                    <Check className="w-3 h-3 stroke-[3]" />
                  </div>
                )}
              </button>
            );
          })}
        </div>

        <div className="flex justify-between items-center border-t border-white/10 pt-6">
          <button
            type="button"
            onClick={() => setStep(1)}
            className="flex items-center gap-2 text-zinc-400 hover:text-white transition text-xs font-semibold cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Change Region
          </button>
          <button
            type="button"
            onClick={() => setStep(3)}
            className="flex items-center gap-2 bg-white text-black hover:bg-zinc-200 px-6 py-2.5 rounded-full text-xs font-extrabold transition shadow-md cursor-pointer uppercase tracking-wider"
          >
            Next Stage <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </motion.div>
    );
  }

  if (step === 3) {
    return (
      <motion.div
        key="step-3"
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.98 }}
        transition={{ duration: 0.25 }}
        className="max-w-2xl mx-auto glass-panel p-8 sm:p-10 rounded-[32px] shadow-2xl"
      >
        <div className="text-center mb-8">
          <span className="text-xs font-mono text-[#1DB954] tracking-widest uppercase font-bold">
            STAGE 3 OF 5
          </span>
          <h2 className="text-3xl font-black mt-1 tracking-tight">What&apos;s the Emotional Target?</h2>
          <p className="text-gray-400 text-xs mt-1 font-sans">
            Select the dominant mood coordinate to guide curation
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 mb-8">
          {EMOTIONS.map((item) => {
            const isSelected = prefState.emotion === item.value;
            return (
              <button
                type="button"
                key={item.value}
                onClick={() => setPrefState((prev) => ({ ...prev, emotion: item.value }))}
                className={`text-center p-5 rounded-2xl border transition relative overflow-hidden group flex flex-col items-center justify-center cursor-pointer ${
                  isSelected
                    ? "bg-white text-black border-transparent shadow-xl font-bold"
                    : "bg-white/5 hover:bg-white/10 border-white/10 hover:border-white/20 text-zinc-300"
                }`}
              >
                {isSelected && (
                  <div className={`absolute bottom-0 inset-x-0 h-1 bg-gradient-to-r ${item.colorClass}`} />
                )}
                <div
                  className={`w-12 h-12 rounded-full mb-3 flex items-center justify-center bg-gradient-to-br ${item.colorClass} ${
                    isSelected ? "scale-105" : "opacity-80 group-hover:opacity-100"
                  } transition-all font-extrabold shadow-lg`}
                >
                  <span className={`text-[10px] uppercase tracking-wider font-extrabold ${isSelected ? "text-black" : "text-zinc-100"}`}>
                    vibe
                  </span>
                </div>
                <span className={`text-sm font-extrabold block ${isSelected ? "text-black" : "text-zinc-100"}`}>
                  {item.label}
                </span>
                <span className={`text-[10px] block mt-1 leading-snug font-sans ${isSelected ? "text-black/70" : "text-zinc-500"}`}>
                  {item.desc}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex justify-between items-center border-t border-white/10 pt-6">
          <button
            type="button"
            onClick={() => setStep(2)}
            className="flex items-center gap-2 text-zinc-400 hover:text-white transition text-xs font-semibold cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Change Genre
          </button>
          <button
            type="button"
            onClick={() => setStep(4)}
            className="flex items-center gap-2 bg-white text-black hover:bg-zinc-200 px-6 py-2.5 rounded-full text-xs font-extrabold transition shadow-md cursor-pointer uppercase tracking-wider"
          >
            Next Stage <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </motion.div>
    );
  }

  if (step === 4) {
    return (
      <motion.div
        key="step-4"
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.98 }}
        transition={{ duration: 0.25 }}
        className="max-w-2xl mx-auto glass-panel p-8 sm:p-10 rounded-[32px] shadow-2xl"
      >
        <div className="text-center mb-8">
          <span className="text-xs font-mono text-[#1DB954] tracking-widest uppercase font-bold">
            STAGE 4 OF 5
          </span>
          <h2 className="text-3xl font-black mt-1 tracking-tight">Audio Energy Level</h2>
          <p className="text-gray-400 text-xs mt-1 font-sans">
            Specify sonic amplitude, tempo loops &amp; beat dynamics
          </p>
        </div>

        <div className="space-y-3 mb-8">
          {ENERGIES.map((item) => {
            const isSelected = prefState.energy === item.value;
            return (
              <button
                type="button"
                key={item.value}
                onClick={() => setPrefState((prev) => ({ ...prev, energy: item.value }))}
                className={`w-full text-left p-5 rounded-2xl border flex items-center justify-between transition cursor-pointer ${
                  isSelected
                    ? "bg-[#1DB954]/10 border-[#1DB954] text-white shadow-md"
                    : "bg-white/5 hover:bg-white/10 border-white/10 text-zinc-300"
                }`}
              >
                <div className="flex-1 pr-4">
                  <h4 className="font-bold text-sm text-zinc-200">{item.label}</h4>
                  <p className="text-xs text-zinc-400 mt-0.5 font-sans">{item.desc}</p>
                </div>
                <div className="flex items-center gap-1.5 ml-4">
                  {[1, 2, 3].map((bar) => (
                    <div
                      key={bar}
                      className={`w-2.5 h-6 rounded transition-all ${
                        bar <= item.meter
                          ? isSelected
                            ? "bg-[#1DB954] scale-105"
                            : "bg-zinc-600"
                          : "bg-[#050308] border border-white/10 opacity-30"
                      }`}
                    />
                  ))}
                </div>
              </button>
            );
          })}
        </div>

        <div className="flex justify-between items-center border-t border-white/10 pt-6">
          <button
            type="button"
            onClick={() => setStep(3)}
            className="flex items-center gap-2 text-zinc-400 hover:text-white transition text-xs font-semibold cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Change Emotion
          </button>
          <button
            type="button"
            onClick={() => setStep(5)}
            className="flex items-center gap-2 bg-white text-black hover:bg-zinc-200 px-6 py-2.5 rounded-full text-xs font-extrabold transition shadow-md cursor-pointer uppercase tracking-wider"
          >
            Next Stage <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      key="step-5"
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.25 }}
      className="max-w-xl mx-auto glass-panel p-8 sm:p-10 rounded-[32px] shadow-2xl"
    >
      <div className="text-center mb-6">
        <span className="text-xs font-mono text-[#1DB954] tracking-widest uppercase font-bold">
          STAGE 5 OF 5
        </span>
        <h2 className="text-3xl font-black mt-1 tracking-tight">Optional Directives</h2>
        <p className="text-gray-400 text-xs mt-1 font-sans">
          Specify favorite artists, instrumentation, or lyrical vibe (max 300 chars)
        </p>
      </div>

      <div className="space-y-4 mb-8">
        <div>
          <label className="block text-xs font-bold text-zinc-400 mb-1.5 uppercase tracking-wide">
            Text Customization
          </label>
          <textarea
            maxLength={300}
            value={prefState.customPrefs}
            onChange={(e) => setPrefState((prev) => ({ ...prev, customPrefs: e.target.value }))}
            placeholder="e.g. Include Diljit Dosanjh, atmospheric reverb, soft acoustic guitars..."
            className="w-full h-28 bg-white/5 border border-white/10 hover:border-white/20 focus:border-[#1DB954] focus:ring-1 focus:ring-[#1DB954] rounded-xl p-3 text-xs text-zinc-100 placeholder-zinc-600 outline-none transition resize-none leading-relaxed font-sans"
          />
        </div>

        <div className="p-4 bg-white/5 rounded-xl border border-white/10 font-sans text-xs flex flex-wrap gap-x-6 gap-y-2 items-center justify-between">
          <div>
            <span className="text-zinc-400 font-bold">
              {prefState.region} &bull; {prefState.genre}
            </span>
            <p className="font-bold text-zinc-300 mt-0.5">
              Selected: <span className="text-[#1DB954]">{prefState.emotion}</span> &amp; {prefState.energy}
            </p>
          </div>
          <span className="text-[10px] text-zinc-500 font-mono uppercase tracking-wider font-bold">
            Ready for AI Tuning
          </span>
        </div>
      </div>

      <div className="flex justify-between items-center border-t border-white/10 pt-6">
        <button
          type="button"
          onClick={() => setStep(4)}
          className="flex items-center gap-2 text-zinc-400 hover:text-white transition text-xs font-semibold cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Change Energy
        </button>

        <button
          type="button"
          onClick={onGenerate}
          className="flex items-center gap-2 btn-spotify px-6 py-2.5 rounded-full text-xs transition transform hover:scale-[1.02] shadow-lg shadow-[#1DB954]/10 cursor-pointer uppercase tracking-wider font-extrabold"
        >
          <Sparkles className="w-4 h-4" />
          Generate Curated Playlist
        </button>
      </div>
    </motion.div>
  );
}
