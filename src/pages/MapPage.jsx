import { useEffect, useMemo, useRef } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png'
import markerIcon from 'leaflet/dist/images/marker-icon.png'
import markerShadow from 'leaflet/dist/images/marker-shadow.png'

delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
})

function FitBounds({ points }) {
  const map = useMap()
  useEffect(() => {
    if (points.length > 0) {
      map.fitBounds(points.map((p) => [p.latitude, p.longitude]), { padding: [50, 50] })
    }
  }, [points, map])
  return null
}

export default function MapPage({ summits }) {
  const withCoords = useMemo(
    () => summits.filter((s) => s.latitude != null && s.longitude != null),
    [summits]
  )

  return (
    <div className="flex-1 flex flex-col min-h-[calc(100vh-8.5rem)]">
      <div className="flex-1">
        <MapContainer center={[40, -20]} zoom={2} className="w-full h-full min-h-[400px]">
          <TileLayer
            attribution='&copy; OpenStreetMap contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <FitBounds points={withCoords} />
          {withCoords.map((s) => (
            <Marker key={s.id} position={[s.latitude, s.longitude]}>
              <Popup>
                <div className="text-sm">
                  <strong>{s.title}</strong><br />
                  {new Date(s.climbed_on + 'T00:00:00').toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                  {s.elevation && <><br />{s.elevation} {s.elevation_unit}</>}
                </div>
                {s.photo_url && <img src={s.photo_url} className="w-full mt-2 rounded-lg max-h-32 object-cover" />}
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
      <div className="bg-summit-900 px-4 py-3 text-xs text-white/50 border-t border-white/10">
        {withCoords.length} of {summits.length} summits plotted
      </div>
    </div>
  )
}
