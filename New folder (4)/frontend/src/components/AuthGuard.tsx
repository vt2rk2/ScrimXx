'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { authService } from '@/lib/auth'

interface AuthGuardProps {
  children: React.ReactNode
  requireAdmin?: boolean
}

export default function AuthGuard({ children, requireAdmin = false }: AuthGuardProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const checkAuth = async () => {
      if (!authService.isAuthenticated()) {
        router.push('/auth')
        return
      }

      if (requireAdmin && !authService.isAdmin()) {
        router.push('/dashboard')
        return
      }

      try {
        await authService.getMe()
      } catch (err) {
        authService.logout()
        router.push('/auth')
        return
      }

      setLoading(false)
    }

    checkAuth()
  }, [router, requireAdmin])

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

  return <>{children}</>
}

