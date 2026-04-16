import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'

function Register() {
  const navigate = useNavigate()
  const apiBaseUrl = useMemo(() => import.meta.env.VITE_API_URL || 'http://localhost:8000', [])

  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setErrorMessage('')
    setSuccessMessage('')

    if (!username.trim() || !email.trim() || !password.trim()) {
      setErrorMessage('Izpolni vsa polja.')
      return
    }

    setIsSubmitting(true)
    try {
      const response = await fetch(`${apiBaseUrl}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          username: username.trim(),
          email: email.trim(),
          password,
        }),
      })

      const data = await response.json().catch(() => null)

      if (!response.ok) {
        const message = data?.detail?.message || data?.detail || 'Registracija ni uspela.'
        setErrorMessage(String(message))
        return
      }

      setSuccessMessage('Registracija uspešna. Preusmerjam na prijavo...')
      setUsername('')
      setEmail('')
      setPassword('')

      setTimeout(() => {
        navigate('/login')
      }, 800)
    } catch {
      setErrorMessage('Napaka povezave s strežnikom.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="mx-auto w-full max-w-md rounded-3xl border border-white/10 bg-slate-900/80 p-6 shadow-2xl shadow-violet-950/30 sm:p-8">
      <h1 className="text-2xl font-bold text-white">Register</h1>
      <p className="mt-1 text-sm text-slate-300">Pripravljena forma za povezavo z API endpointom.</p>

      <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-200">Username</label>
          <input
            type="text"
            placeholder="username"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            disabled={isSubmitting}
            className="w-full rounded-xl border border-slate-700 bg-slate-950/60 px-3 py-2.5 text-slate-100 placeholder:text-slate-500 outline-none ring-violet-400/60 focus:ring"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-200">Email</label>
          <input
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            disabled={isSubmitting}
            className="w-full rounded-xl border border-slate-700 bg-slate-950/60 px-3 py-2.5 text-slate-100 placeholder:text-slate-500 outline-none ring-violet-400/60 focus:ring"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-200">Password</label>
          <input
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            disabled={isSubmitting}
            className="w-full rounded-xl border border-slate-700 bg-slate-950/60 px-3 py-2.5 text-slate-100 placeholder:text-slate-500 outline-none ring-violet-400/60 focus:ring"
          />
        </div>

        {errorMessage ? <p className="text-sm text-rose-300">{errorMessage}</p> : null}
        {successMessage ? <p className="text-sm text-emerald-300">{successMessage}</p> : null}

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-xl bg-violet-400 px-4 py-2.5 font-semibold text-slate-950 transition hover:bg-violet-300"
        >
          {isSubmitting ? 'Ustvarjam...' : 'Create account'}
        </button>
      </form>

      <p className="mt-4 text-center text-sm text-slate-400">
        Imaš račun?{' '}
        <Link to="/login" className="font-semibold text-violet-300 hover:text-violet-200">
          Prijavi se
        </Link>
      </p>
    </section>
  )
}

export default Register