import { useEffect, useRef, useState } from 'react'
import { Camera, LocateFixed, X } from 'lucide-react'

const empty = {
  title: '',
  climbed_on: '',
  elevation: '',
  elevation_unit: 'm',
  latitude: '',
  longitude: '',
  notes: '',
}

export default function AddSummitPage({ editing, onSave, onCancelEdit, uploadPhoto }) {
  const [form, setForm] = useState(empty)
  const [photoFile, setPhotoFile] = useState(null)
  const [photoPreview, setPhotoPreview] = useState(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const fileRef = useRef(null)

  useEffect(() => {
    if (editing) {
      setForm({
        title: editing.title,
        climbed_on: editing.climbed_on,
        elevation: editing.elevation ?? '',
        elevation_unit: editing.elevation_unit || 'm',
        latitude: editing.latitude ?? '',
        longitude: editing.longitude ?? '',
        notes: editing.notes || '',
      })
      setPhotoPreview(editing.photo_url || null)
    } else {
      setForm(empty)
      setPhotoPreview(null)
    }
    setPhotoFile(null)
  }, [editing])

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  function handlePhoto(e) {
    const file = e.target.files[0]
    if (!file) return
    if (file.size > 5 * 1024 * 1024) return setError('Photo too large (max 5MB)')
    setPhotoFile(file)
    setPhotoPreview(URL.createObjectURL(file))
  }

  function useCurrentLocation() {
    if (!navigator.geolocation) return setError('Geolocation not supported by your browser')
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        update('latitude', pos.coords.latitude.toFixed(6))
        update('longitude', pos.coords.longitude.toFixed(6))
      },
      () => setError('Could not get your location')
    )
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (!form.title.trim() || !form.climbed_on || form.elevation === '') {
      setError('Please fill in Summit Name, Date, and Elevation')
      return
    }
    setSaving(true)

    let photo_url = editing?.photo_url || null
    if (photoFile) {
      const { url, error: uploadErr } = await uploadPhoto(photoFile)
      if (uploadErr) {
        setError('Photo upload failed: ' + uploadErr.message)
        setSaving(false)
        return
      }
      photo_url = url
    }

    const payload = {
      title: form.title.trim(),
      climbed_on: form.climbed_on,
      elevation: parseFloat(form.elevation),
      elevation_unit: form.elevation_unit,
      latitude: form.latitude === '' ? null : parseFloat(form.latitude),
      longitude: form.longitude === '' ? null : parseFloat(form.longitude),
      notes: form.notes.trim(),
      photo_url,
    }

    const { error: saveErr } = await onSave(payload, editing?.id)
    setSaving(false)
    if (saveErr) {
      setError(saveErr.message)
    } else {
      setForm(empty)
      setPhotoFile(null)
      setPhotoPreview(null)
    }
  }

  return (
    <div className="flex-1 p-6 max-w-md mx-auto w-full">
      <div className="flex items-center justify-between mb-8">
        <h2 className="font-display text-3xl font-medium">
          {editing ? 'Edit Summit' : 'Log a New Summit'}
        </h2>
        {editing && (
          <button onClick={onCancelEdit} className="text-white/50 hover:text-white text-sm flex items-center gap-1">
            <X className="w-4 h-4" /> Cancel
          </button>
        )}
      </div>

      {error && (
        <div className="mb-6 text-sm bg-summit-danger/15 border border-summit-danger/30 text-summit-danger rounded-xl px-4 py-3">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-7">
        <Field label="Summit Name">
          <input
            type="text"
            value={form.title}
            onChange={(e) => update('title', e.target.value)}
            placeholder="e.g. Mount Rainier"
            className="input"
            required
          />
        </Field>

        <Field label="Date Climbed">
          <input
            type="date"
            value={form.climbed_on}
            onChange={(e) => update('climbed_on', e.target.value)}
            className="input"
            required
          />
        </Field>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Elevation">
            <input
              type="number"
              value={form.elevation}
              onChange={(e) => update('elevation', e.target.value)}
              placeholder="4392"
              className="input"
              required
            />
          </Field>
          <Field label="Unit">
            <select
              value={form.elevation_unit}
              onChange={(e) => update('elevation_unit', e.target.value)}
              className="input"
            >
              <option value="m">Meters (m)</option>
              <option value="ft">Feet (ft)</option>
            </select>
          </Field>
        </div>

        <Field label="GPS Coordinates">
          <div className="flex gap-3">
            <input
              type="number"
              step="0.000001"
              value={form.latitude}
              onChange={(e) => update('latitude', e.target.value)}
              placeholder="Latitude"
              className="input flex-1"
            />
            <input
              type="number"
              step="0.000001"
              value={form.longitude}
              onChange={(e) => update('longitude', e.target.value)}
              placeholder="Longitude"
              className="input flex-1"
            />
          </div>
          <button
            type="button"
            onClick={useCurrentLocation}
            className="text-summit-amber hover:text-summit-amber-bright text-sm flex items-center gap-1.5 mt-2"
          >
            <LocateFixed className="w-4 h-4" /> Use current location
          </button>
        </Field>

        <Field label="Photo">
          <div
            onClick={() => fileRef.current.click()}
            className="border-2 border-dashed border-white/15 hover:border-summit-amber/50 rounded-2xl h-40 flex items-center justify-center cursor-pointer overflow-hidden transition-colors"
          >
            {photoPreview ? (
              <img src={photoPreview} className="w-full h-full object-cover" />
            ) : (
              <div className="text-center text-white/40">
                <Camera className="w-6 h-6 mx-auto mb-1" />
                <span className="text-sm">Tap to add a photo</span>
              </div>
            )}
          </div>
          <input ref={fileRef} type="file" accept="image/*" onChange={handlePhoto} className="hidden" />
        </Field>

        <Field label="Notes">
          <textarea
            value={form.notes}
            onChange={(e) => update('notes', e.target.value)}
            rows={4}
            placeholder="How did it go?"
            className="input resize-none"
          />
        </Field>

        <button
          type="submit"
          disabled={saving}
          className="w-full bg-summit-amber hover:bg-summit-amber-bright text-summit-950 font-semibold py-4 rounded-2xl transition-colors disabled:opacity-50"
        >
          {saving ? 'Saving…' : editing ? 'Save Changes' : 'Log Summit'}
        </button>
      </form>
    </div>
  )
}

function Field({ label, children }) {
  return (
    <div>
      <label className="block text-sm font-medium text-white/60 mb-2">{label}</label>
      {children}
    </div>
  )
}
