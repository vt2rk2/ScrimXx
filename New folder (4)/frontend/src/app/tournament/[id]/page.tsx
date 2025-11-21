'use client'

import React, { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import axios from 'axios'
import Image from 'next/image'
import { authService } from '@/lib/auth'
import { getLanguage } from '@/lib/i18n'
import JoinTournamentModal from '@/components/JoinTournamentModal'
import TeamInvitations from '@/components/TeamInvitations'
import { TrophyIcon, UserIcon, LoadingIcon, XIcon } from '@/components/icons'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api'

export default function TournamentPage() {
  const params = useParams()
  const router = useRouter()
  const [tournament, setTournament] = useState<any>(null)
  const [teams, setTeams] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showJoinModal, setShowJoinModal] = useState(false)
  const [userTeam, setUserTeam] = useState<any>(null)

  useEffect(() => {
    loadTournament()
    loadTeams()
  }, [params.id])

  const loadTournament = async () => {
    try {
      const { data } = await axios.get(`${API_URL}/tournaments/${params.id}`)
      console.log('Tournament loaded:', data.tournament)
      console.log('Image URL:', data.tournament?.imageUrl)
      setTournament(data.tournament)
    } catch (err) {
      console.error('Failed to load tournament:', err)
    } finally {
      setLoading(false)
    }
  }

  const loadTeams = async () => {
    try {
      const token = authService.getToken()
      if (!token) return

      const { data } = await axios.get(`${API_URL}/teams/tournament/${params.id}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      setTeams(data.teams)

      // Find user's team
      const user = authService.getUser()
      if (user) {
        const myTeam = data.teams.find((t: any) => 
          t.captainId === user.id || t.members.some((m: any) => m.id === user.id)
        )
        setUserTeam(myTeam)
      }
    } catch (err) {
      console.error('Failed to load teams:', err)
    }
  }

  const handleJoinSuccess = () => {
    loadTournament()
    loadTeams()
  }

  const handleDeleteTeam = async () => {
    if (!userTeam) return
    
    if (!confirm(getLanguage() === 'ar' 
      ? 'هل أنت متأكد من حذف الفريق؟ هذا الإجراء لا يمكن التراجع عنه.'
      : 'Are you sure you want to delete the team? This action cannot be undone.'
    )) {
      return
    }

    try {
      const token = authService.getToken()
      if (!token) return

      await axios.delete(`${API_URL}/teams/${userTeam.id}`, {
        headers: { Authorization: `Bearer ${token}` }
      })

      setUserTeam(null)
      loadTournament()
      loadTeams()
    } catch (err: any) {
      console.error('Failed to delete team:', err)
      alert(err?.response?.data?.message || 'Failed to delete team')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="sx-pulse-dot"></div>
          <div className="text-slate-400">Loading...</div>
        </div>
      </div>
    )
  }

  if (!tournament) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-xl text-slate-300 mb-4">Tournament not found</p>
          <button
            onClick={() => router.push('/dashboard')}
            className="px-6 py-2 rounded-lg bg-gradient-to-r from-purple-600 to-cyan-500 text-black font-bold"
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    )
  }

  const mode = tournament.season || '1v1'
  const isSolo = mode === '1v1'
  const isRTL = getLanguage() === 'ar'

  return (
    <div className="min-h-screen p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Tournament Header */}
        <div className="card-neon rounded-2xl p-6 md:p-8">
          <div className="flex flex-col md:flex-row gap-6">
            {tournament.imageUrl ? (
              <div className="relative w-full md:w-64 h-48 md:h-64 rounded-xl overflow-hidden border border-slate-700 bg-slate-900">
                <Image
                  src={
                    tournament.imageUrl.startsWith('http') 
                      ? tournament.imageUrl 
                      : `http://localhost:4000${tournament.imageUrl}`
                  }
                  alt={tournament.title}
                  fill
                  className="object-cover"
                  unoptimized={true}
                  priority
                />
              </div>
            ) : (
              <div className="relative w-full md:w-64 h-48 md:h-64 rounded-xl overflow-hidden border border-slate-700 bg-gradient-to-br from-purple-900/20 to-cyan-900/20 flex items-center justify-center">
                <TrophyIcon className="w-16 h-16 text-purple-400 opacity-50" />
              </div>
            )}
            <div className="flex-1">
              <h1 className="text-3xl md:text-4xl font-bold neon-text mb-4">{tournament.title}</h1>
              <div className="space-y-2 text-slate-300">
                <p><span className="font-semibold">Game:</span> {tournament.game}</p>
                <p><span className="font-semibold">Mode:</span> {mode}</p>
                <p><span className="font-semibold">Prize:</span> {tournament.prize} {tournament.prizeCurrency}</p>
                <p><span className="font-semibold">Date:</span> {tournament.date}</p>
                {tournament.description && (
                  <p className="mt-4 text-slate-400">{tournament.description}</p>
                )}
              </div>
              {authService.isAuthenticated() && !userTeam && (
                <button
                  onClick={() => setShowJoinModal(true)}
                  className="mt-6 px-6 py-3 rounded-lg bg-gradient-to-r from-purple-600 to-cyan-500 text-black font-bold hover:shadow-lg hover:shadow-purple-500/30 transition-all flex items-center gap-2"
                >
                  <TrophyIcon className="w-5 h-5" />
                  {getLanguage() === 'ar' ? 'انضم للبطولة' : 'Join Tournament'}
                </button>
              )}
              {authService.isAuthenticated() && userTeam && (
                <div className="mt-6 p-4 rounded-lg bg-green-900/30 border border-green-700 text-green-300">
                  {getLanguage() === 'ar' ? 'لديك فريق في هذه البطولة' : 'You already have a team in this tournament'}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* User's Team Section */}
        {userTeam && (
          <div className="card-neon rounded-2xl p-6">
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
              <TrophyIcon className="w-6 h-6" />
              {getLanguage() === 'ar' ? 'فريقك' : 'Your Team'}
            </h2>
            <div className="space-y-4">
              <div className="p-4 rounded-lg bg-slate-900/50 border border-slate-700">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold">{userTeam.name}</h3>
                    <p className="text-sm text-slate-400">
                      {getLanguage() === 'ar' ? 'القائد:' : 'Captain:'} {userTeam.captain?.username}
                    </p>
                    <p className="text-sm text-slate-400">
                      {getLanguage() === 'ar' ? 'الأعضاء:' : 'Members:'} {userTeam.members.length + 1}/{parseInt(mode.split('v')[0])}
                    </p>
                  </div>
                  {userTeam.logoUrl && (
                    <div className="relative w-16 h-16 rounded-lg overflow-hidden">
                      <Image
                        src={userTeam.logoUrl.startsWith('http') ? userTeam.logoUrl : `http://localhost:4000${userTeam.logoUrl}`}
                        alt={userTeam.name}
                        fill
                        className="object-cover"
                        unoptimized
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Team Invitations */}
              {userTeam.captainId === authService.getUser()?.id && (
                <>
                  <TeamInvitations
                    teamId={userTeam.id}
                    tournament={tournament}
                    onUpdate={loadTeams}
                  />
                  <button
                    onClick={handleDeleteTeam}
                    className="mt-4 px-4 py-2 rounded-lg bg-red-900/30 border border-red-700 text-red-300 hover:bg-red-900/50 transition-all flex items-center gap-2"
                  >
                    <XIcon className="w-4 h-4" />
                    {getLanguage() === 'ar' ? 'حذف الفريق' : 'Delete Team'}
                  </button>
                </>
              )}
            </div>
          </div>
        )}

        {/* Teams List (for team tournaments) */}
        {!isSolo && teams.length > 0 && (
          <div className="card-neon rounded-2xl p-6">
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
              <TrophyIcon className="w-6 h-6" />
              {getLanguage() === 'ar' ? 'الفِرق المشاركة' : 'Participating Teams'}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {teams.map((team) => (
                <div
                  key={team.id}
                  className="p-4 rounded-lg bg-slate-900/50 border border-slate-700 hover:border-purple-500/50 transition-all"
                >
                  <div className="flex items-center gap-3">
                    {team.logoUrl && (
                      <div className="relative w-12 h-12 rounded-lg overflow-hidden">
                        <Image
                          src={team.logoUrl.startsWith('http') ? team.logoUrl : `http://localhost:4000${team.logoUrl}`}
                          alt={team.name}
                          fill
                          className="object-cover"
                          unoptimized
                        />
                      </div>
                    )}
                    <div className="flex-1">
                      <h3 className="font-semibold">{team.name}</h3>
                      <p className="text-sm text-slate-400">
                        {team.members.length + 1}/{parseInt(mode.split('v')[0])} {getLanguage() === 'ar' ? 'لاعبين' : 'players'}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Join Modal */}
      {showJoinModal && tournament && (
        <JoinTournamentModal
          tournament={tournament}
          isOpen={showJoinModal}
          onClose={() => setShowJoinModal(false)}
          onSuccess={handleJoinSuccess}
        />
      )}
    </div>
  )
}

