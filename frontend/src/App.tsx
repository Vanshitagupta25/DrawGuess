import { WifiOff } from 'lucide-react'
import { Toaster } from 'react-hot-toast'
import { Navigate, Route, Routes } from 'react-router-dom'
import { useGame } from './context/GameContext'
import Home from './pages/Home'
import RoomPage from './pages/Room'

export default function App() {
  const { connected, room } = useGame()
  return (
    <>
      <Toaster position="top-center" toastOptions={{ style: { fontWeight: 800 } }} />
      {!connected && room && (
        <div className="fixed inset-x-0 top-0 z-50 flex items-center justify-center gap-2 bg-red-600 py-1 text-sm font-extrabold text-white">
          <WifiOff size={16} /> Connection lost, reconnecting…
        </div>
      )}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/room/:code" element={<RoomPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}
