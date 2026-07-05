import { useCallback, useEffect, useState } from 'react'
import { supabase } from './supabase'
import { useAuth } from '../context/AuthContext'

export function useSummits() {
  const { user } = useAuth()
  const [summits, setSummits] = useState([])
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    if (!user) return
    setLoading(true)
    const { data, error } = await supabase
      .from('summits')
      .select('*')
      .eq('user_id', user.id)
      .order('climbed_on', { ascending: false })
    if (!error) setSummits(data)
    setLoading(false)
  }, [user])

  useEffect(() => {
    refresh()
  }, [refresh])

  async function addSummit(summit) {
    const { error } = await supabase.from('summits').insert({ ...summit, user_id: user.id })
    if (!error) await refresh()
    return { error }
  }

  async function updateSummit(id, summit) {
    const { error } = await supabase.from('summits').update(summit).eq('id', id)
    if (!error) await refresh()
    return { error }
  }

  async function deleteSummit(id) {
    const { error } = await supabase.from('summits').delete().eq('id', id)
    if (!error) await refresh()
    return { error }
  }

  async function uploadPhoto(file) {
    const ext = file.name.split('.').pop()
    const path = `${user.id}/${crypto.randomUUID()}.${ext}`
    const { error } = await supabase.storage.from('summit-photos').upload(path, file)
    if (error) return { error }
    const { data } = supabase.storage.from('summit-photos').getPublicUrl(path)
    return { url: data.publicUrl }
  }

  return { summits, loading, addSummit, updateSummit, deleteSummit, uploadPhoto, refresh }
}
