'use client'

import React, { useState, useEffect } from 'react'
import axios from 'axios'
import { authService } from '@/lib/auth'
import { getLanguage } from '@/lib/i18n'
import AuthGuard from '@/components/AuthGuard'
import { UserIcon, CheckIcon, XIcon, TrophyIcon, LoadingIcon } from '@/components/icons'
import { useRouter } from 'next/navigation'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api'

export default function Notifications() {
  const router = useRouter()
  const [invitations, setInvitations] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadInvitations()
    // Refresh every 5 seconds
    const interval = setInterval(loadInvitations, 5000)
    return () => clearInterval(interval)
  }, [])

  const loadInvitations = async () => {
    try {
      const token = authService.getToken()
      if (!token) return

      const { data } = await axios.get(`${API_URL}/teams/invitations`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      setInvitations(data.invitations.filter((inv: any) => inv.status === 'pending'))
    } catch (err) {
      console.error('Failed to load invitations:', err)
    } finally {
      setLoading(false)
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
    } catch (err: any) {
      console.error('Failed to respond to invitation:', err)
    }
  }

  const isRTL = getLanguage() === 'ar'

  return (
    <AuthGuard>
      <div className="min-h-screen p-4 md:p-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-bold neon-text mb-8 flex items-center gap-3">
            <TrophyIcon className="w-10 h-10" />
            {getLanguage() === 'ar' ? 'الإشعارات' : 'Notifications'}
          </h1>

          {loading ? (
            <div className="flex justify-center py-20">
              <LoadingIcon className="w-8 h-8" />
            </div>
          ) : invitations.length === 0 ? (
            <div className="card-neon rounded-2xl p-12 text-center">
              <p className="text-slate-400 text-lg">
                {getLanguage() === 'ar' ? 'لا توجد إشعارات' : 'No notifications'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {invitations.map((inv) => (
                <div
                  key={inv.id}
                  className="card-neon rounded-xl p-6"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-r from-purple-600 to-cyan-500 flex items-center justify-center">
                        <UserIcon className="w-6 h-6 text-black" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg">
                          {getLanguage() === 'ar' ? 'دعوة للانضمام' : 'Team Invitation'}
                        </h3>
                        <p className="text-slate-400">
                          {inv.inviter?.username} {getLanguage() === 'ar' ? 'دعاك للانضمام إلى' : 'invited you to join'} {inv.team?.name}
                        </p>
                        {inv.team?.tournament && (
                          <p className="text-sm text-slate-500 mt-1">
                            {inv.team.tournament.title} - {inv.team.tournament.game}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleRespond(inv.id, 'accept')}
                        className="px-4 py-2 rounded-lg bg-green-900/30 border border-green-700 text-green-300 hover:bg-green-900/50 transition-all flex items-center gap-2"
                      >
                        <CheckIcon className="w-4 h-4" />
                        {getLanguage() === 'ar' ? 'قبول' : 'Accept'}
                      </button>
                      <button
                        onClick={() => handleRespond(inv.id, 'reject')}
                        className="px-4 py-2 rounded-lg bg-red-900/30 border border-red-700 text-red-300 hover:bg-red-900/50 transition-all flex items-center gap-2"
                      >
                        <XIcon className="w-4 h-4" />
                        {getLanguage() === 'ar' ? 'رفض' : 'Reject'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AuthGuard>
  )
}

