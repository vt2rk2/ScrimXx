'use client'

import React from 'react'
import { useParams } from 'next/navigation'
import { mockPlayers } from '@/mockData'

export default function Profile() {
  const params = useParams()
  const id = params.id as string
  const player = mockPlayers.find(p => p.id === id) || mockPlayers[0]

  const winRate = 65 // placeholder

  return (
    <div className="max-w-4xl mx-auto mt-8 px-2 space-y-6">
      <div className="card-neon rounded-2xl p-6 flex items-center gap-6">
        <div className="text-6xl">{player.avatar}</div>
        <div>
          <h1 className="text-3xl font-bold neon-text">{player.username}</h1>
          <div className="text-slate-300">{player.discord}</div>
          <div className="text-slate-400 text-sm">{player.rank}</div>
        </div>
      </div>

      <div className="grid md:grid-cols-4 gap-4">
        <div className="card-neon rounded-xl p-4">
          <div className="text-xs text-slate-400">K/D Ratio</div>
          <div className="text-2xl font-bold text-neonBlue">{player.kd.toFixed(2)}</div>
        </div>
        <div className="card-neon rounded-xl p-4">
          <div className="text-xs text-slate-400">Matches</div>
          <div className="text-2xl font-bold">{player.matches}</div>
        </div>
        <div className="card-neon rounded-xl p-4">
          <div className="text-xs text-slate-400">Hours Played</div>
          <div className="text-2xl font-bold">{player.hours}</div>
        </div>
        <div className="card-neon rounded-xl p-4">
          <div className="text-xs text-slate-400">Estimated Win Rate</div>
          <div className="text-2xl font-bold text-emerald-400">{winRate}%</div>
        </div>
      </div>

      <div className="card-neon rounded-xl p-6">
        <h2 className="text-xl font-semibold mb-2">Match history</h2>
        <p className="text-slate-400 text-sm">API integration will populate this from game trackers.</p>
      </div>
    </div>
  )
}

