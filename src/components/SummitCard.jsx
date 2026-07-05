import { MapPin, Pencil, Trash2 } from 'lucide-react'

export default function SummitCard({ summit, onEdit, onDelete }) {
  const date = new Date(summit.climbed_on + 'T00:00:00').toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  return (
    <div className="bg-summit-900 border border-white/10 rounded-3xl overflow-hidden transition-transform hover:-translate-y-1">
      {summit.photo_url && (
        <img src={summit.photo_url} alt={summit.title} className="w-full h-44 object-cover" />
      )}
      <div className="p-5">
        <div className="flex justify-between items-start gap-3">
          <div>
            <h3 className="font-display text-xl font-medium">{summit.title}</h3>
            <p className="text-white/40 text-sm mt-0.5">{date}</p>
          </div>
          <div className="flex gap-1 shrink-0">
            <button onClick={() => onEdit(summit)} className="p-2 rounded-full hover:bg-white/10 text-white/60 hover:text-white transition-colors">
              <Pencil className="w-4 h-4" />
            </button>
            <button onClick={() => onDelete(summit)} className="p-2 rounded-full hover:bg-white/10 text-white/60 hover:text-summit-danger transition-colors">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-4 mt-3 text-sm text-white/60">
          {summit.elevation && (
            <span>{summit.elevation.toLocaleString()} {summit.elevation_unit}</span>
          )}
          {summit.latitude && summit.longitude && (
            <span className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" /> {summit.latitude.toFixed(2)}, {summit.longitude.toFixed(2)}
            </span>
          )}
        </div>

        {summit.notes && <p className="text-white/70 text-sm mt-3 leading-relaxed">{summit.notes}</p>}
      </div>
    </div>
  )
}
