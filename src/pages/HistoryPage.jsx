import { useMemo, useState } from 'react'
import { Mountain } from 'lucide-react'
import SummitCard from '../components/SummitCard'

export default function HistoryPage({ summits, loading, onEdit, onDelete, goToAdd }) {
  const [year, setYear] = useState('all')

  const years = useMemo(() => {
    const set = new Set(summits.map((s) => new Date(s.climbed_on + 'T00:00:00').getFullYear()))
    return [...set].sort((a, b) => b - a)
  }, [summits])

  const filtered = useMemo(() => {
    if (year === 'all') return summits
    return summits.filter((s) => new Date(s.climbed_on + 'T00:00:00').getFullYear() === Number(year))
  }, [summits, year])

  return (
    <div className="flex-1 p-6 max-w-2xl mx-auto w-full">
      <div className="mb-8 flex justify-between items-end">
        <div>
          <h2 className="font-display text-3xl font-medium">Your Summits</h2>
          <p className="text-white/40 text-sm mt-1">
            {summits.length} {summits.length === 1 ? 'peak' : 'peaks'} conquered
          </p>
        </div>
        {years.length > 0 && (
          <select
            value={year}
            onChange={(e) => setYear(e.target.value)}
            className="bg-summit-900 border border-white/10 rounded-2xl px-4 py-2 text-sm outline-none"
          >
            <option value="all">All years</option>
            {years.map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        )}
      </div>

      {loading ? (
        <p className="text-white/40 text-center py-20">Loading…</p>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20">
          <Mountain className="w-14 h-14 text-white/10 mx-auto mb-6" strokeWidth={1.2} />
          <p className="text-white/40 text-lg">No summits yet</p>
          <button
            onClick={goToAdd}
            className="bg-summit-amber hover:bg-summit-amber-bright text-summit-950 font-semibold px-8 py-3.5 rounded-2xl mt-6 transition-colors"
          >
            Log your first summit
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {filtered.map((s) => (
            <SummitCard key={s.id} summit={s} onEdit={onEdit} onDelete={onDelete} />
          ))}
        </div>
      )}
    </div>
  )
}
