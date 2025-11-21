'use client'

import React, { useState } from 'react'
import axios from 'axios'
import { authService } from '@/lib/auth'
import { getLanguage } from '@/lib/i18n'
import { XIcon, LoadingIcon, UserIcon, TrophyIcon } from './icons'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api'

interface JoinTournamentModalProps {
  tournament: any
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
}

export default function JoinTournamentModal({ tournament, isOpen, onClose, onSuccess }: JoinTournamentModalProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [step, setStep] = useState<'solo' | 'team'>('solo')
  const [gameUsername, setGameUsername] = useState('')
  const [teamName, setTeamName] = useState('')
  const [teamLogo, setTeamLogo] = useState<File | null>(null)

  const mode = tournament.season || '1v1'
  const isSolo = mode === '1v1'

  React.useEffect(() => {
    if (isOpen) {
      setStep(isSolo ? 'solo' : 'team')
      setError('')
      setGameUsername('')
      setTeamName('')
      setTeamLogo(null)
    }
  }, [isOpen, isSolo])

  const handleSoloJoin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const token = authService.getToken()
      if (!token) {
        setError('Not authenticated')
        return
      }

      await axios.post(
        `${API_URL}/teams/tournament/${tournament.id}/solo`,
        { gameUsername },
        { headers: { Authorization: `Bearer ${token}` } }
      )

      onSuccess()
      onClose()
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to join tournament')
    } finally {
      setLoading(false)
    }
  }

  const handleTeamCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const token = authService.getToken()
      if (!token) {
        setError('Not authenticated')
        return
      }

      const formData = new FormData()
      formData.append('name', teamName)
      if (teamLogo) {
        formData.append('logo', teamLogo)
      }

      const tournamentId = tournament.id || tournament._id
      if (!tournamentId) {
        setError('Invalid tournament ID')
        return
      }

      await axios.post(
        `${API_URL}/teams/tournament/${tournamentId}`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
          }
        }
      )

      onSuccess()
      onClose()
    } catch (err: any) {
      const errorMessage = err?.response?.data?.message || 'Failed to create team'
      setError(errorMessage)
      console.error('Create team error:', err)
      
      // If user already has a team, close modal after showing error
      if (errorMessage.includes('already have a team')) {
        setTimeout(() => {
          onClose()
          onSuccess() // Refresh to show the team
        }, 2000)
      }
    } finally {
      setLoading(false)
    }
  }

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setTeamLogo(e.target.files[0])
    }
  }

  if (!isOpen) return null

  const isRTL = getLanguage() === 'ar'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="card-neon rounded-2xl p-6 md:p-8 max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className={`flex items-center justify-between mb-6 ${isRTL ? 'flex-row-reverse' : ''}`}>
          <h2 className="text-2xl font-bold neon-text flex items-center gap-2">
            <TrophyIcon className="w-6 h-6" />
            {getLanguage() === 'ar' ? 'انضم للبطولة' : 'Join Tournament'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-slate-800 transition-colors"
          >
            <XIcon className="w-5 h-5" />
          </button>
        </div>

        <div className="mb-4 p-3 rounded-lg bg-slate-900/50 border border-slate-700">
          <p className="text-sm text-slate-300">
            <span className="font-semibold">{tournament.title}</span> - {mode}
          </p>
        </div>

        {isSolo ? (
          <form onSubmit={handleSoloJoin} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-2 flex items-center gap-2">
                <UserIcon className="w-4 h-4" />
                {getLanguage() === 'ar' ? 'اسم اللعبة (Game Username)' : 'Game Username'} *
              </label>
              <input
                type="text"
                value={gameUsername}
                onChange={(e) => setGameUsername(e.target.value)}
                className="w-full p-3 rounded-lg bg-slate-900/50 border border-slate-700 focus:border-purple-400 focus:ring-2 focus:ring-purple-400/20 transition-all"
                placeholder={getLanguage() === 'ar' ? 'اسمك في اللعبة' : 'Your in-game username'}
                required
              />
            </div>

            {error && (
              <div className="p-3 rounded-lg bg-red-900/30 border border-red-700 text-red-300 text-sm">
                {error}
              </div>
            )}

            <div className={`flex gap-2 ${isRTL ? 'justify-start' : 'justify-end'}`}>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg bg-slate-800 border border-slate-700 hover:border-slate-600 transition-all"
              >
                {getLanguage() === 'ar' ? 'إلغاء' : 'Cancel'}
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2 rounded-lg bg-gradient-to-r from-purple-600 to-cyan-500 text-black font-bold disabled:opacity-50 flex items-center gap-2"
              >
                {loading ? (
                  <>
                    <LoadingIcon className="w-4 h-4" />
                    {getLanguage() === 'ar' ? 'جاري الانضمام...' : 'Joining...'}
                  </>
                ) : (
                  <>
                    <TrophyIcon className="w-4 h-4" />
                    {getLanguage() === 'ar' ? 'انضم' : 'Join'}
                  </>
                )}
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleTeamCreate} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-2">
                {getLanguage() === 'ar' ? 'اسم الفريق' : 'Team Name'} *
              </label>
              <input
                type="text"
                value={teamName}
                onChange={(e) => setTeamName(e.target.value)}
                className="w-full p-3 rounded-lg bg-slate-900/50 border border-slate-700 focus:border-purple-400 focus:ring-2 focus:ring-purple-400/20 transition-all"
                placeholder={getLanguage() === 'ar' ? 'اسم فريقك' : 'Your team name'}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-2">
                {getLanguage() === 'ar' ? 'شعار الفريق' : 'Team Logo'}
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={handleLogoChange}
                className="hidden"
                id="team-logo-upload"
              />
              <label
                htmlFor="team-logo-upload"
                className="block px-4 py-2 rounded-lg bg-slate-800 border border-slate-700 hover:border-purple-400 cursor-pointer transition-all text-center"
              >
                {teamLogo ? teamLogo.name : (getLanguage() === 'ar' ? 'اختر شعار' : 'Choose Logo')}
              </label>
            </div>

            <div className="p-3 rounded-lg bg-blue-900/30 border border-blue-700 text-blue-300 text-sm">
              {(() => {
                const teamSize = parseInt(mode.split('v')[0]) || 2
                const invites = teamSize - 1
                return getLanguage() === 'ar' 
                  ? `بعد إنشاء الفريق، يمكنك دعوة ${invites} لاعبين للانضمام`
                  : `After creating the team, you can invite ${invites} players to join`
              })()}
            </div>

            {error && (
              <div className="p-3 rounded-lg bg-red-900/30 border border-red-700 text-red-300 text-sm">
                {error}
              </div>
            )}

            <div className={`flex gap-2 ${isRTL ? 'justify-start' : 'justify-end'}`}>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg bg-slate-800 border border-slate-700 hover:border-slate-600 transition-all"
              >
                {getLanguage() === 'ar' ? 'إلغاء' : 'Cancel'}
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2 rounded-lg bg-gradient-to-r from-purple-600 to-cyan-500 text-black font-bold disabled:opacity-50 flex items-center gap-2"
              >
                {loading ? (
                  <>
                    <LoadingIcon className="w-4 h-4" />
                    {getLanguage() === 'ar' ? 'جاري الإنشاء...' : 'Creating...'}
                  </>
                ) : (
                  <>
                    <TrophyIcon className="w-4 h-4" />
                    {getLanguage() === 'ar' ? 'إنشاء الفريق' : 'Create Team'}
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}

