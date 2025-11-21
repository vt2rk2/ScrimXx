'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import axios from 'axios'
import TournamentCard from '@/components/TournamentCard'
import AuthGuard from '@/components/AuthGuard'
import { authService } from '@/lib/auth'
import { t } from '@/lib/i18n'
import { TrophyIcon, GamepadIcon } from '@/components/icons'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api'

export default function Dashboard() {
  const router = useRouter()
  const [tournaments, setTournaments] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadTournaments()
    // Refresh tournaments every 5 seconds to show newly created ones
    const interval = setInterval(loadTournaments, 5000)
    return () => clearInterval(interval)
  }, [])

  const loadTournaments = async () => {
    try {
      const { data } = await axios.get(`${API_URL}/tournaments`)
      setTournaments(data.tournaments)
    } catch (err: any) {
      // Silently fail - backend might not be running
      if (err?.code !== 'ERR_NETWORK') {
        console.error('Failed to load tournaments:', err)
      }
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="sx-pulse-dot"></div>
      </div>
    )
  }

  return (
    <AuthGuard>
      <div className="min-h-screen p-6">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-4xl font-bold neon-text mb-8 fade-in-up flex items-center gap-3">
            <TrophyIcon className="w-10 h-10 text-purple-400" />
            {t('dashboard.title')}
          </h1>
          <div
            style={{
              padding: "30px",
              display: "flex",
              gap: "20px",
              flexWrap: "wrap",
            }}
          >
            {tournaments.length === 0 ? (
              <div className="w-full text-center py-12">
                <div className="card-neon rounded-2xl p-12 max-w-md mx-auto">
                  <GamepadIcon className="w-16 h-16 mx-auto mb-4 text-purple-400" />
                  <p className="text-slate-300 text-xl font-semibold mb-2">{t('home.noTournaments')}</p>
                  <p className="text-slate-500 text-sm">{t('home.checkBackSoon')}</p>
                </div>
              </div>
            ) : (
              tournaments.map((t) => (
                <div key={t._id || t.id} onClick={() => router.push(`/tournament/${t._id || t.id}`)} className="cursor-pointer">
                  <TournamentCard tournament={t} />
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </AuthGuard>
  )
}
