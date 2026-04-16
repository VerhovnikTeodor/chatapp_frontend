import { useEffect, useState } from 'react'

type FriendItem = {
	id: string
	friendshipId?: string
	name: string
	lastMessage?: string
	lastSeen?: string
	unreadCount?: number
	isOnline?: boolean
}

type FriendsBarProps = {
	friends?: FriendItem[]
	activeFriendId?: string
	onFriendClick?: (friendId: string) => void
}

type BackendFriendship = {
	id: string
	userId: string
	friendId: string
	status: 'pending' | 'accepted' | 'rejected' | 'blocked'
}

type BackendUser = {
	id: string
	username: string
}


function FriendsBar({
	friends: friendsFromProps,
	activeFriendId,
	onFriendClick,
}: FriendsBarProps)



{
	const [friends, setFriends] = useState<FriendItem[]>([])
	const [pendingRequests, setPendingRequests] = useState<FriendItem[]>([])
	const [currentUserId, setCurrentUserId] = useState<string | null>(null)
	const [requestActionMessage, setRequestActionMessage] = useState('')
	const [requestActionError, setRequestActionError] = useState('')
	const [isSubmittingRequest, setIsSubmittingRequest] = useState(false)
	const [isLoading, setIsLoading] = useState(true)
	const [errorMessage, setErrorMessage] = useState('')

	useEffect(() => {
		if (friendsFromProps && friendsFromProps.length > 0) {
			setFriends(friendsFromProps)
			setPendingRequests([])
			setIsLoading(false)
			setErrorMessage('')
			return
		}

		const controller = new AbortController()
		const apiUrl = import.meta.env.VITE_API_URL ?? 'http://localhost:8000'
		const token = localStorage.getItem('access_token')
		const headers: HeadersInit = token ? { Authorization: `Bearer ${token}` } : {}

		const resolveDisplayName = (users: BackendUser[], userId: string) => {
			const user = users.find((lookupUser) => lookupUser.id === userId)
			return user ? user.username : `User ${userId.slice(0, 8)}`
		}

		const fetchFriends = async () => {
			setIsLoading(true)
			setErrorMessage('')
			setRequestActionError('')

			try {
				const meResponse = await fetch(`${apiUrl}/auth/me`, {
					method: 'GET',
					headers,
					credentials: 'include',
					signal: controller.signal,
				})

				if (!meResponse.ok) {
					throw new Error('ME_FETCH_FAILED')
				}

				const meData: { userId: string } = await meResponse.json()
				setCurrentUserId(meData.userId)

				const usersResponse = await fetch(`${apiUrl}/auth/users`, {
					method: 'GET',
					headers,
					credentials: 'include',
					signal: controller.signal,
				})

				if (!usersResponse.ok) {
					throw new Error('USERS_FETCH_FAILED')
				}

				const users: BackendUser[] = await usersResponse.json()

				const friendsResponse = await fetch(`${apiUrl}/friends/user/${meData.userId}`, {
					method: 'GET',
					headers,
					credentials: 'include',
					signal: controller.signal,
				})

				if (!friendsResponse.ok) {
					throw new Error('FRIENDS_FETCH_FAILED')
				}

				const acceptedFriendships: BackendFriendship[] = await friendsResponse.json()
				const mappedFriends: FriendItem[] = acceptedFriendships.map((friendship) => {
					const otherUserId = friendship.userId === meData.userId
						? friendship.friendId
						: friendship.userId

					return {
						id: otherUserId,
						friendshipId: friendship.id,
						name: resolveDisplayName(users, otherUserId),
						lastMessage: 'Klikni za začetek pogovora',
						lastSeen: '',
						unreadCount: 0,
						isOnline: false,
					}
				})

				const requestsResponse = await fetch(`${apiUrl}/friends/user/${meData.userId}/requests`, {
					method: 'GET',
					headers,
					credentials: 'include',
					signal: controller.signal,
				})

				if (!requestsResponse.ok) {
					throw new Error('REQUESTS_FETCH_FAILED')
				}

				const pendingFriendships: BackendFriendship[] = await requestsResponse.json()
				const mappedRequests: FriendItem[] = pendingFriendships.map((friendship) => ({
					id: friendship.id,
					friendshipId: friendship.id,
					name: resolveDisplayName(users, friendship.userId),
					lastMessage: 'Želi te dodati med prijatelje',
					lastSeen: '',
					unreadCount: 0,
					isOnline: false,
				}))

				setFriends(mappedFriends)
				setPendingRequests(mappedRequests)
			} catch (error) {
				if (error instanceof DOMException && error.name === 'AbortError') {
					return
				}
				setFriends([])
				setPendingRequests([])
				setErrorMessage('Prijateljev trenutno ni mogoče naložiti.')
			} finally {
				setIsLoading(false)
			}
		}

		void fetchFriends()

		return () => {
			controller.abort()
		}
	}, [friendsFromProps])

	const handleRequestAction = async (friendshipId: string, status: 'accepted' | 'rejected') => {
		if (!currentUserId) {
			setRequestActionError('Uporabnik ni prijavljen.')
			return
		}

		setIsSubmittingRequest(true)
		setRequestActionError('')
		setRequestActionMessage('')

		try {
			const apiUrl = import.meta.env.VITE_API_URL ?? 'http://localhost:8000'
			const token = localStorage.getItem('access_token')
			const headers: HeadersInit = token ? { Authorization: `Bearer ${token}` } : {}

			const response = await fetch(`${apiUrl}/friends/${friendshipId}/respond`, {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
					...headers,
				},
				credentials: 'include',
				body: JSON.stringify({ status }),
			})

			if (!response.ok) {
				const errorPayload = await response.json().catch(() => null)
				const backendMessage = errorPayload?.detail?.message
				throw new Error(backendMessage || 'Napaka pri obdelavi prošnje.')
			}

			setRequestActionMessage(
				status === 'accepted' ? 'Prošnja sprejeta.' : 'Prošnja zavrnjena.',
			)

			setPendingRequests((previous) => previous.filter((request) => request.friendshipId !== friendshipId))

			if (status === 'accepted') {
				const refreshResponse = await fetch(`${apiUrl}/friends/user/${currentUserId}`, {
					method: 'GET',
					headers,
					credentials: 'include',
				})

				if (refreshResponse.ok) {
					const refreshedFriends: BackendFriendship[] = await refreshResponse.json()
					setFriends((previous) => {
						const existingIds = new Set(previous.map((friend) => friend.friendshipId))
						const acceptedMapped: FriendItem[] = refreshedFriends
							.filter((friendship) => !existingIds.has(friendship.id))
							.map((friendship) => {
								const otherUserId = friendship.userId === currentUserId ? friendship.friendId : friendship.userId
								return {
									id: otherUserId,
									friendshipId: friendship.id,
									name: `User ${otherUserId.slice(0, 8)}`,
									lastMessage: 'Klikni za začetek pogovora',
									lastSeen: '',
									unreadCount: 0,
									isOnline: false,
								}
							})
						return [...previous, ...acceptedMapped]
					})
				}
			}
		} catch (error) {
			setRequestActionError(error instanceof Error ? error.message : 'Napaka pri obdelavi prošnje.')
		} finally {
			setIsSubmittingRequest(false)
		}
	}

    
	return (
		<aside className="h-full w-full max-w-sm rounded-3xl border border-white/10 bg-slate-900/80 shadow-2xl shadow-cyan-950/20">
			<header className="border-b border-white/10 px-4 py-4 sm:px-5">
				<h2 className="text-lg font-bold text-white">Friends</h2>
				<p className="mt-1 text-xs text-slate-400">Izberi stik za pogovor</p>
			</header>

			<div className="border-b border-white/10 px-4 py-3 sm:px-5">
				<input
					type="text"
					placeholder="Išči prijatelje..."
					className="w-full rounded-xl border border-slate-700 bg-slate-950/60 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 outline-none ring-cyan-400/60 focus:ring"
				/>
			</div>

			<ul className="max-h-[65vh] space-y-1 overflow-y-auto p-2 sm:p-3">
				{requestActionMessage && (
					<li className="rounded-xl px-3 py-2 text-xs text-emerald-300">{requestActionMessage}</li>
				)}

				{requestActionError && (
					<li className="rounded-xl px-3 py-2 text-xs text-rose-300">{requestActionError}</li>
				)}

				{!isLoading && pendingRequests.length > 0 && (
					<li className="px-3 pt-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
						Prošnje za prijateljstvo
					</li>
				)}

				{!isLoading && pendingRequests.map((request) => (
					<li key={request.id} className="rounded-2xl border border-white/10 bg-white/5 px-3 py-3">
						<p className="text-sm font-semibold text-white">{request.name}</p>
						<p className="mt-0.5 text-xs text-slate-400">{request.lastMessage}</p>
						<div className="mt-2 flex items-center gap-2">
							<button
								type="button"
								onClick={() => request.friendshipId && void handleRequestAction(request.friendshipId, 'accepted')}
								disabled={isSubmittingRequest}
								className="rounded-lg bg-emerald-400 px-2.5 py-1 text-xs font-semibold text-slate-950 transition hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-60"
							>
								Sprejmi
							</button>
							<button
								type="button"
								onClick={() => request.friendshipId && void handleRequestAction(request.friendshipId, 'rejected')}
								disabled={isSubmittingRequest}
								className="rounded-lg bg-rose-400 px-2.5 py-1 text-xs font-semibold text-slate-950 transition hover:bg-rose-300 disabled:cursor-not-allowed disabled:opacity-60"
							>
								Zavrni
							</button>
						</div>
					</li>
				))}

				{!isLoading && friends.length > 0 && (
					<li className="px-3 pt-2 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
						Prijatelji
					</li>
				)}

				{isLoading && (
					<li className="rounded-xl px-3 py-2 text-sm text-slate-400">Nalaganje prijateljev...</li>
				)}

				{!isLoading && errorMessage && (
					<li className="rounded-xl px-3 py-2 text-sm text-rose-300">{errorMessage}</li>
				)}

				{!isLoading && !errorMessage && friends.length === 0 && (
					<li className="rounded-xl px-3 py-2 text-sm text-slate-400">Še nimaš prijateljev.</li>
				)}

				{!isLoading && !errorMessage && friends.map((friend) => {
					const isActive = friend.id === activeFriendId

					return (
						<li key={friend.id}>
							<button
								type="button"
								onClick={() => onFriendClick?.(friend.id)}
								className={`flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-left transition ${
									isActive
										? 'bg-cyan-400/15 ring-1 ring-cyan-300/30'
										: 'hover:bg-white/5'
								}`}
							>
								<div className="relative shrink-0">
									<div className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-700 text-sm font-semibold text-white">
										{friend.name.slice(0, 2).toUpperCase()}
									</div>
									{friend.isOnline && (
										<span className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-slate-900 bg-emerald-400" />
									)}
								</div>

								<div className="min-w-0 flex-1">
									<div className="flex items-center justify-between gap-2">
										<p className="truncate text-sm font-semibold text-white">{friend.name}</p>
										<span className="shrink-0 text-[11px] text-slate-400">
											{friend.lastSeen ?? ''}
										</span>
									</div>
									<p className="mt-0.5 truncate text-xs text-slate-400">
										{friend.lastMessage ?? 'Ni še sporočil.'}
									</p>
								</div>

								{!!friend.unreadCount && friend.unreadCount > 0 && (
									<span className="ml-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-cyan-400 px-1.5 text-[11px] font-semibold text-slate-950">
										{friend.unreadCount}
									</span>
								)}
							</button>
						</li>
					)
				})}
			</ul>
		</aside>
	)
}

export type { FriendItem, FriendsBarProps }
export default FriendsBar
