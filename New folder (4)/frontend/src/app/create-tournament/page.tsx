'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import axios from 'axios'
import { authService } from '@/lib/auth'
import { getLanguage, t } from '@/lib/i18n'
import { TrophyIcon, LoadingIcon } from '@/components/icons'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api'

export default function CreateTournament() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [formData, setFormData] = useState({
    title: '',
    game: '',
    gameCode: '',
    mode: '1v1',
    description: '',
    prize: '',
    prizeSecond: '',
    prizeThird: '',
    totalPrize: '',
    date: '',
    endDate: '',
    image: null as File | null
  })

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFormData(prev => ({ ...prev, image: e.target.files![0] }))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      if (!authService.isAuthenticated()) {
        router.push('/auth')
        return
      }

      const token = authService.getToken()
      if (!token) {
        router.push('/auth')
        return
      }

      // Calculate total prize if not provided
      const totalPrize = formData.totalPrize || 
        (parseFloat(formData.prize || '0') + 
         parseFloat(formData.prizeSecond || '0') + 
         parseFloat(formData.prizeThird || '0')).toString()

      const formDataToSend = new FormData()
      formDataToSend.append('title', formData.title)
      formDataToSend.append('game', formData.game)
      formDataToSend.append('gameCode', formData.gameCode || formData.mode)
      formDataToSend.append('prize', totalPrize)
      formDataToSend.append('prizeCurrency', 'SAR')
      formDataToSend.append('date', formData.date)
      formDataToSend.append('endDate', formData.endDate)
      formDataToSend.append('description', formData.description)
      formDataToSend.append('allowAll', 'true')
      formDataToSend.append('season', formData.mode)

      if (formData.image) {
        formDataToSend.append('image', formData.image)
      }

      const { data } = await axios.post(`${API_URL}/tournaments`, formDataToSend, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      })

      // Redirect to dashboard and refresh
      router.push('/dashboard')
      setTimeout(() => {
        window.location.reload()
      }, 500)
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to create tournament')
      console.error('Create tournament error:', err)
    } finally {
      setLoading(false)
    }
  }

  const [isAdmin, setIsAdmin] = useState(false)
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    const checkAdmin = async () => {
      if (!authService.isAuthenticated()) {
        router.push('/auth')
        return
      }
      
      if (!authService.isAdmin()) {
        router.push('/dashboard')
        return
      }
      
      setIsAdmin(true)
      setChecking(false)
    }
    
    checkAdmin()
  }, [router])

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="sx-pulse-dot"></div>
          <div className="text-slate-400">Loading...</div>
        </div>
      </div>
    )
  }

  if (!isAdmin) {
    return null
  }

  const isRTL = getLanguage() === 'ar'

  return (
    <div className="min-h-screen p-4 md:p-8 pb-20">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className={`flex items-center justify-between mb-8 ${isRTL ? 'flex-row-reverse' : ''}`}>
          <div className={`flex-1 ${isRTL ? 'text-right' : 'text-left'}`}>
            <h1 className="text-4xl md:text-5xl font-bold neon-text mb-2">
              {getLanguage() === 'ar' ? 'إنشاء بطولة' : 'Create Tournament'}
            </h1>
            <p className="text-slate-400 text-lg">
              {getLanguage() === 'ar' ? 'أنشئ بطولتك الخاصة وادع اللاعبين للمشاركة' : 'Create your tournament and invite players to join'}
            </p>
          </div>
          <div className={`ml-6 ${isRTL ? 'mr-6 ml-0' : ''}`}>
            <div className="w-24 h-24 md:w-32 md:h-32">
              <TrophyIcon className="w-full h-full text-purple-500 float-animation" />
            </div>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="card-neon rounded-2xl p-6 md:p-8 space-y-6">
          {/* Game Name */}
          <div>
            <label className="block text-sm font-semibold text-slate-300 mb-2">
              {getLanguage() === 'ar' ? 'اسم اللعبة' : 'Game Name'} *
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              className="w-full p-3 rounded-lg bg-slate-900/50 border border-slate-700 focus:border-purple-400 focus:ring-2 focus:ring-purple-400/20 transition-all"
              placeholder={getLanguage() === 'ar' ? 'مثال: Valorant, League of Legends' : 'e.g., Valorant, League of Legends'}
              required
            />
          </div>

          {/* Game Code / Mode */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-2">
                {getLanguage() === 'ar' ? 'اسم اللعبة (كود)' : 'Game Code'}
              </label>
              <input
                type="text"
                name="game"
                value={formData.game}
                onChange={handleInputChange}
                className="w-full p-3 rounded-lg bg-slate-900/50 border border-slate-700 focus:border-purple-400 focus:ring-2 focus:ring-purple-400/20 transition-all"
                placeholder={getLanguage() === 'ar' ? 'اسم اللعبة' : 'Game name'}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-2">
                {getLanguage() === 'ar' ? 'المود' : 'Mode'} *
              </label>
              <select
                name="mode"
                value={formData.mode}
                onChange={handleInputChange}
                className="w-full p-3 rounded-lg bg-slate-900/50 border border-slate-700 focus:border-purple-400 focus:ring-2 focus:ring-purple-400/20 transition-all"
                required
              >
                <option value="1v1">1v1</option>
                <option value="2v2">2v2</option>
                <option value="3v3">3v3</option>
                <option value="4v4">4v4</option>
                <option value="5v5">5v5</option>
              </select>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-semibold text-slate-300 mb-2">
              {getLanguage() === 'ar' ? 'الوصف' : 'Description'}
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              rows={4}
              className="w-full p-3 rounded-lg bg-slate-900/50 border border-slate-700 focus:border-purple-400 focus:ring-2 focus:ring-purple-400/20 transition-all resize-none"
              placeholder={getLanguage() === 'ar' ? 'وصف البطولة...' : 'Tournament description...'}
            />
          </div>

          {/* Image Upload */}
          <div>
            <label className="block text-sm font-semibold text-slate-300 mb-2">
              {getLanguage() === 'ar' ? 'صورة البطولة' : 'Tournament Image'}
            </label>
            <div className="flex items-center gap-4">
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
                id="image-upload"
              />
              <label
                htmlFor="image-upload"
                className="px-4 py-2 rounded-lg bg-slate-800 border border-slate-700 hover:border-purple-400 cursor-pointer transition-all"
              >
                {getLanguage() === 'ar' ? 'اختر صورة' : 'Choose Image'}
              </label>
              {formData.image && (
                <span className="text-sm text-slate-400">
                  {formData.image.name}
                </span>
              )}
            </div>
          </div>

          {/* Prize Pool */}
          <div className="border-t border-slate-700 pt-6">
            <h3 className="text-xl font-bold text-slate-200 mb-4">
              {getLanguage() === 'ar' ? 'الجوائز' : 'Prize Pool'}
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div>
                <label className="block text-sm font-semibold text-slate-300 mb-2">
                  {getLanguage() === 'ar' ? 'المركز الأول' : '1st Place'} (SAR)
                </label>
                <input
                  type="number"
                  name="prize"
                  value={formData.prize}
                  onChange={handleInputChange}
                  min="0"
                  step="0.01"
                  className="w-full p-3 rounded-lg bg-slate-900/50 border border-slate-700 focus:border-purple-400 focus:ring-2 focus:ring-purple-400/20 transition-all"
                  placeholder="0.00"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-300 mb-2">
                  {getLanguage() === 'ar' ? 'المركز الثاني' : '2nd Place'} (SAR)
                </label>
                <input
                  type="number"
                  name="prizeSecond"
                  value={formData.prizeSecond}
                  onChange={handleInputChange}
                  min="0"
                  step="0.01"
                  className="w-full p-3 rounded-lg bg-slate-900/50 border border-slate-700 focus:border-purple-400 focus:ring-2 focus:ring-purple-400/20 transition-all"
                  placeholder="0.00"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-300 mb-2">
                  {getLanguage() === 'ar' ? 'المركز الثالث' : '3rd Place'} (SAR)
                </label>
                <input
                  type="number"
                  name="prizeThird"
                  value={formData.prizeThird}
                  onChange={handleInputChange}
                  min="0"
                  step="0.01"
                  className="w-full p-3 rounded-lg bg-slate-900/50 border border-slate-700 focus:border-purple-400 focus:ring-2 focus:ring-purple-400/20 transition-all"
                  placeholder="0.00"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-2">
                {getLanguage() === 'ar' ? 'المبلغ الكامل للبطولة' : 'Total Prize Pool'} (SAR) *
              </label>
              <input
                type="number"
                name="totalPrize"
                value={formData.totalPrize}
                onChange={handleInputChange}
                min="0"
                step="0.01"
                className="w-full p-3 rounded-lg bg-slate-900/50 border border-slate-700 focus:border-purple-400 focus:ring-2 focus:ring-purple-400/20 transition-all"
                placeholder="0.00"
                required
              />
            </div>
          </div>

          {/* Dates */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-2">
                {getLanguage() === 'ar' ? 'تاريخ البداية' : 'Start Date'} *
              </label>
              <input
                type="datetime-local"
                name="date"
                value={formData.date}
                onChange={handleInputChange}
                className="w-full p-3 rounded-lg bg-slate-900/50 border border-slate-700 focus:border-purple-400 focus:ring-2 focus:ring-purple-400/20 transition-all"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-2">
                {getLanguage() === 'ar' ? 'تاريخ النهاية' : 'End Date'} *
              </label>
              <input
                type="datetime-local"
                name="endDate"
                value={formData.endDate}
                onChange={handleInputChange}
                className="w-full p-3 rounded-lg bg-slate-900/50 border border-slate-700 focus:border-purple-400 focus:ring-2 focus:ring-purple-400/20 transition-all"
                required
              />
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="p-4 rounded-lg bg-red-900/30 border border-red-700 text-red-300">
              {error}
            </div>
          )}

          {/* Submit Button */}
          <div className={`flex ${isRTL ? 'justify-start' : 'justify-end'} pt-4`}>
            <button
              type="submit"
              disabled={loading}
              className="px-8 py-3 rounded-lg bg-gradient-to-r from-purple-600 to-cyan-500 text-black font-bold shadow-lg shadow-purple-500/30 hover:shadow-purple-500/50 hover:scale-[1.02] transition-all duration-300 disabled:opacity-50 flex items-center gap-2"
            >
              {loading ? (
                <>
                  <LoadingIcon className="w-5 h-5" />
                  {getLanguage() === 'ar' ? 'جاري الإنشاء...' : 'Creating...'}
                </>
              ) : (
                <>
                  <TrophyIcon className="w-5 h-5" />
                  {getLanguage() === 'ar' ? 'إنشاء البطولة' : 'Create Tournament'}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

