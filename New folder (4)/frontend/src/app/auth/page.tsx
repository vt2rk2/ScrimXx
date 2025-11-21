'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { authService } from '@/lib/auth'
import Image from 'next/image'
import logoSx from '@/logo-sx.svg'
import { getLanguage, t } from '@/lib/i18n'
import { EmailIcon, XIcon, LockIcon, SparkleIcon, UserIcon, LoadingIcon, PhoneIcon } from '@/components/icons'

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [username, setUsername] = useState('')
  const [phone, setPhone] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()

  useEffect(() => {
    // Check if already logged in
    if (authService.isAuthenticated()) {
      router.push('/dashboard')
    }
  }, [router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    setError('')
    
    // Validation
    if (!email || !password) {
      setError(getLanguage() === 'ar' ? 'الرجاء إدخال البريد الإلكتروني وكلمة المرور' : 'Please enter email and password')
      return
    }
    
    if (!isLogin && !username) {
      setError(getLanguage() === 'ar' ? 'الرجاء إدخال اسم المستخدم' : 'Please enter username')
      return
    }
    
    setLoading(true)
    try {
      if (isLogin) {
        await authService.login(email, password)
      } else {
        await authService.register(email, password, username, phone || undefined)
      }
      router.push('/dashboard')
    } catch (err: any) {
      let errorMessage = ''
      if (err?.code === 'ERR_NETWORK' || err?.message === 'Network Error') {
        errorMessage = getLanguage() === 'ar' 
          ? 'خطأ في الاتصال. تأكد من أن الخادم يعمل على المنفذ 4000' 
          : 'Network Error. Make sure the backend server is running on port 4000'
      } else {
        errorMessage = err?.response?.data?.message || err?.message || (getLanguage() === 'ar' ? 'حدث خطأ' : 'Something went wrong')
      }
      setError(errorMessage)
      console.error('Auth error:', err)
    } finally {
      setLoading(false)
    }
  }

  const discordLogin = () => {
    window.location.href = '/api/auth/discord'
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-20 w-72 h-72 bg-purple-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 right-20 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
      </div>
      
      <div className="max-w-md w-full card-neon rounded-2xl p-8 space-y-6 fade-in-up relative z-10">
        <div className="text-center">
          <Image
            src={logoSx}
            alt="ScrimX"
            width={60}
            height={60}
            className="mx-auto mb-4 float-animation"
          />
          <h2 className="text-2xl font-bold neon-text mb-2 flex items-center justify-center gap-2">
            {isLogin ? (
              <>
                <UserIcon className="w-6 h-6" />
                {t('auth.welcomeBack')}
              </>
            ) : (
              <>
                <SparkleIcon className="w-6 h-6" />
                {t('auth.createAccount')}
              </>
            )}
          </h2>
          <p className="text-slate-400 text-sm flex items-center justify-center gap-2">
            {isLogin ? (
              <>
                <LockIcon className="w-4 h-4" />
                Sign in to continue
              </>
            ) : (
              <>
                <SparkleIcon className="w-4 h-4" />
                {t('auth.joinScrimX')}
              </>
            )}
          </p>
        </div>

        <div className="flex gap-2 mb-4 text-sm">
          <button
            onClick={() => {
              setIsLogin(true)
              setError('')
            }}
            className={`flex-1 py-2 rounded-lg transition-all flex items-center justify-center gap-2 ${
              isLogin
                ? 'bg-gradient-to-r from-purple-600 to-cyan-500 text-black font-semibold'
                : 'bg-slate-800 hover:bg-slate-700'
            }`}
          >
            <LockIcon className="w-4 h-4" />
            {t('auth.signIn')}
          </button>
          <button
            onClick={() => {
              setIsLogin(false)
              setError('')
            }}
            className={`flex-1 py-2 rounded-lg transition-all flex items-center justify-center gap-2 ${
              !isLogin
                ? 'bg-gradient-to-r from-purple-600 to-cyan-500 text-black font-semibold'
                : 'bg-slate-800 hover:bg-slate-700'
            }`}
          >
            <SparkleIcon className="w-4 h-4" />
            {t('auth.createAccount')}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div>
              <label className="block text-sm text-slate-300 mb-2 flex items-center gap-2">
                <UserIcon className="w-4 h-4" />
                {t('auth.username')}
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full p-3 rounded-lg bg-slate-900/50 border border-slate-700 focus:border-purple-400 focus:ring-2 focus:ring-purple-400/20 transition-all"
                placeholder={getLanguage() === 'ar' ? 'اختر اسم مستخدم' : 'Choose a username'}
                required
              />
            </div>
          )}
          
          <div>
            <label className="block text-sm text-slate-300 mb-2 flex items-center gap-2">
              <EmailIcon className="w-4 h-4" />
              {t('auth.email')}
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full p-3 rounded-lg bg-slate-900/50 border border-slate-700 focus:border-purple-400 focus:ring-2 focus:ring-purple-400/20 transition-all"
              placeholder="your@email.com"
              required
            />
          </div>

          {!isLogin && (
            <div>
              <label className="block text-sm text-slate-300 mb-2 flex items-center gap-2">
                <PhoneIcon className="w-4 h-4" />
                {getLanguage() === 'ar' ? 'رقم الجوال' : 'Phone Number'}
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                className="w-full p-3 rounded-lg bg-slate-900/50 border border-slate-700 focus:border-purple-400 focus:ring-2 focus:ring-purple-400/20 transition-all"
                placeholder={getLanguage() === 'ar' ? '05xxxxxxxx' : '05xxxxxxxx'}
              />
            </div>
          )}
          
          <div>
            <label className="block text-sm text-slate-300 mb-2 flex items-center gap-2">
              <LockIcon className="w-4 h-4" />
              {t('auth.password')}
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-3 rounded-lg bg-slate-900/50 border border-slate-700 focus:border-purple-400 focus:ring-2 focus:ring-purple-400/20 transition-all"
              placeholder="••••••••"
              required
            />
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-red-900/30 border border-red-700 text-red-300 text-sm flex items-center gap-2">
              <XIcon className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-lg bg-gradient-to-r from-purple-600 to-cyan-500 text-black font-bold shadow-lg shadow-purple-500/30 hover:shadow-purple-500/50 hover:scale-[1.02] transition-all duration-300 disabled:opacity-50 relative overflow-hidden group"
          >
            <span className="relative z-10 flex items-center justify-center gap-2">
              {loading ? (
                <>
                  <LoadingIcon className="w-4 h-4" />
                  Please wait...
                </>
              ) : isLogin ? (
                <>
                  <LockIcon className="w-4 h-4" />
                  {t('auth.signIn')}
                </>
              ) : (
                <>
                  <SparkleIcon className="w-4 h-4" />
                  {t('auth.createAccount')}
                </>
              )}
            </span>
            <span className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-purple-600 opacity-0 group-hover:opacity-100 transition-opacity"></span>
          </button>
        </form>

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-700"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-2 bg-[#0a0a0a] text-slate-400">{getLanguage() === 'ar' ? 'أو' : 'Or'}</span>
          </div>
        </div>

        <button
          onClick={discordLogin}
          className="w-full py-3 rounded-lg bg-[#5562ea] hover:bg-[#4752c4] text-white font-medium transition-all flex items-center justify-center gap-2 hover:scale-[1.02] hover:shadow-lg hover:shadow-[#5562ea]/30"
        >
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
            <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C2.601 6.459 2.053 8.57 1.967 10.7a19.152 19.152 0 0 0 5.487 2.75.074.074 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.007-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.183 19.183 0 0 0 5.489-2.75c-.154-2.216-.766-4.31-1.742-6.302a.066.066 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"/>
          </svg>
          {getLanguage() === 'ar' ? 'المتابعة مع Discord' : 'Continue with Discord'}
        </button>
      </div>
    </div>
  )
}
