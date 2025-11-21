'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import logoSx from '@/logo-sx.svg'
import Image from 'next/image'
import { authService } from '@/lib/auth'
import { getLanguage, t } from '@/lib/i18n'
import LanguageSwitcher from './LanguageSwitcher'
import { DashboardIcon, TrophyIcon, SwordIcon, MessageIcon, CrownIcon, UserIcon, LogoutIcon, LockIcon, SparkleIcon } from './icons'

const navLinkBase =
  'text-sm font-medium px-3 py-2 rounded-lg transition-all duration-300 relative overflow-hidden group'
const inactive = 'text-slate-300 hover:text-white'
const active = 'text-cyan-300'

export default function Navbar() {
  const pathname = usePathname()
  const [isAuth, setIsAuth] = useState(false)
  const [isAdmin, setIsAdmin] = useState(false)
  const [user, setUser] = useState<any>(null)
  const [scrolled, setScrolled] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [notificationCount, setNotificationCount] = useState(0)

  useEffect(() => {
    setMounted(true)
    setIsAuth(authService.isAuthenticated())
    setIsAdmin(authService.isAdmin())
    setUser(authService.getUser())

    const handleScroll = () => {
      setScrolled(window.scrollY > 20)
    }
    window.addEventListener('scroll', handleScroll)
    
    // Load notification count
    if (authService.isAuthenticated()) {
      loadNotificationCount()
      const interval = setInterval(loadNotificationCount, 10000)
      return () => {
        window.removeEventListener('scroll', handleScroll)
        clearInterval(interval)
      }
    }
    
    return () => window.removeEventListener('scroll', handleScroll)
  }, [pathname])

  const loadNotificationCount = async () => {
    try {
      const axios = (await import('axios')).default
      const token = authService.getToken()
      if (!token) return

      const { data } = await axios.get(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api'}/teams/invitations`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      
      const pendingCount = data.invitations.filter((inv: any) => inv.status === 'pending').length
      setNotificationCount(pendingCount)
    } catch (err) {
      // Silently fail
    }
  }

  const handleLogout = () => {
    authService.logout()
    setIsAuth(false)
    setIsAdmin(false)
    setUser(null)
  }

  return (
    <nav className={`sticky top-0 z-50 border-b transition-all duration-500 ${
      scrolled 
        ? 'border-purple-500/30 bg-black/95 backdrop-blur-xl shadow-[0_0_30px_rgba(139,92,246,0.2)]' 
        : 'border-purple-500/20 bg-black/80 backdrop-blur-md'
    }`}>
      <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
        {/* left: SX logo */}
        <Link href="/" className="flex items-center gap-3 group">
          <div className="relative">
            <Image
            src={logoSx}
            alt="ScrimX Logo"
              width={40}
              height={40}
              className="rounded-xl group-hover:scale-110 transition-transform duration-300 glow-purple"
              priority
          />
            <div className="absolute inset-0 rounded-xl bg-purple-500/20 blur-xl group-hover:bg-purple-500/40 transition-all duration-300 -z-10"></div>
          </div>
          <div className="flex flex-col leading-tight">
            <span className="text-xl font-bold tracking-tight neon-text">
              Scrim<span className="text-cyan-300">X</span>
            </span>
            <span className="text-[10px] uppercase text-slate-400 tracking-[0.2em]">
              SCRIMX ARENA
            </span>
          </div>
        </Link>

        {/* center nav */}
        <div className="hidden md:flex items-center gap-1">
          <Link
            href="/dashboard"
            className={`${navLinkBase} ${pathname === '/dashboard' ? active : inactive}`}
          >
            <span className="relative z-10 flex items-center gap-2">
              <DashboardIcon className="w-4 h-4" />
              {t('nav.dashboard')}
            </span>
            {pathname === '/dashboard' && (
              <span className="absolute inset-0 bg-gradient-to-r from-purple-500/20 to-cyan-500/20 rounded-lg border border-purple-500/30"></span>
            )}
            <span className="absolute inset-0 bg-gradient-to-r from-purple-500/10 to-cyan-500/10 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"></span>
          </Link>
          <Link
            href="/leaderboard"
            className={`${navLinkBase} ${pathname === '/leaderboard' ? active : inactive}`}
          >
            <span className="relative z-10 flex items-center gap-2">
              <TrophyIcon className="w-4 h-4" />
              {t('nav.leaderboards')}
            </span>
            {pathname === '/leaderboard' && (
              <span className="absolute inset-0 bg-gradient-to-r from-purple-500/20 to-cyan-500/20 rounded-lg border border-purple-500/30"></span>
            )}
            <span className="absolute inset-0 bg-gradient-to-r from-purple-500/10 to-cyan-500/10 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"></span>
          </Link>
          <Link
            href="/challenge"
            className={`${navLinkBase} ${pathname === '/challenge' ? active : inactive}`}
          >
            <span className="relative z-10 flex items-center gap-2">
              <SwordIcon className="w-4 h-4" />
              {t('nav.scrims')}
            </span>
            {pathname === '/challenge' && (
              <span className="absolute inset-0 bg-gradient-to-r from-purple-500/20 to-cyan-500/20 rounded-lg border border-purple-500/30"></span>
            )}
            <span className="absolute inset-0 bg-gradient-to-r from-purple-500/10 to-cyan-500/10 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"></span>
          </Link>
          {mounted && isAuth && (
            <Link
              href="/notifications"
              className={`${navLinkBase} ${pathname === '/notifications' ? active : inactive} relative`}
            >
              <span className="relative z-10 flex items-center gap-2">
                <MessageIcon className="w-4 h-4" />
                {getLanguage() === 'ar' ? 'الإشعارات' : 'Notifications'}
                {notificationCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-500 text-white text-xs flex items-center justify-center font-bold">
                    {notificationCount > 9 ? '9+' : notificationCount}
                  </span>
                )}
              </span>
              {pathname === '/notifications' && (
                <span className="absolute inset-0 bg-gradient-to-r from-purple-500/20 to-cyan-500/20 rounded-lg border border-purple-500/30"></span>
              )}
              <span className="absolute inset-0 bg-gradient-to-r from-purple-500/10 to-cyan-500/10 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"></span>
            </Link>
          )}
          <Link
            href="/chat"
            className={`${navLinkBase} ${pathname === '/chat' ? active : inactive}`}
          >
            <span className="relative z-10 flex items-center gap-2">
              <MessageIcon className="w-4 h-4" />
              {t('nav.dm')}
            </span>
            {pathname === '/chat' && (
              <span className="absolute inset-0 bg-gradient-to-r from-purple-500/20 to-cyan-500/20 rounded-lg border border-purple-500/30"></span>
            )}
            <span className="absolute inset-0 bg-gradient-to-r from-purple-500/10 to-cyan-500/10 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"></span>
          </Link>
        </div>

        {/* right: login + signup or user menu */}
        <div className="flex items-center gap-2 text-xs">
          {mounted && <LanguageSwitcher />}
          {mounted && isAuth ? (
            <>
              {isAdmin && (
                <Link
                  href="/admin"
                  className="px-4 py-2 rounded-lg bg-gradient-to-r from-purple-600/20 to-cyan-600/20 border border-purple-500/30 text-purple-300 hover:text-purple-200 hover:border-purple-400/50 hover:bg-purple-600/30 transition-all duration-300 relative overflow-hidden group flex items-center gap-2"
                >
                  <CrownIcon className="w-4 h-4" />
                  <span className="relative z-10 font-semibold">{t('nav.admin')}</span>
                  <span className="absolute inset-0 bg-gradient-to-r from-purple-500/20 to-cyan-500/20 opacity-0 group-hover:opacity-100 transition-opacity"></span>
                </Link>
              )}
              <Link
                href="/dashboard"
                className="px-4 py-2 rounded-lg bg-black/50 border border-slate-700/50 text-slate-200 hover:text-white hover:border-purple-500/30 hover:bg-purple-900/20 transition-all duration-300 flex items-center gap-2"
              >
                <UserIcon className="w-4 h-4" />
                {user?.username || t('nav.dashboard')}
              </Link>
              <button
                onClick={handleLogout}
                className="px-4 py-2 rounded-lg bg-black/50 border border-slate-700/50 text-slate-200 hover:text-red-300 hover:border-red-500/30 hover:bg-red-900/20 transition-all duration-300 flex items-center gap-2"
              >
                <LogoutIcon className="w-4 h-4" />
                {t('nav.logout')}
              </button>
            </>
          ) : mounted ? (
            <>
              <Link
                href="/auth"
                className="px-4 py-2 rounded-lg bg-black/50 border border-slate-700/50 text-slate-200 hover:text-white hover:border-purple-500/30 hover:bg-purple-900/20 transition-all duration-300 flex items-center gap-2"
              >
                <LockIcon className="w-4 h-4" />
                {t('nav.login')}
              </Link>
              <Link
                href="/auth"
                className="px-4 py-2.5 rounded-lg bg-gradient-to-r from-purple-600 to-cyan-500 text-black font-bold shadow-lg shadow-purple-500/30 hover:shadow-purple-500/50 hover:scale-105 transition-all duration-300 relative overflow-hidden group flex items-center gap-2"
              >
                <SparkleIcon className="w-4 h-4" />
                <span className="relative z-10">{t('nav.signup')}</span>
                <span className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-purple-600 opacity-0 group-hover:opacity-100 transition-opacity"></span>
              </Link>
            </>
          ) : (
            <>
              <div className="px-4 py-2 rounded-lg bg-black/50 border border-slate-700/50 text-slate-200">
                {t('nav.login')}
              </div>
              <div className="px-4 py-2.5 rounded-lg bg-gradient-to-r from-purple-600 to-cyan-500 text-black font-bold">
                {t('nav.signup')}
              </div>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}
