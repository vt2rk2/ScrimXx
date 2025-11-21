'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import axios from 'axios'
import { authService } from '@/lib/auth'
import { getLanguage, t } from '@/lib/i18n'
import AuthGuard from '@/components/AuthGuard'
import { CrownIcon, PlusIcon, TrashIcon, UserIcon, LoadingIcon, XIcon } from '@/components/icons'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api'

interface Admin {
  id: string
  email: string
  username: string
  role: string
  createdAt: string
}

export default function ManageAdmins() {
  const router = useRouter()
  const [admins, setAdmins] = useState<Admin[]>([])
  const [loading, setLoading] = useState(true)
  const [showAddForm, setShowAddForm] = useState(false)
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [processing, setProcessing] = useState(false)

  useEffect(() => {
    loadAdmins()
  }, [])

  const loadAdmins = async () => {
    try {
      const token = authService.getToken()
      if (!token) {
        router.push('/auth')
        return
      }

      const { data } = await axios.get(`${API_URL}/admin/admins`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      setAdmins(data.admins)
    } catch (err: any) {
      if (err?.response?.status === 403) {
        router.push('/dashboard')
      }
      console.error('Failed to load admins:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setProcessing(true)

    try {
      const token = authService.getToken()
      if (!token) {
        router.push('/auth')
        return
      }

      await axios.post(`${API_URL}/admin/admins`, { email }, {
        headers: { Authorization: `Bearer ${token}` }
      })

      setSuccess(getLanguage() === 'ar' ? 'تمت إضافة الأدمن بنجاح' : 'Admin added successfully')
      setEmail('')
      setShowAddForm(false)
      loadAdmins()
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to add admin')
    } finally {
      setProcessing(false)
    }
  }

  const handleRemoveAdmin = async (adminEmail: string, adminId: string) => {
    if (!confirm(getLanguage() === 'ar' ? 'هل أنت متأكد من حذف هذا الأدمن؟' : 'Are you sure you want to remove this admin?')) {
      return
    }

    setError('')
    setSuccess('')
    setProcessing(true)

    try {
      const token = authService.getToken()
      if (!token) {
        router.push('/auth')
        return
      }

      await axios.delete(`${API_URL}/admin/admins`, {
        data: { email: adminEmail },
        headers: { Authorization: `Bearer ${token}` }
      })

      setSuccess(getLanguage() === 'ar' ? 'تم حذف الأدمن بنجاح' : 'Admin removed successfully')
      loadAdmins()
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to remove admin')
    } finally {
      setProcessing(false)
    }
  }

  const isRTL = getLanguage() === 'ar'

  if (loading) {
    return (
      <AuthGuard requireAdmin={true}>
        <div className="min-h-screen flex items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <div className="sx-pulse-dot"></div>
            <div className="text-slate-400">Loading...</div>
          </div>
        </div>
      </AuthGuard>
    )
  }

  return (
    <AuthGuard requireAdmin={true}>
      <div className="min-h-screen p-4 md:p-8 overflow-y-auto">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className={`flex items-center justify-between mb-8 ${isRTL ? 'flex-row-reverse' : ''}`}>
            <div className={`flex-1 ${isRTL ? 'text-right' : 'text-left'}`}>
              <h1 className="text-4xl md:text-5xl font-bold neon-text mb-2 flex items-center gap-3">
                <CrownIcon className="w-10 h-10" />
                {getLanguage() === 'ar' ? 'إدارة الأدمنز' : 'Manage Admins'}
              </h1>
              <p className="text-slate-400 text-lg">
                {getLanguage() === 'ar' ? 'إضافة وحذف الأدمنز عن طريق الإيميل' : 'Add and remove admins by email'}
              </p>
            </div>
            <button
              onClick={() => {
                setShowAddForm(!showAddForm)
                setError('')
                setSuccess('')
                setEmail('')
              }}
              className="px-6 py-3 rounded-lg bg-gradient-to-r from-purple-600 to-cyan-500 text-black font-bold shadow-lg shadow-purple-500/30 hover:shadow-purple-500/50 hover:scale-[1.02] transition-all duration-300 flex items-center gap-2"
            >
              <PlusIcon className="w-5 h-5" />
              {getLanguage() === 'ar' ? 'إضافة أدمن' : 'Add Admin'}
            </button>
          </div>

          {/* Add Admin Form */}
          {showAddForm && (
            <div className="card-neon rounded-2xl p-6 mb-8 slide-in-right">
              <div className={`flex items-center justify-between mb-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <PlusIcon className="w-5 h-5" />
                  {getLanguage() === 'ar' ? 'إضافة أدمن جديد' : 'Add New Admin'}
                </h2>
                <button
                  onClick={() => {
                    setShowAddForm(false)
                    setEmail('')
                    setError('')
                  }}
                  className="p-2 rounded-lg hover:bg-slate-800 transition-colors"
                >
                  <XIcon className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleAddAdmin} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-300 mb-2">
                    {getLanguage() === 'ar' ? 'البريد الإلكتروني' : 'Email'} *
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full p-3 rounded-lg bg-slate-900/50 border border-slate-700 focus:border-purple-400 focus:ring-2 focus:ring-purple-400/20 transition-all"
                    placeholder="user@example.com"
                    required
                  />
                </div>
                {error && (
                  <div className="p-3 rounded-lg bg-red-900/30 border border-red-700 text-red-300 text-sm">
                    {error}
                  </div>
                )}
                {success && (
                  <div className="p-3 rounded-lg bg-green-900/30 border border-green-700 text-green-300 text-sm">
                    {success}
                  </div>
                )}
                <div className={`flex ${isRTL ? 'justify-start' : 'justify-end'} gap-2`}>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAddForm(false)
                      setEmail('')
                      setError('')
                    }}
                    className="px-4 py-2 rounded-lg bg-slate-800 border border-slate-700 hover:border-slate-600 transition-all"
                  >
                    {getLanguage() === 'ar' ? 'إلغاء' : 'Cancel'}
                  </button>
                  <button
                    type="submit"
                    disabled={processing}
                    className="px-6 py-2 rounded-lg bg-gradient-to-r from-purple-600 to-cyan-500 text-black font-bold disabled:opacity-50 flex items-center gap-2"
                  >
                    {processing ? (
                      <>
                        <LoadingIcon className="w-4 h-4" />
                        {getLanguage() === 'ar' ? 'جاري الإضافة...' : 'Adding...'}
                      </>
                    ) : (
                      <>
                        <PlusIcon className="w-4 h-4" />
                        {getLanguage() === 'ar' ? 'إضافة' : 'Add'}
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Messages */}
          {!showAddForm && error && (
            <div className="card-neon rounded-lg p-4 mb-6 bg-red-900/30 border-red-700 text-red-300">
              {error}
            </div>
          )}
          {!showAddForm && success && (
            <div className="card-neon rounded-lg p-4 mb-6 bg-green-900/30 border-green-700 text-green-300">
              {success}
            </div>
          )}

          {/* Admins List */}
          <div className="card-neon rounded-2xl p-6">
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
              <CrownIcon className="w-6 h-6" />
              {getLanguage() === 'ar' ? 'قائمة الأدمنز' : 'Admins List'}
            </h2>
            {admins.length === 0 ? (
              <div className="text-center py-8 text-slate-400">
                {getLanguage() === 'ar' ? 'لا يوجد أدمنز' : 'No admins found'}
              </div>
            ) : (
              <div className="space-y-3">
                {admins.map((admin) => (
                  <div
                    key={admin.id}
                    className="flex items-center justify-between p-4 rounded-lg bg-slate-900/50 border border-slate-700 hover:border-purple-500/50 transition-all"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-r from-purple-600 to-cyan-500 flex items-center justify-center">
                        <UserIcon className="w-5 h-5 text-black" />
                      </div>
                      <div>
                        <div className="font-semibold">{admin.username}</div>
                        <div className="text-sm text-slate-400">{admin.email}</div>
                      </div>
                    </div>
                    <button
                      onClick={() => handleRemoveAdmin(admin.email, admin.id)}
                      disabled={processing || admin.id === authService.getUser()?.id}
                      className="px-4 py-2 rounded-lg bg-red-900/30 border border-red-700 text-red-300 hover:bg-red-900/50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-all"
                      title={admin.id === authService.getUser()?.id ? (getLanguage() === 'ar' ? 'لا يمكنك حذف نفسك' : 'Cannot remove yourself') : ''}
                    >
                      <TrashIcon className="w-4 h-4" />
                      {getLanguage() === 'ar' ? 'حذف' : 'Remove'}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </AuthGuard>
  )
}

