export interface CuratedTrack {
  id: string;
  title: string;
  artist: string;
  album: string;
  imageUrl: string;
  previewUrl: string;
  spotifyUrl: string;
  reason: string;
}

export const MOOD_IMAGE_PRESETS: Record<string, string> = {
  Happy: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=500&q=80",
  Calm: "https://images.unsplash.com/photo-1445985543470-41fba5c3144a?w=500&q=80",
  Motivated: "https://images.unsplash.com/photo-1506157786151-b8491531f063?w=500&q=80",
  Heartbroken: "https://images.unsplash.com/photo-1484704849700-f032a568e944?w=500&q=80",
  Focused: "https://images.unsplash.com/photo-1487180142328-0c4e37023af5?w=500&q=80",
  Energetic: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=500&q=80",
  Romantic: "https://images.unsplash.com/photo-1518199266791-5375a83190b7?w=500&q=80",
};

export const AUDIO_FALLBACK_PRESETS: Record<string, string> = {
  Happy: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
  Calm: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3",
  Motivated: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
  Heartbroken: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-10.mp3",
  Focused: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-14.mp3",
  Energetic: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3",
  Romantic: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
};

interface SeedTrack {
  id: string;
  title: string;
  artist: string;
  album: string;
}

const FALLBACK_LIBRARY: Record<string, SeedTrack[]> = {
  Happy: [
    { id: "39LLxExYz6ewLAcYrzQQyP", title: "Levitating", artist: "Dua Lipa", album: "Future Nostalgia" },
    { id: "5QDLhrAOJJdNAmCTJ8xMyW", title: "Dynamite", artist: "BTS", album: "BE" },
    { id: "1BxfuPKGuaTgP7aM0Bbdwr", title: "Cruel Summer", artist: "Taylor Swift", album: "Lover" },
    { id: "60nZcImufyMA1MKQY3dcCH", title: "Happy", artist: "Pharrell Williams", album: "G I R L" },
    { id: "0VjIjW4GlUZAMYd2vXMi3b", title: "Blinding Lights", artist: "The Weeknd", album: "After Hours" },
  ],
  Calm: [
    { id: "6kkw9m0B6D5d7fE2M9x6nC", title: "Weightless", artist: "Marconi Union", album: "Ambient Transmissions" },
    { id: "6sy3LkhNFjJWlaeSMNwQ62", title: "Midnight City", artist: "M83", album: "Hurry Up, We're Dreaming" },
    { id: "7hDVYcQq6MxkdJGweuCtl9", title: "Ocean Eyes", artist: "Billie Eilish", album: "Don't Smile at Me" },
    { id: "2d8JP84HNLKhmd6IYOoupQ", title: "Strawberry Swing", artist: "Coldplay", album: "Viva la Vida" },
    { id: "5NGtFXVpXSvwunEIGeviY3", title: "Gymnopedie No. 1", artist: "Erik Satie", album: "Piano Works" },
  ],
  Motivated: [
    { id: "5Z01UMMf7V1o0MzF86s6WJ", title: "Lose Yourself", artist: "Eminem", album: "8 Mile OST" },
    { id: "2nLtzopw4rPReszdYBJU6h", title: "Numb", artist: "Linkin Park", album: "Meteora" },
    { id: "2HHtWyy5CgaQbC7XSoOb0e", title: "Eye of the Tiger", artist: "Survivor", album: "Eye of the Tiger" },
    { id: "4fzsfWzRhPawzqhX8Qt9F3", title: "Stronger", artist: "Kanye West", album: "Graduation" },
    { id: "4xkOaSrkexMciUUogZKVTS", title: "Till I Collapse", artist: "Eminem", album: "The Eminem Show" },
  ],
  Heartbroken: [
    { id: "1zwMYTA5nlNjZxYrvBB2pV", title: "Someone Like You", artist: "Adele", album: "21" },
    { id: "5Nm9ERjJZ5oyfXZTECKmRt", title: "Stay With Me", artist: "Sam Smith", album: "In the Lonely Hour" },
    { id: "5wANPM4fQCJwkGd4rN57mH", title: "Drivers License", artist: "Olivia Rodrigo", album: "SOUR" },
    { id: "3JvKfv6T31zO0ini8iNItO", title: "Another Love", artist: "Tom Odell", album: "Long Way Down" },
    { id: "7LVHVU3tWfcxj5aiPFEW4Q", title: "Fix You", artist: "Coldplay", album: "X&Y" },
  ],
  Focused: [
    { id: "0bXpmJyHHYPk6QBFj25bYF", title: "Intro", artist: "The xx", album: "xx" },
    { id: "2x5Frs6ts14U4MSLrQQlGu", title: "Clair de Lune", artist: "Claude Debussy", album: "Suite Bergamasque" },
    { id: "3u1S1OmAUhq5hvoigw3nQ3", title: "Strobe", artist: "deadmau5", album: "For Lack of a Better Name" },
    { id: "6ZFbXIJkuI1dVNWvzJzown", title: "Time", artist: "Hans Zimmer", album: "Inception OST" },
    { id: "7k0eR4cM4rM3Q8qQ5x1n8W", title: "Spiegel im Spiegel", artist: "Arvo Part", album: "Alina" },
  ],
  Energetic: [
    { id: "0nrRP2bk19rLc0orkWPQk2", title: "Wake Me Up", artist: "Avicii", album: "True" },
    { id: "0TDLuuLlV54CkRRUOahJb4", title: "Titanium", artist: "David Guetta ft. Sia", album: "Nothing but the Beat" },
    { id: "32OlwWuMpZ6b0aN2RZOeMS", title: "Uptown Funk", artist: "Mark Ronson ft. Bruno Mars", album: "Uptown Special" },
    { id: "3PfIrDoz19wz7qK7tYeu62", title: "Don't Start Now", artist: "Dua Lipa", album: "Future Nostalgia" },
    { id: "6sy3LkhNFjJWlaeSMNwQ62", title: "Sandstorm", artist: "Darude", album: "Before the Storm" },
  ],
  Romantic: [
    { id: "0tgVpDi06FyKpA1z0VMD4v", title: "Perfect", artist: "Ed Sheeran", album: "Divide" },
    { id: "5uCax9HTNlzGybIStD3vDh", title: "Say You Won't Let Go", artist: "James Arthur", album: "Back from the Edge" },
    { id: "3U4isOIWM3VvDubwSI3y7a", title: "All of Me", artist: "John Legend", album: "Love in the Future" },
    { id: "56zZ48jdyY2oDXHVnwg5Di", title: "Tum Hi Ho", artist: "Arijit Singh", album: "Aashiqui 2" },
    { id: "46HNZY1i7O6jwTA9Skp2PI", title: "My Universe", artist: "Coldplay & BTS", album: "Music of the Spheres" },
  ],
};

export function buildFallbackSongs(emotion: string, region: string, energy: string): CuratedTrack[] {
  const emoKey = MOOD_IMAGE_PRESETS[emotion] ? emotion : "Calm";
  const seeds = FALLBACK_LIBRARY[emoKey] || FALLBACK_LIBRARY.Calm;
  return seeds.map((track) => ({
    ...track,
    imageUrl: MOOD_IMAGE_PRESETS[emoKey],
    previewUrl: AUDIO_FALLBACK_PRESETS[emoKey],
    spotifyUrl: `https://open.spotify.com/track/${track.id}`,
    reason: `"${track.title}" delivers ${energy.toLowerCase()} pacing and harmonic textures calibrated for your ${emotion.toLowerCase()} ${region} session.`,
  }));
}
