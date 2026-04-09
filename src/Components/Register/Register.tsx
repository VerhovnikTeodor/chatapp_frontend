import { Link } from 'react-router-dom'

function Register() {
  return (
    <section className="mx-auto w-full max-w-md rounded-3xl border border-white/10 bg-slate-900/80 p-6 shadow-2xl shadow-violet-950/30 sm:p-8">
      <h1 className="text-2xl font-bold text-white">Register</h1>
      <p className="mt-1 text-sm text-slate-300">Pripravljena forma za povezavo z API endpointom.</p>

      <form className="mt-6 space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-200">Username</label>
          <input
            type="text"
            placeholder="teodor"
            className="w-full rounded-xl border border-slate-700 bg-slate-950/60 px-3 py-2.5 text-slate-100 placeholder:text-slate-500 outline-none ring-violet-400/60 focus:ring"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-200">Email</label>
          <input
            type="email"
            placeholder="you@example.com"
            className="w-full rounded-xl border border-slate-700 bg-slate-950/60 px-3 py-2.5 text-slate-100 placeholder:text-slate-500 outline-none ring-violet-400/60 focus:ring"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-200">Password</label>
          <input
            type="password"
            placeholder="••••••••"
            className="w-full rounded-xl border border-slate-700 bg-slate-950/60 px-3 py-2.5 text-slate-100 placeholder:text-slate-500 outline-none ring-violet-400/60 focus:ring"
          />
        </div>

        <button
          type="button"
          className="w-full rounded-xl bg-violet-400 px-4 py-2.5 font-semibold text-slate-950 transition hover:bg-violet-300"
        >
          Create account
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