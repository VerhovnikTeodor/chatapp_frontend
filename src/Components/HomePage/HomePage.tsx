import { Link } from 'react-router-dom'

function HomePage() {
  return (
    <section className="rounded-3xl border border-white/10 bg-slate-900/70 p-8 shadow-2xl shadow-cyan-900/10">
      <p className="inline-flex rounded-full border border-cyan-300/30 bg-cyan-400/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-cyan-200">
        Realtime Messaging Platform
      </p>
      <h1 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
        Welcome to ChatApp
      </h1>
      <p className="mt-3 max-w-2xl text-slate-300">
        Čist in hiter frontend za chat, avtentikacijo in sobe. Trenutno je to UI demo,
        pripravljen za povezavo z backend hooki in API funkcijami.
      </p>

      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          to="/register"
          className="rounded-xl bg-cyan-400 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300"
        >
          Ustvari račun
        </Link>
        <Link
          to="/chat"
          className="rounded-xl border border-slate-700 px-5 py-2.5 text-sm font-semibold text-slate-200 transition hover:border-slate-500 hover:bg-slate-800"
        >
          Odpri chat
        </Link>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-slate-800/60 p-4">
          <h3 className="font-semibold text-white">Real-time chat</h3>
          <p className="mt-1 text-sm text-slate-300">Socket.IO integracija in live posodobitve.</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-slate-800/60 p-4">
          <h3 className="font-semibold text-white">Auth</h3>
          <p className="mt-1 text-sm text-slate-300">Login/Register flow z JWT podporo.</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-slate-800/60 p-4">
          <h3 className="font-semibold text-white">Rooms</h3>
          <p className="mt-1 text-sm text-slate-300">Skupine, kanali in razširljiv architecture.</p>
        </div>
      </div>
    </section>
  )
}

export default HomePage