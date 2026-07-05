import { useRef, useState } from 'react'
import { X } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'

const BADGES = [
  { min: 1, icon: '🌱', label: 'Rookie' },
  { min: 5, icon: '🥾', label: 'Trail Blazer' },
  { min: 10, icon: '🏔️', label: 'Peak Seeker' },
  { min: 25, icon: '🔥', label: 'Summit Legend' },
]

export default function ProfileModal({ summitCount, onClose }) {
  const { user, profile, signOut, refreshProfile } = useAuth()
  const [uploading, setUploading] = useState(false)
  const fileRef = useRef(null)

  const badges = BADGES.filter((b) => summitCount >= b.min)
  const avatarSrc = profile?.avatar_url || `https://api.dicebear.com/9.x/thumbs/svg?seed=${encodeURIComponent(profile?.username || 'summit')}`

  async function handleAvatar(e) {
    const file = e.target.files[0]
    if (!file) return
    if (file.size > 2 * 1024 * 1024) return alert('Image too large (max 2MB)')
    setUploading(true)
    const ext = file.name.split('.').pop()
    const path = `${user.id}/avatar.${ext}`
    const { error: uploadErr } = await supabase.storage.from('avatars').upload(path, file, { upsert: true })
    if (!uploadErr) {
      const { data } = supabase.storage.from('avatars').getPublicUrl(path)
      await supabase.from('profiles').update({ avatar_url: data.publicUrl }).eq('id', user.id)
      await refreshProfile()
    }
    setUploading(false)
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div
        className="bg-summit-900 border border-white/10 rounded-3xl p-8 max-w-sm w-full relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button onClick={onClose} className="absolute top-5 right-5 text-white/50 hover:text-white">
          <X className="w-5 h-5" />
        </button>

        <div className="flex flex-col items-center text-center">
          <button onClick={() => fileRef.current.click()} className="relative group">
            <img src={avatarSrc} className="w-24 h-24 rounded-full object-cover border-2 border-summit-amber" />
            <div className="absolute inset-0 rounded-full bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center text-xs transition-opacity">
              {uploading ? '…' : 'Change'}
            </div>
          </button>
          <input ref={fileRef} type="file" accept="image/*" onChange={handleAvatar} className="hidden" />

          <h3 className="font-display text-2xl font-medium mt-4">{profile?.full_name || profile?.username}</h3>
          <p className="text-white/40 text-sm">@{profile?.username}</p>
          <p className="text-white/40 text-sm">{user?.email}</p>
        </div>

        {badges.length > 0 && (
          <div className="mt-6">
            <p className="text-xs uppercase tracking-wide text-white/40 mb-3 text-center">Badges</p>
            <div className="flex flex-wrap justify-center gap-3">
              {badges.map((b) => (
                <div key={b.label} className="bg-summit-800 rounded-2xl px-3 py-2 text-center">
                  <div className="text-xl">{b.icon}</div>
                  <div className="text-[10px] text-white/60 mt-1">{b.label}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        <button
          onClick={signOut}
          className="w-full mt-8 border border-white/15 hover:border-summit-danger/50 hover:text-summit-danger text-white/70 py-3 rounded-2xl transition-colors text-sm"
        >
          Sign out
        </button>
      </div>
    </div>
  )
}
