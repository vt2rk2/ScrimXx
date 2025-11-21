'use client'

import React, { useEffect, useState } from 'react'
import TournamentCard from '@/components/TournamentCard'
import logoSx from '@/logo-sx.svg'
import Image from 'next/image'
import axios from 'axios'
import { useRouter } from 'next/navigation'
import { authService } from '@/lib/auth'
import { getLanguage, t } from '@/lib/i18n'
import { TrophyIcon, GamepadIcon, SparkleIcon, LoadingIcon } from '@/components/icons'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api'

function LoadingSplash() {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center sx-loading-backdrop">
      <div className="flex flex-col items-center gap-4">
        <Image
          src={logoSx}
          alt="ScrimX Logo"
          width={80}
          height={80}
          className="rounded-2xl shadow-xl float-animation"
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

export default function Home() {
  const [booting, setBooting] = useState(true)
  const [tournaments, setTournaments] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const t = setTimeout(() => setBooting(false), 900)
    loadTournaments()
    // Refresh tournaments every 5 seconds to show newly created ones
    const interval = setInterval(loadTournaments, 5000)
    return () => {
      clearTimeout(t)
      clearInterval(interval)
    }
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

  const handleJoinTournament = async (tournamentId: string) => {
    if (!authService.isAuthenticated()) {
      router.push('/auth')
      return
    }

    try {
      await axios.post(`${API_URL}/tournaments/${tournamentId}/join`)
      alert('Successfully joined tournament!')
      loadTournaments()
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Failed to join tournament')
    }
  }

  return (
    <main className="min-h-screen relative">
      {booting && <LoadingSplash />}
      
      {/* Animated background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-purple-500/5 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-0 right-0 w-[600px] h-[600px] bg-cyan-500/5 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1.5s' }}></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-purple-500/3 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '3s' }}></div>
      </div>
      
      <div className="mx-auto max-w-7xl px-4 py-12 relative z-10" dir="rtl">
        <div className="flex items-center justify-between mb-12 fade-in-up">
          <div>
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight neon-text mb-3 flex items-center gap-3">
              <TrophyIcon className="w-10 h-10 md:w-12 md:h-12 text-purple-400" />
              {t('home.tournaments')}
            </h1>
            <p className="text-base text-slate-400 mt-2">
              {t('home.chooseTournament')}
            </p>
          </div>
          <span className="hidden md:inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs border border-purple-500/30 bg-purple-500/10 text-purple-300 tracking-[0.25em] uppercase backdrop-blur-sm glow-purple">
            <SparkleIcon className="w-4 h-4" />
            {t('home.primeStyle')}
          </span>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="flex flex-col items-center gap-4">
              <LoadingIcon className="w-8 h-8 text-purple-400" />
              <p className="text-slate-400">{t('common.loading')}</p>
            </div>
          </div>
        ) : (
          <div className="grid gap-6 md:gap-8 md:grid-cols-2 lg:grid-cols-3">
            {tournaments.length === 0 ? (
              <div className="col-span-full text-center py-20">
                <div className="card-neon rounded-2xl p-12 max-w-md mx-auto">
                  <GamepadIcon className="w-16 h-16 mx-auto mb-4 text-purple-400" />
                  <p className="text-slate-300 text-xl font-semibold mb-2">{t('home.noTournaments')}</p>
                  <p className="text-slate-500 text-sm">{t('home.checkBackSoon')}</p>
                </div>
              </div>
            ) : (
              tournaments.map((t, index) => (
                <div
                  key={t._id}
                  className="fade-in-up cursor-pointer"
                  style={{ animationDelay: `${index * 0.15}s` }}
                  onClick={() => {
                    if (authService.isAuthenticated()) {
                      router.push(`/tournament/${t._id}`)
                    } else {
                      router.push('/auth')
                    }
                  }}
                >
                  <TournamentCard
                    id={t._id}
                    title={t.title}
                    season={t.season || 'S1'}
                    gameName={t.game}
                    gameCode={t.gameCode || 'GAME'}
                    prize={`${t.prize.toLocaleString()} ${t.prizeCurrency || 'SAR'}`}
                    endDay={t.date.split(' ')[0] || '30'}
                    endMonth={t.date.split(' ')[1] || 'NOV'}
                    players={t.players?.length || 0}
                    imageUrl={t.imageUrl || 'https://images.pexels.com/photos/9072300/pexels-photo-9072300.jpeg?auto=compress&cs=tinysrgb&w=1200'}
                  />
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </main>
  )
}
