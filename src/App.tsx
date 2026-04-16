import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import Navigation from './Components/Navigation/Navigation'
import HomePage from './Components/HomePage/HomePage'
import Login from './Components/Login/Login'
import Register from './Components/Register/Register'
import ChatWindow from './Components/ChatWindow/ChatWindow'
import { AuthProvider } from './Components/AuthContext/AuthContext'

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div className="min-h-screen bg-slate-950 text-slate-100">
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.2),_transparent_45%),radial-gradient(circle_at_bottom_right,_rgba(168,85,247,0.2),_transparent_40%)]" />
          <Navigation />
          <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/chat" element={<ChatWindow />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
