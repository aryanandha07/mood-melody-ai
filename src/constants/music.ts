import type { EnergyLevel, MoodEmotion, MusicRegion } from "../types";

export const REGIONS: { value: MusicRegion; label: string; desc: string; badge: string }[] = [
  { value: "Indian", label: "Indian Style", desc: "Bollywood, Punjabi beats, Classical fusion & Sufi acoustics", badge: "IN" },
  { value: "Western", label: "Western Era", desc: "Hip-Hop, Indie Rock, Synthwave & R&B soundscapes", badge: "US/EU" },
  { value: "K-pop", label: "K-pop Wave", desc: "Sleek Korean dance-pop, ballads & retro Synth-Pop jams", badge: "KR" },
  { value: "Global Pop", label: "Global Pop", desc: "Afrobeats, Latin Reggaeton, Europop rhythms & modern J-Pop", badge: "GLB" },
];

export const GENRES_BY_REGION: Record<MusicRegion, string[]> = {
  Indian: ["Bollywood", "Indie Pop", "Punjabi Pop", "Sufi Waves", "Classical Fusion"],
  Western: ["Hip-Hop", "Pop / Synthwave", "R&B / Soul", "Alternative Rock", "Lo-Fi Beats"],
  "K-pop": ["K-Pop Dance", "Korean R&B", "K-Rock & Indie", "City Pop", "K-HipHop / Rap"],
  "Global Pop": ["Latin Reggaeton", "Afrobeats / Amapiano", "Europop", "J-Pop", "Acoustic Pop"],
};

export const EMOTIONS: { value: MoodEmotion; label: string; desc: string; colorClass: string }[] = [
  { value: "Happy", label: "Happy", desc: "Bright, uplifting, instant endorphins", colorClass: "from-amber-400 to-orange-500 shadow-amber-950/20" },
  { value: "Calm", label: "Calm", desc: "Chill, ambient, soothing frequency loops", colorClass: "from-emerald-400 to-teal-500 shadow-teal-950/20" },
  { value: "Motivated", label: "Motivated", desc: "Assertive, driving progress patterns", colorClass: "from-blue-400 to-indigo-600 shadow-indigo-950/20" },
  { value: "Heartbroken", label: "Heartbroken", desc: "Melancholic, healing, deep acoustics", colorClass: "from-rose-500 to-purple-600 shadow-rose-950/20" },
  { value: "Focused", label: "Focused", desc: "Minimal, cognitive binaural noise-pads", colorClass: "from-cyan-400 to-teal-600 shadow-cyan-950/20" },
  { value: "Energetic", label: "Energetic", desc: "Vibrant, high-amplitude club energy", colorClass: "from-fuchsia-500 to-pink-600 shadow-pink-950/20" },
  { value: "Romantic", label: "Romantic", desc: "Intimate, warm, gorgeous melodies", colorClass: "from-rose-400 to-pink-500 shadow-rose-950/25" },
];

export const ENERGIES: { value: EnergyLevel; label: string; desc: string; meter: number }[] = [
  { value: "Chill & Low", label: "Chill & Low", desc: "Cozy background states & deep relaxation rhythms", meter: 1 },
  { value: "Steady & Mid", label: "Steady & Mid", desc: "Moderate rhythm levels perfect for casual daily focus", meter: 2 },
  { value: "Vibrant & High", label: "Vibrant & High", desc: "High-voltage tracks triggering max physical momentum", meter: 3 },
];
