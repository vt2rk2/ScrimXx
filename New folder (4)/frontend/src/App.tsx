import React, { useEffect, useState } from 'react'
import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Landing from './pages/Landing'
import Auth from './pages/Auth'
import Dashboard from './pages/Dashboard'
import Leaderboard from './pages/Leaderboard'
import Profile from './pages/Profile'
import Challenge from './pages/Challenge'
import Chat from './pages/Chat'
import logoSx from './logo-sx.svg'

function LoadingSplash() {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center sx-loading-backdrop">
      <div className="flex flex-col items-center gap-4">

        {/* SX Loading Logo */}
        <img
          src={logoSx}
          alt="ScrimX Logo"
          className="w-20 h-20 rounded-2xl shadow-xl"
        />

        <div className="text-xs tracking-[0.3em] text-slate-300 uppercase">
          Loading ScrimX
        </div>

        <div className="flex gap-2 mt-1">
          <div className="sx-pulse-dot animate-pulse" />
          <div className="sx-pulse-dot animate-pulse delay-150" />
          <div className="sx-pulse-dot animate-pulse delay-300" />
        </div>

      </div>
    </div>
  )
}



export default function App() {
  const [booting, setBooting] = useState(true)

  useEffect(() => {
    const t = setTimeout(() => setBooting(false), 900)
    return () => clearTimeout(t)
  }, [])

  return (
    <div className="body-bg min-h-screen">
      {booting && <LoadingSplash />}
      <Navbar />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/auth" element={<Auth />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/leaderboard" element={<Leaderboard />} />
        <Route path="/profile/:id" element={<Profile />} />
        <Route path="/challenge" element={<Challenge />} />
        <Route path="/chat" element={<Chat />} />
      </Routes>
    </div>
  )
}
