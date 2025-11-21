'use client'

import React, { useState, useEffect } from 'react'
import axios from 'axios'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api'
const BASE_URL = API_URL.replace('/api', '')

export default function BackendStatus() {
  const [isOnline, setIsOnline] = useState<boolean | null>(null)

  useEffect(() => {
    const checkBackend = async () => {
      try {
        // Check backend health endpoint directly
        const response = await axios.get(`${BASE_URL}/api/health`, { 
          timeout: 2000,
          validateStatus: () => true // Accept any status to check if server is reachable
        })
        setIsOnline(response.status === 200)
      } catch (err: any) {
        // If it's a network error, backend is offline
        if (err.code === 'ECONNREFUSED' || err.code === 'ERR_NETWORK' || err.message?.includes('Network Error')) {
          setIsOnline(false)
        } else {
          // Other errors might mean backend is running but returned an error
          setIsOnline(false)
        }
      }
    }

    checkBackend()
    const interval = setInterval(checkBackend, 10000) // Check every 10 seconds
    return () => clearInterval(interval)
  }, [])

  if (isOnline === null || isOnline) return null

  return (
    <div className="fixed bottom-4 right-4 z-50 card-neon rounded-lg p-4 max-w-sm">
      <div className="flex items-center gap-3">
        <div className="w-3 h-3 rounded-full bg-red-500 animate-pulse"></div>
        <div>
          <p className="text-sm font-semibold text-red-300">Backend Offline</p>
          <p className="text-xs text-slate-400">
            Make sure the backend server is running on port 4000
          </p>
        </div>
      </div>
    </div>
  )
}
