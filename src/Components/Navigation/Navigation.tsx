import { NavLink } from 'react-router-dom'

const linkBase =
  'rounded-lg px-3 py-2 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/80'
const linkInactive = 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
const linkActive = 'bg-cyan-500/20 text-cyan-200 ring-1 ring-cyan-400/40'

const links = [
  { to: '/', label: 'Home' },
  { to: '/chat', label: 'Chat' },
  { to: '/login', label: 'Login' },
  { to: '/register', label: 'Register' },
]

const getNavClass = ({ isActive }: { isActive: boolean }) =>
  `${linkBase} ${isActive ? linkActive : linkInactive}`

function Navigation() {
  return (
    <header className="sticky top-0 z-20 border-b border-white/10 bg-slate-950/70 backdrop-blur-xl">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <NavLink to="/" className="inline-flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-cyan-300 shadow-[0_0_15px_rgba(103,232,249,.8)]" />
          <span className="text-lg font-bold text-white">ChatApp</span>
        </NavLink>

        <div className="flex flex-wrap items-center gap-1 sm:gap-2">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} className={getNavClass}>
              {link.label}
            </NavLink>
          ))}
        </div>
      </nav>
    </header>
  )
}

export default Navigation