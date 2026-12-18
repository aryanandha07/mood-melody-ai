import { Loader2, LogOut, Youtube } from "lucide-react";
import type { ServicePreference, SpotifyUser } from "../types";

interface HeaderProps {
  onHome: () => void;
  servicePreference: ServicePreference;
  onChangeService: (service: ServicePreference) => void;
  spotifyUser: SpotifyUser | null;
  spotifyToken: string | null;
  isConnecting: boolean;
  onConnect: () => void;
  onDisconnect: () => void;
}

export function Header({
  onHome,
  servicePreference,
  onChangeService,
  spotifyUser,
  spotifyToken,
  isConnecting,
  onConnect,
  onDisconnect,
}: HeaderProps) {
  return (
    <header className="py-6 flex flex-col sm:flex-row items-center justify-between border-b border-zinc-900/60 gap-4">
      <button
        type="button"
        onClick={onHome}
        className="flex items-center gap-3 cursor-pointer text-left"
      >
        <div className="relative flex items-center justify-center w-10 h-10 rounded-full bg-gradient-to-tr from-[#1DB954] to-[#7c3aed] shadow-lg shadow-[#1DB954]/20">
          <svg className="w-5 h-5 text-black fill-current" viewBox="0 0 24 24">
            <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z" />
          </svg>
        </div>
        <div>
          <span className="text-2xl font-black tracking-tighter uppercase bg-gradient-to-r from-white via-zinc-100 to-zinc-300 bg-clip-text text-transparent">
            Mood Melody
          </span>
          <p className="text-[10px] text-gray-400 font-mono tracking-wider uppercase -mt-1">
            AI Mood Waveguide
          </p>
        </div>
      </button>

      <div className="flex items-center gap-3 flex-wrap justify-center font-sans">
        <div className="flex bg-white/5 border border-white/10 p-0.5 rounded-full text-xs font-medium">
          <button
            type="button"
            onClick={() => onChangeService("spotify")}
            className={`px-3 py-1 rounded-full transition-all duration-200 flex items-center gap-1.5 cursor-pointer ${
              servicePreference === "spotify"
                ? "bg-[#1DB954]/20 text-[#1DB954] border border-[#1DB954]/30 font-bold"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#1DB954]" />
            Spotify
          </button>
          <button
            type="button"
            onClick={() => onChangeService("youtube")}
            className={`px-3 py-1 rounded-full transition-all duration-200 flex items-center gap-1.5 cursor-pointer ${
              servicePreference === "youtube"
                ? "bg-red-500/15 text-red-400 border border-red-500/30 font-bold"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
            title="Prioritize YouTube Music / Video quick links"
          >
            <Youtube className="w-3.5 h-3.5 text-red-500" />
            YouTube
          </button>
        </div>

        {spotifyUser ? (
          <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-full p-1.5 pr-4 text-xs backdrop-blur-lg">
            {spotifyUser.imageUrl ? (
              <img
                src={spotifyUser.imageUrl}
                alt={spotifyUser.displayName}
                className="w-6 h-6 rounded-full border border-[#1DB954]/30 object-cover"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="w-6 h-6 rounded-full bg-[#1DB954] flex items-center justify-center text-black font-bold text-xs">
                {spotifyUser.displayName.charAt(0).toUpperCase()}
              </div>
            )}
            <div className="text-left font-sans">
              <div className="font-semibold text-zinc-100 flex items-center gap-1.5">
                {spotifyUser.displayName}
                <span className="text-[9px] px-1.5 bg-[#1DB954]/20 text-[#1DB954] rounded font-mono">
                  {spotifyToken?.startsWith("simulated") ? "SIMULATED" : "CONNECTED"}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={onDisconnect}
              className="ml-2 text-zinc-500 hover:text-red-400 transition cursor-pointer"
              title="Disconnect account"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={onConnect}
            disabled={isConnecting}
            className="btn-spotify px-6 py-2.5 rounded-full text-sm flex items-center gap-2 tracking-wider font-extrabold cursor-pointer"
          >
            {isConnecting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                CONNECTING...
              </>
            ) : (
              <>
                <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                  <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.498 17.303c-.215.353-.673.465-1.026.25-2.863-1.748-6.467-2.144-10.71-1.173-.404.093-.807-.16-.9-.564-.093-.403.16-.807.564-.9 4.646-1.063 8.618-.614 11.82 1.339.353.214.464.673.25 1.026zm1.467-3.26c-.27.44-.847.58-1.287.31-3.275-2.013-8.267-2.595-12.137-1.418-.497.15-1.023-.13-1.173-.627-.15-.497.13-1.022.627-1.173 4.417-1.34 9.917-.69 13.662 1.61.44.27.58.846.31 1.287zm.127-3.41c-3.928-2.333-10.414-2.55-14.192-1.402-.603.183-1.24-.162-1.423-.765-.183-.603.162-1.24.765-1.423 4.34-1.317 11.51-1.062 16.035 1.623.542.322.72 1.024.398 1.566-.322.542-1.024.72-1.566.398z" />
                </svg>
                CONNECT SPOTIFY
              </>
            )}
          </button>
        )}
      </div>
    </header>
  );
}
