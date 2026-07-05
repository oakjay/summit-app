import { Mountain } from 'lucide-react'
import MountainRidge from './MountainRidge'
import { useAuth } from '../context/AuthContext'

export default function Header({ onProfileClick }) {
  const { profile } = useAuth()

  return (
    <header className="relative overflow-hidden border-b border-white/10 bg-summit-950">
      <div className="relative py-10 px-6 text-center">
        <div className="flex items-center justify-center gap-3 mb-1">
          <Mountain className="w-8 h-8 text-summit-amber" strokeWidth={1.5} />
          <h1 className="font-display text-4xl font-medium tracking-tight">SummitLog</h1>
        </div>
        <p className="text-white/40 text-sm">Every peak, remembered.</p>

        <button
          onClick={onProfileClick}
          className="absolute top-6 right-6 flex items-center gap-3 cursor-pointer group"
        >
          <img
            src={profile?.avatar_url || defaultAvatar(profile?.username)}
            alt=""
            className="w-10 h-10 rounded-full object-cover border-2 border-summit-amber/70 group-hover:border-summit-amber transition-colors"
          />
        </button>
      </div>
      <MountainRidge className="absolute bottom-0 left-0 w-full h-20 opacity-70 pointer-events-none" />
    </header>
  )
}

function defaultAvatar(seed) {
  return `https://api.dicebear.com/9.x/thumbs/svg?seed=${encodeURIComponent(seed || 'summit')}`
}
