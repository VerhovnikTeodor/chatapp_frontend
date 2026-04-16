import { useEffect, useState } from 'react'
import { NavLink } from 'react-router-dom'
import { useAuth } from '../AuthContext/AuthContext'

type UserLookupItem = {
  id: string
  username: string
}

const linkBase =
  'rounded-lg px-3 py-2 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/80'
const linkInactive = 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
const linkActive = 'bg-cyan-500/20 text-cyan-200 ring-1 ring-cyan-400/40'


const getNavClass = ({ isActive }: { isActive: boolean }) =>
  `${linkBase} ${isActive ? linkActive : linkInactive}`

function Navigation() {
  const [isQuickCreateOpen, setIsQuickCreateOpen] = useState(false)
  const [modalView, setModalView] = useState<'menu' | 'add-friend'>('menu')
  const [friendUsername, setFriendUsername] = useState('')
  const [isSubmittingFriend, setIsSubmittingFriend] = useState(false)
  const [friendActionMessage, setFriendActionMessage] = useState('')
  const [friendActionError, setFriendActionError] = useState('')

  const { isAuthenticated, logout, user } = useAuth()

    const links = isAuthenticated
    ? [
        { to: '/chat', label: 'Chat' },
      ]
    : [
        { to: '/', label: 'Home' },
        { to: '/login', label: 'Login' },
        { to: '/register', label: 'Register' },
      ]


  const closeQuickCreate = () => {
    setIsQuickCreateOpen(false)
    setModalView('menu')
    setFriendUsername('')
    setIsSubmittingFriend(false)
    setFriendActionMessage('')
    setFriendActionError('')
  }

  const buildAuthHeaders = (): HeadersInit => {
    const token = localStorage.getItem('access_token')
    return token ? { Authorization: `Bearer ${token}` } : {}
  }

  const handleAddFriend = async () => {
    if (!user?.userId) {
      setFriendActionError('Uporabnik ni prijavljen.')
      return
    }

    const normalizedUsername = friendUsername.trim()
    if (!normalizedUsername) {
      setFriendActionError('Vnesi username.')
      return
    }

    setIsSubmittingFriend(true)
    setFriendActionError('')
    setFriendActionMessage('')

    try {
      const apiUrl = import.meta.env.VITE_API_URL ?? 'http://localhost:8000'
      const headers = buildAuthHeaders()

      const usersResponse = await fetch(`${apiUrl}/auth/users`, {
        method: 'GET',
        headers,
        credentials: 'include',
      })

      if (!usersResponse.ok) {
        throw new Error('USERS_FETCH_FAILED')
      }

      const users: UserLookupItem[] = await usersResponse.json()
      const targetUser = users.find(
        (lookupUser) => lookupUser.username.toLowerCase() === normalizedUsername.toLowerCase(),
      )

      if (!targetUser) {
        setFriendActionError('Uporabnik s tem username ne obstaja.')
        return
      }

      if (targetUser.id === user.userId) {
        setFriendActionError('Ne moreš dodati samega sebe.')
        return
      }

      const createResponse = await fetch(`${apiUrl}/friends/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...headers,
        },
        credentials: 'include',
        body: JSON.stringify({
          userId: user.userId,
          friendId: targetUser.id,
        }),
      })

      if (!createResponse.ok) {
        const errorPayload = await createResponse.json().catch(() => null)
        const backendMessage = errorPayload?.detail?.message
        throw new Error(backendMessage || 'Prijatelja ni bilo mogoče dodati.')
      }

      setFriendActionMessage(`Uporabnik @${targetUser.username} je dodan.`)
      setFriendUsername('')
    } catch (error) {
      setFriendActionError(error instanceof Error ? error.message : 'Napaka pri dodajanju prijatelja.')
    } finally {
      setIsSubmittingFriend(false)
    }
  }

  useEffect(() => {
    const onEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeQuickCreate()
      }
    }

    window.addEventListener('keydown', onEsc)
    return () => {
      window.removeEventListener('keydown', onEsc)
    }
  }, [])

  return (
    <>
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

            {isAuthenticated && (
              <>
                <button
                  type="button"
                  onClick={() => setIsQuickCreateOpen(true)}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-cyan-400 text-lg font-bold text-slate-950 transition hover:bg-cyan-300"
                  aria-label="Ustvari novo"
                  title="Ustvari novo"
                >
                  +
                </button>

                <button className={`${linkBase} ${linkInactive}`} onClick={logout}>
                  Logout{user?.role ? ` (${user.role})` : ''}
                </button>
              </>
            )}
          </div>
        </nav>
      </header>

      {isQuickCreateOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={closeQuickCreate}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-white/10 bg-slate-900 p-4 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-base font-semibold text-white">Ustvari novo</h3>
              <button
                type="button"
                onClick={closeQuickCreate}
                className="rounded-md px-2 py-1 text-slate-300 hover:bg-white/10"
              >
                ✕
              </button>
            </div>

            {modalView === 'menu' ? (
              <div className="space-y-2">
                <button
                  type="button"
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-left text-sm text-white hover:bg-white/10"
                  onClick={closeQuickCreate}
                >
                  Nova skupina
                </button>

                <button
                  type="button"
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-left text-sm text-white hover:bg-white/10"
                  onClick={() => {
                    setModalView('add-friend')
                    setFriendActionError('')
                    setFriendActionMessage('')
                  }}
                >
                  Dodaj prijatelja
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <label className="block text-xs font-medium text-slate-300">Username</label>
                <input
                  type="text"
                  value={friendUsername}
                  onChange={(event) => setFriendUsername(event.target.value)}
                  placeholder="npr. teodor"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950/60 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 outline-none ring-cyan-400/60 focus:ring"
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') {
                      void handleAddFriend()
                    }
                  }}
                />

                {friendActionError && <p className="text-xs text-rose-300">{friendActionError}</p>}
                {friendActionMessage && <p className="text-xs text-emerald-300">{friendActionMessage}</p>}

                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    className="rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-white/10"
                    onClick={() => {
                      setModalView('menu')
                      setFriendActionError('')
                      setFriendActionMessage('')
                    }}
                  >
                    Nazaj
                  </button>
                  <button
                    type="button"
                    className="rounded-lg bg-cyan-400 px-3 py-2 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-60"
                    onClick={() => {
                      void handleAddFriend()
                    }}
                    disabled={isSubmittingFriend}
                  >
                    {isSubmittingFriend ? 'Dodajam...' : 'Dodaj'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  )
}

export default Navigation