'use client'

import React, { useState, useEffect } from 'react'
import axios from 'axios'
import { authService } from '@/lib/auth'
import { getLanguage } from '@/lib/i18n'
import { UserIcon, CheckIcon, XIcon, LoadingIcon, TrophyIcon } from './icons'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api'

interface TeamInvitationsProps {
  teamId: string
  tournament: any
  onUpdate: () => void
}

export default function TeamInvitations({ teamId, tournament, onUpdate }: TeamInvitationsProps) {
  const [invitations, setInvitations] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [inviteUsername, setInviteUsername] = useState('')
  const [inviting, setInviting] = useState(false)
  const [error, setError] = useState('')

  const mode = tournament.season || '1v1'
  const maxTeamSize = parseInt(mode.split('v')[0])
  const maxInvites = maxTeamSize - 1

  useEffect(() => {
    loadInvitations()
  }, [teamId])

  const loadInvitations = async () => {
    try {
      const token = authService.getToken()
      if (!token) return

      // Get all invitations for this team (sent by captain)
      const { data } = await axios.get(`${API_URL}/teams/${teamId}/invitations`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      
      setInvitations(data.invitations || [])
    } catch (err) {
      // If endpoint doesn't exist, try alternative
      const token = authService.getToken()
      if (token) {
        try {
          const { data: teamData } = await axios.get(`${API_URL}/teams/tournament/${tournament.id}`, {
            headers: { Authorization: `Bearer ${token}` }
          })
          const team = teamData.teams.find((t: any) => t.id === teamId)
          if (team) {
            const { data: invData } = await axios.get(`${API_URL}/teams/invitations`, {
              headers: { Authorization: `Bearer ${token}` }
            })
            const teamInvitations = invData.invitations.filter((inv: any) => inv.team?.id === teamId)
            setInvitations(teamInvitations)
          }
        } catch (err2) {
          console.error('Failed to load invitations:', err2)
        }
      }
    } finally {
      setLoading(false)
    }
  }

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setInviting(true)

    try {
      const token = authService.getToken()
      if (!token) {
        setError('Not authenticated')
        return
      }

      await axios.post(
        `${API_URL}/teams/${teamId}/invite`,
        { username: inviteUsername },
        { headers: { Authorization: `Bearer ${token}` } }
      )

      setInviteUsername('')
      loadInvitations()
      onUpdate()
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to send invitation')
    } finally {
      setInviting(false)
    }
  }

  const handleRespond = async (invitationId: string, action: 'accept' | 'reject') => {
    try {
      const token = authService.getToken()
      if (!token) return

      await axios.post(
        `${API_URL}/teams/invitations/${invitationId}/respond`,
        { action },
        { headers: { Authorization: `Bearer ${token}` } }
      )

      loadInvitations()
      onUpdate()
    } catch (err: any) {
      console.error('Failed to respond to invitation:', err)
    }
  }

  const isRTL = getLanguage() === 'ar'

  return (
    <div className="card-neon rounded-xl p-4 space-y-4">
      <h3 className="text-lg font-bold flex items-center gap-2">
        <UserIcon className="w-5 h-5" />
        {getLanguage() === 'ar' ? 'دعوات الفريق' : 'Team Invitations'}
      </h3>

      {/* Invite Form */}
      <form onSubmit={handleInvite} className="space-y-2">
        <div className="flex gap-2">
          <input
            type="text"
            value={inviteUsername}
            onChange={(e) => setInviteUsername(e.target.value)}
            className="flex-1 p-2 rounded-lg bg-slate-900/50 border border-slate-700 focus:border-purple-400 focus:ring-2 focus:ring-purple-400/20 transition-all"
            placeholder={getLanguage() === 'ar' ? 'اسم المستخدم' : 'Username'}
            required
          />
          <button
            type="submit"
            disabled={inviting}
            className="px-4 py-2 rounded-lg bg-gradient-to-r from-purple-600 to-cyan-500 text-black font-bold disabled:opacity-50 flex items-center gap-2"
          >
            {inviting ? (
              <LoadingIcon className="w-4 h-4" />
            ) : (
              <>
                <UserIcon className="w-4 h-4" />
                {getLanguage() === 'ar' ? 'دعوة' : 'Invite'}
              </>
            )}
          </button>
        </div>
        {error && (
          <p className="text-sm text-red-300">{error}</p>
        )}
        <p className="text-xs text-slate-400">
          {getLanguage() === 'ar' 
            ? `يمكنك دعوة ${maxInvites} لاعبين`
            : `You can invite ${maxInvites} players`
          }
        </p>
      </form>

      {/* Sent Invitations */}
      {loading ? (
        <div className="flex justify-center py-4">
          <LoadingIcon className="w-5 h-5" />
        </div>
      ) : invitations.length > 0 ? (
        <div className="space-y-2">
          <p className="text-xs text-slate-400 mb-2">
            {getLanguage() === 'ar' ? 'الدعوات المرسلة:' : 'Sent invitations:'}
          </p>
          {invitations.map((inv) => (
            <div
              key={inv.id}
              className="flex items-center justify-between p-3 rounded-lg bg-slate-900/50 border border-slate-700"
            >
              <div className="flex items-center gap-2">
                <UserIcon className="w-4 h-4" />
                <span className="text-sm">{inv.invitee?.username || 'Unknown'}</span>
                <span className={`text-xs px-2 py-0.5 rounded ${
                  inv.status === 'pending' ? 'bg-yellow-900/30 text-yellow-300' :
                  inv.status === 'accepted' ? 'bg-green-900/30 text-green-300' :
                  'bg-red-900/30 text-red-300'
                }`}>
                  {inv.status === 'pending' ? (getLanguage() === 'ar' ? 'في الانتظار' : 'Pending') :
                   inv.status === 'accepted' ? (getLanguage() === 'ar' ? 'مقبول' : 'Accepted') :
                   (getLanguage() === 'ar' ? 'مرفوض' : 'Rejected')}
                </span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-slate-400 text-center py-4">
          {getLanguage() === 'ar' ? 'لا توجد دعوات مرسلة' : 'No sent invitations'}
        </p>
      )}
    </div>
  )
}

