'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { authService } from '@/lib/auth'
import axios from 'axios'
import Image from 'next/image'
import AuthGuard from '@/components/AuthGuard'
import { t, getLanguage } from '@/lib/i18n'
import { CrownIcon, SettingsIcon, TrophyIcon, PlusIcon, EditIcon, TrashIcon, XIcon, UserIcon } from '@/components/icons'
import Link from 'next/link'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api'

interface Tournament {
  _id?: string
  title: string
  game: string
  gameCode?: string
  prize: number
  prizeCurrency?: string
  date: string
  endDate?: string
  description?: string
  imageUrl?: string
  allowAll: boolean
  minRank?: string
  season?: string
  maxPlayers?: number
  status?: 'upcoming' | 'live' | 'ended'
}

export default function AdminPanel() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [tournaments, setTournaments] = useState<Tournament[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingTournament, setEditingTournament] = useState<Tournament | null>(null)
  const [formData, setFormData] = useState<Tournament>({
    title: '',
    game: '',
    gameCode: '',
    prize: 0,
    prizeCurrency: 'SAR',
    date: '',
    description: '',
    allowAll: true,
    season: '',
    maxPlayers: undefined
  })
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string>('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    checkAuth()
    loadTournaments()
  }, [])

  const checkAuth = async () => {
    if (!authService.isAuthenticated()) {
      router.push('/auth')
      return
    }

    if (!authService.isAdmin()) {
      router.push('/dashboard')
      return
    }

    try {
      const userData = await authService.getMe()
      setUser(userData)
    } catch (err) {
      authService.logout()
      router.push('/auth')
    }
  }

  const loadTournaments = async () => {
    try {
      const { data } = await axios.get(`${API_URL}/tournaments`)
      setTournaments(data.tournaments)
    } catch (err) {
      console.error('Failed to load tournaments:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setImageFile(file)
      const reader = new FileReader()
      reader.onloadend = () => {
        setImagePreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)

    try {
      const formDataToSend = new FormData()
      Object.keys(formData).forEach(key => {
        const value = formData[key as keyof Tournament]
        if (value !== undefined && value !== null && value !== '') {
          formDataToSend.append(key, String(value))
        }
      })
      
      if (imageFile) {
        formDataToSend.append('image', imageFile)
      }

      if (editingTournament?._id) {
        await axios.put(`${API_URL}/tournaments/${editingTournament._id}`, formDataToSend, {
          headers: { 'Content-Type': 'multipart/form-data' }
        })
      } else {
        await axios.post(`${API_URL}/tournaments`, formDataToSend, {
          headers: { 'Content-Type': 'multipart/form-data' }
        })
      }

      await loadTournaments()
      resetForm()
      setShowForm(false)
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Failed to save tournament')
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (tournament: Tournament) => {
    setEditingTournament(tournament)
    setFormData({
      title: tournament.title,
      game: tournament.game,
      gameCode: tournament.gameCode || '',
      prize: tournament.prize,
      prizeCurrency: tournament.prizeCurrency || 'SAR',
      date: tournament.date,
      endDate: tournament.endDate || '',
      description: tournament.description || '',
      allowAll: tournament.allowAll,
      minRank: tournament.minRank || '',
      season: tournament.season || '',
      maxPlayers: tournament.maxPlayers
    })
    setImagePreview(tournament.imageUrl || '')
    setShowForm(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this tournament?')) return

    try {
      await axios.delete(`${API_URL}/tournaments/${id}`)
      await loadTournaments()
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Failed to delete tournament')
    }
  }

  const resetForm = () => {
    setFormData({
      title: '',
      game: '',
      gameCode: '',
      prize: 0,
      prizeCurrency: 'SAR',
      date: '',
      description: '',
      allowAll: true,
      season: '',
      maxPlayers: undefined
    })
    setImageFile(null)
    setImagePreview('')
    setEditingTournament(null)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="sx-pulse-dot"></div>
      </div>
    )
  }

  return (
    <AuthGuard requireAdmin>
      <div className="min-h-screen p-6 space-y-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8 fade-in-up">
          <div>
            <h1 className="text-4xl font-bold neon-text mb-2 flex items-center gap-3">
              <CrownIcon className="w-10 h-10 text-purple-400" />
              {t('admin.title')}
            </h1>
            <p className="text-slate-400 flex items-center gap-2">
              <SettingsIcon className="w-5 h-5" />
              {t('admin.manageTournaments')}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/admin/manage-admins"
              className="px-4 py-2 rounded-lg bg-slate-800 border border-slate-700 hover:border-purple-500/50 text-slate-300 hover:text-purple-300 transition-all flex items-center gap-2"
            >
              <UserIcon className="w-4 h-4" />
              {getLanguage() === 'ar' ? 'إدارة الأدمنز' : 'Manage Admins'}
            </Link>
            <button
              onClick={() => {
                resetForm()
                setShowForm(!showForm)
              }}
              className="px-6 py-3 rounded-lg bg-gradient-to-r from-purple-600 to-cyan-500 text-black font-semibold hover:shadow-lg hover:shadow-purple-500/25 transition-all hover:scale-105 flex items-center gap-2"
            >
            {showForm ? (
              <>
                <XIcon className="w-5 h-5" />
                {t('admin.cancel')}
              </>
            ) : (
              <>
                <PlusIcon className="w-5 h-5" />
                {t('admin.newTournament')}
              </>
            )}
            </button>
          </div>
        </div>

        {/* Form */}
        {showForm && (
          <div className="card-neon rounded-2xl p-8 mb-8 slide-in-right">
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
              {editingTournament ? (
                <>
                  <EditIcon className="w-6 h-6" />
                  {t('admin.editTournament')}
                </>
              ) : (
                <>
                  <PlusIcon className="w-6 h-6" />
                  {t('admin.createTournament')}
                </>
              )}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm text-slate-300 mb-2">Title *</label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full p-3 rounded-lg bg-slate-900/50 border border-slate-700 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-300 mb-2">Game *</label>
                  <input
                    type="text"
                    value={formData.game}
                    onChange={(e) => setFormData({ ...formData, game: e.target.value })}
                    className="w-full p-3 rounded-lg bg-slate-900/50 border border-slate-700 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-300 mb-2">Game Code</label>
                  <input
                    type="text"
                    value={formData.gameCode}
                    onChange={(e) => setFormData({ ...formData, gameCode: e.target.value })}
                    className="w-full p-3 rounded-lg bg-slate-900/50 border border-slate-700 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-300 mb-2">Season</label>
                  <input
                    type="text"
                    value={formData.season}
                    onChange={(e) => setFormData({ ...formData, season: e.target.value })}
                    className="w-full p-3 rounded-lg bg-slate-900/50 border border-slate-700 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-300 mb-2">Prize *</label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      value={formData.prize}
                      onChange={(e) => setFormData({ ...formData, prize: Number(e.target.value) })}
                      className="flex-1 p-3 rounded-lg bg-slate-900/50 border border-slate-700 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
                      required
                    />
                    <select
                      value={formData.prizeCurrency}
                      onChange={(e) => setFormData({ ...formData, prizeCurrency: e.target.value })}
                      className="p-3 rounded-lg bg-slate-900/50 border border-slate-700 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
                    >
                      <option>SAR</option>
                      <option>USD</option>
                      <option>EUR</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-sm text-slate-300 mb-2">Date *</label>
                  <input
                    type="text"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full p-3 rounded-lg bg-slate-900/50 border border-slate-700 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
                    placeholder="30 NOV"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-300 mb-2">End Date</label>
                  <input
                    type="datetime-local"
                    value={formData.endDate}
                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                    className="w-full p-3 rounded-lg bg-slate-900/50 border border-slate-700 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-300 mb-2">Max Players</label>
                  <input
                    type="number"
                    value={formData.maxPlayers || ''}
                    onChange={(e) => setFormData({ ...formData, maxPlayers: e.target.value ? Number(e.target.value) : undefined })}
                    className="w-full p-3 rounded-lg bg-slate-900/50 border border-slate-700 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm text-slate-300 mb-2">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={4}
                  className="w-full p-3 rounded-lg bg-slate-900/50 border border-slate-700 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
                />
              </div>

              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.allowAll}
                    onChange={(e) => setFormData({ ...formData, allowAll: e.target.checked })}
                    className="w-4 h-4 rounded bg-slate-900 border-slate-700 text-cyan-400 focus:ring-cyan-400"
                  />
                  <span className="text-sm text-slate-300">Allow All Ranks</span>
                </label>
                {!formData.allowAll && (
                  <div className="flex-1">
                    <input
                      type="text"
                      value={formData.minRank || ''}
                      onChange={(e) => setFormData({ ...formData, minRank: e.target.value })}
                      placeholder="Min Rank (e.g., CRIMSON)"
                      className="w-full p-3 rounded-lg bg-slate-900/50 border border-slate-700 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm text-slate-300 mb-2">Tournament Image</label>
                <div className="flex gap-4">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="flex-1 p-3 rounded-lg bg-slate-900/50 border border-slate-700 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
                  />
                  {imagePreview && (
                    <div className="relative w-32 h-32 rounded-lg overflow-hidden border border-slate-700">
                      <Image
                        src={imagePreview}
                        alt="Preview"
                        fill
                        className="object-cover"
                      />
                    </div>
                  )}
                </div>
              </div>

              <div className="flex gap-4">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 py-3 rounded-lg bg-gradient-to-r from-cyan-400 to-violet-500 text-black font-semibold hover:shadow-lg hover:shadow-cyan-500/25 transition-all disabled:opacity-50"
                >
                  {saving ? 'Saving...' : editingTournament ? 'Update Tournament' : 'Create Tournament'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    resetForm()
                    setShowForm(false)
                  }}
                  className="px-6 py-3 rounded-lg bg-slate-800 hover:bg-slate-700 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Tournaments List */}
        <div className="card-neon rounded-2xl p-6">
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
            <TrophyIcon className="w-6 h-6" />
            {t('admin.allTournaments')}
          </h2>
          <div className="space-y-4">
            {tournaments.map((tournament, index) => (
              <div
                key={tournament._id || index}
                className="p-4 rounded-lg bg-slate-900/50 border border-slate-800 hover:border-cyan-400/30 transition-all fade-in-up"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4 flex-1">
                    {tournament.imageUrl && (
                      <div className="relative w-20 h-20 rounded-lg overflow-hidden border border-slate-700">
                        <Image
                          src={tournament.imageUrl.startsWith('http') ? tournament.imageUrl : `http://localhost:4000${tournament.imageUrl}`}
                          alt={tournament.title}
                          fill
                          className="object-cover"
                          unoptimized={tournament.imageUrl.startsWith('/uploads')}
                        />
                      </div>
                    )}
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold mb-1">{tournament.title}</h3>
                      <div className="flex flex-wrap gap-4 text-sm text-slate-400">
                        <span>{tournament.game}</span>
                        <span>{tournament.prize} {tournament.prizeCurrency}</span>
                        <span>{tournament.date}</span>
                        {tournament.players && <span>{tournament.players.length} players</span>}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEdit(tournament)}
                      className="px-4 py-2 rounded-lg bg-cyan-900/30 border border-cyan-700 text-cyan-300 hover:bg-cyan-900/50 transition-colors flex items-center gap-2"
                    >
                      <EditIcon className="w-4 h-4" />
                      {t('admin.edit')}
                    </button>
                    <button
                      onClick={() => tournament._id && handleDelete(tournament._id)}
                      className="px-4 py-2 rounded-lg bg-red-900/30 border border-red-700 text-red-300 hover:bg-red-900/50 transition-colors flex items-center gap-2"
                    >
                      <TrashIcon className="w-4 h-4" />
                      {t('admin.delete')}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
    </AuthGuard>
  )
}

