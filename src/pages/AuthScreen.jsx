import { useState } from 'react'
import { Mountain } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import MountainRidge from '../components/MountainRidge'

export default function AuthScreen() {
  const [mode, setMode] = useState('login')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const { signIn, signUp } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [username, setUsername] = useState('')
  const [fullName, setFullName] = useState('')
  const [dob, setDob] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setNotice('')
    setLoading(true)

    if (mode === 'login') {
      const { error } = await signIn({ email, password })
      if (error) setError(error.message)
    } else {
      if (password.length < 8) {
        setError('Password must be at least 8 characters')
        setLoading(false)
        return
      }
      if (!username.trim()) {
        setError('Choose a username')
        setLoading(false)
        return
      }
      const { error } = await signUp({ email, password, username, fullName, dob })
      if (error) {
        setError(error.message)
      } else {
        setNotice('Account created! Check your email to confirm, then sign in.')
        setMode('login')
      }
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-summit-950 px-4">
      <div className="absolute inset-0 bg-gradient-to-b from-summit-950 via-summit-950/95 to-summit-950" />
      <MountainRidge className="absolute bottom-0 left-0 w-full h-56 opacity-90" />

      <div className="relative w-full max-w-md bg-summit-900/90 backdrop-blur-xl rounded-3xl p-8 shadow-2xl border border-white/10">
        <div className="flex items-center justify-center gap-3 mb-8">
          <Mountain className="w-9 h-9 text-summit-amber" strokeWidth={1.5} />
          <h1 className="font-display text-3xl font-medium tracking-tight">SummitLog</h1>
        </div>

        {error && (
          <div className="mb-4 text-sm bg-summit-danger/15 border border-summit-danger/30 text-summit-danger rounded-xl px-4 py-3">
            {error}
          </div>
        )}
        {notice && (
          <div className="mb-4 text-sm bg-emerald-900/20 border border-emerald-700/30 text-emerald-400 rounded-xl px-4 py-3">
            {notice}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <h2 className="text-xl font-medium text-center mb-2">
            {mode === 'login' ? 'Welcome back' : 'Create your account'}
          </h2>

          {mode === 'register' && (
            <>
              <input
                type="text"
                placeholder="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-summit-800 border border-white/10 focus:border-summit-amber rounded-2xl px-5 py-3.5 outline-none transition-colors"
                required
              />
              <input
                type="text"
                placeholder="Full name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full bg-summit-800 border border-white/10 focus:border-summit-amber rounded-2xl px-5 py-3.5 outline-none transition-colors"
              />
              <input
                type="date"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                className="w-full bg-summit-800 border border-white/10 focus:border-summit-amber rounded-2xl px-5 py-3.5 outline-none transition-colors text-white/70"
              />
            </>
          )}

          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full bg-summit-800 border border-white/10 focus:border-summit-amber rounded-2xl px-5 py-3.5 outline-none transition-colors"
            required
          />
          <input
            type="password"
            placeholder={mode === 'register' ? 'Password (min 8 characters)' : 'Password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-summit-800 border border-white/10 focus:border-summit-amber rounded-2xl px-5 py-3.5 outline-none transition-colors"
            required
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-summit-amber hover:bg-summit-amber-bright text-summit-950 font-semibold py-3.5 rounded-2xl transition-colors disabled:opacity-50"
          >
            {loading ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}
          </button>
        </form>

        <div className="text-center mt-6 text-sm text-white/50">
          {mode === 'login' ? (
            <button onClick={() => { setMode('register'); setError(''); setNotice('') }} className="text-summit-amber hover:text-summit-amber-bright">
              New here? Create an account
            </button>
          ) : (
            <button onClick={() => { setMode('login'); setError(''); setNotice('') }} className="text-summit-amber hover:text-summit-amber-bright">
              Already have an account? Sign in
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
