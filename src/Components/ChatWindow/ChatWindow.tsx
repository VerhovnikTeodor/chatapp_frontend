import { useEffect, useState } from 'react'

import { io } from 'socket.io-client'
import FriendsBar from '../FriendsBar/FriendsBar'

interface Message {
  user: string;
  content: string;
}

const socket = io("http://localhost:8000", {
  autoConnect: false,
  transports: ["websocket"],
})

function ChatWindow() {
  const [isConnected, setIsConnected] = useState(socket.connected)
  const [messages, setMessages] = useState<Message[]>([])
  const [currentMessage, setCurrentMessage] = useState('')
  const [activeFriendId, setActiveFriendId] = useState('1')

  useEffect(() => {
    socket.on('connect', () => {
      setIsConnected(true)
      console.log('Povezan s strežnikom!')
    })
    
    socket.on('disconnect', () => {
      setIsConnected(false)
      console.log('Povezava prekinjena.')
    })

    socket.on('pozdrav', (data) => {
      console.log('Strežnik:', data.sporocilo)
    })

    socket.on('chat_message', (newMessage: Message) => {
      setMessages((prevMessages) => [...prevMessages, newMessage])
    })

    socket.connect()

    return () => {
      socket.off('connect')
      socket.off('disconnect')
      socket.off('pozdrav')
      socket.off('chat_message')
    }
  }, [])

  const sendMessage = () => {
    if (!socket.connected) {
      console.warn('Socket ni povezan.')
      return
    }

    if (currentMessage.trim() !== '') {
      const messageData: Message = { user: 'Teodor', content: currentMessage }

      socket.timeout(5000).emit('chat_message', messageData, (err: any, ack: any) => {
        if (err) {
          console.error('Emit timeout / error:', err)
          return
        }
        console.log('ACK od serverja:', ack)
      })

      setCurrentMessage('')
    }
  }

  return (
    <section className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-4 md:grid-cols-[20rem_1fr] md:items-start">
      <FriendsBar activeFriendId={activeFriendId} onFriendClick={setActiveFriendId} />

      <div className="rounded-3xl border border-white/10 bg-slate-900/80 p-5 shadow-2xl shadow-cyan-950/20 sm:p-6">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-white sm:text-2xl">Chat Room</h1>
            <p className="mt-1 text-xs text-slate-400">Aktiven kontakt: #{activeFriendId}</p>
          </div>
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              isConnected
                ? 'bg-emerald-400/15 text-emerald-200 ring-1 ring-emerald-300/30'
                : 'bg-rose-400/15 text-rose-200 ring-1 ring-rose-300/30'
            }`}
          >
            {isConnected ? 'Povezan' : 'Nepovezan'}
          </span>
        </div>

        <ul className="mb-4 h-[50vh] space-y-2 overflow-y-auto rounded-2xl border border-white/10 bg-slate-950/40 p-3">
          {messages.length === 0 ? (
            <li className="text-sm text-slate-400">Ni še sporočil. Pošlji prvega 👋</li>
          ) : (
            messages.map((msg, index) => (
              <li key={index} className="rounded-xl bg-slate-800/70 p-3 text-sm text-slate-100">
                <span className="mr-2 font-semibold text-cyan-300">{msg.user}:</span>
                {msg.content}
              </li>
            ))
          )}
        </ul>

        <div className="flex gap-2">
          <input
            type="text"
            value={currentMessage}
            onChange={(e) => setCurrentMessage(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
            placeholder="Vpiši sporočilo..."
            className="w-full rounded-xl border border-slate-700 bg-slate-950/60 px-3 py-2.5 text-slate-100 placeholder:text-slate-500 outline-none ring-cyan-400/60 focus:ring"
          />
          <button
            onClick={sendMessage}
            className="rounded-xl bg-cyan-400 px-4 py-2.5 font-semibold text-slate-950 transition hover:bg-cyan-300"
          >
            Pošlji
          </button>
        </div>
      </div>
    </section>
  )
}

export default ChatWindow
