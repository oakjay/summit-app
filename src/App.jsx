import { useState } from 'react'
import { AuthProvider, useAuth } from './context/AuthContext'
import { useSummits } from './lib/useSummits'
import AuthScreen from './pages/AuthScreen'
import Header from './components/Header'
import Nav from './components/Nav'
import HistoryPage from './pages/HistoryPage'
import MapPage from './pages/MapPage'
import AddSummitPage from './pages/AddSummitPage'
import ProfileModal from './components/ProfileModal'

function AppShell() {
  const { user, loading } = useAuth()
  const [page, setPage] = useState('history')
  const [editing, setEditing] = useState(null)
  const [showProfile, setShowProfile] = useState(false)
  const { summits, loading: summitsLoading, addSummit, updateSummit, deleteSummit, uploadPhoto } = useSummits()

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-white/40">Loading…</div>
  }

  if (!user) return <AuthScreen />

  async function handleSave(payload, id) {
    const result = id ? await updateSummit(id, payload) : await addSummit(payload)
    if (!result.error) {
      setEditing(null)
      setPage('history')
    }
    return result
  }

  function handleEdit(summit) {
    setEditing(summit)
    setPage('add')
  }

  async function handleDelete(summit) {
    if (confirm(`Delete "${summit.title}"?`)) {
      await deleteSummit(summit.id)
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header onProfileClick={() => setShowProfile(true)} />
      <Nav
        page={page}
        setPage={(p) => {
          if (p !== 'add') setEditing(null)
          setPage(p)
        }}
      />

      {page === 'history' && (
        <HistoryPage
          summits={summits}
          loading={summitsLoading}
          onEdit={handleEdit}
          onDelete={handleDelete}
          goToAdd={() => setPage('add')}
        />
      )}
      {page === 'map' && <MapPage summits={summits} />}
      {page === 'add' && (
        <AddSummitPage
          editing={editing}
          onSave={handleSave}
          onCancelEdit={() => { setEditing(null); setPage('history') }}
          uploadPhoto={uploadPhoto}
        />
      )}

      {showProfile && <ProfileModal summitCount={summits.length} onClose={() => setShowProfile(false)} />}
    </div>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <div className="max-w-2xl mx-auto min-h-screen bg-summit-950">
        <AppShell />
      </div>
    </AuthProvider>
  )
}
