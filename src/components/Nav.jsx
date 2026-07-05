import { List, Map as MapIcon, Plus } from 'lucide-react'

const tabs = [
  { id: 'history', label: 'History', icon: List },
  { id: 'map', label: 'Map', icon: MapIcon },
  { id: 'add', label: 'Add', icon: Plus },
]

export default function Nav({ page, setPage }) {
  return (
    <nav className="sticky top-0 z-40 bg-summit-950/95 backdrop-blur border-b border-white/10">
      <div className="flex max-w-2xl mx-auto">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setPage(id)}
            className={`flex-1 py-4 text-xs font-medium tracking-wide flex items-center justify-center gap-2 border-b-2 transition-colors ${
              page === id
                ? 'border-summit-amber text-summit-amber'
                : 'border-transparent text-white/50 hover:text-white/80'
            }`}
          >
            <Icon className="w-4 h-4" strokeWidth={2} />
            {label.toUpperCase()}
          </button>
        ))}
      </div>
    </nav>
  )
}
