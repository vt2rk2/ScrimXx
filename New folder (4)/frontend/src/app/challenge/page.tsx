'use client'

import React, { useState } from 'react'
import { mockPlayers } from '@/mockData'

export default function Challenge() {
  const [targetId, setTargetId] = useState<string | null>(null)
  const [game, setGame] = useState<'Rocket League' | 'COD7'>('Rocket League')
  const [mode, setMode] = useState<'1v1' | '2v2' | '3v3' | '4v4'>('1v1')
  const [region, setRegion] = useState('EU')

  const selected = mockPlayers.find(p => p.id === targetId) || null

  const sendChallenge = () => {
    if (!selected) return
    alert(`Challenge sent to ${selected.username} - ${game} ${mode} (${region})`)
  }

  return (
    <div className="max-w-5xl mx-auto mt-8 px-2 space-y-6">
      <h1 className="text-3xl font-bold neon-text">Create a challenge</h1>

      <div className="grid md:grid-cols-3 gap-4">
        {mockPlayers.map(p => (
          <button
            key={p.id}
            onClick={() => setTargetId(p.id)}
            className={
              'card-neon rounded-xl p-4 text-left ' +
              (p.id === targetId ? 'ring-2 ring-neonBlue' : '')
            }
          >
            <div className="flex items-center gap-3">
              <div className="text-3xl">{p.avatar}</div>
              <div>
                <div className="font-semibold">{p.username}</div>
                <div className="text-xs text-slate-400">{p.rank}</div>
              </div>
            </div>
          </button>
        ))}
      </div>

      {selected && (
        <div className="card-neon rounded-2xl p-6 space-y-4">
          <h2 className="text-xl font-semibold">You are challenging {selected.username}</h2>
          <div className="grid md:grid-cols-3 gap-4 text-sm">
            <div>
              <div className="text-slate-400 mb-1">Game</div>
              <select
                className="w-full p-2 rounded bg-slate-900 border border-slate-700"
                value={game}
                onChange={e => setGame(e.target.value as any)}
              >
                <option>Rocket League</option>
                <option>COD7</option>
              </select>
            </div>
            <div>
              <div className="text-slate-400 mb-1">Mode</div>
              <select
                className="w-full p-2 rounded bg-slate-900 border border-slate-700"
                value={mode}
                onChange={e => setMode(e.target.value as any)}
              >
                <option>1v1</option>
                <option>2v2</option>
                <option>3v3</option>
                <option>4v4</option>
              </select>
            </div>
            <div>
              <div className="text-slate-400 mb-1">Region</div>
              <select
                className="w-full p-2 rounded bg-slate-900 border border-slate-700"
                value={region}
                onChange={e => setRegion(e.target.value)}
              >
                <option>EU</option>
                <option>NA East</option>
                <option>NA West</option>
                <option>Asia</option>
              </select>
            </div>
          </div>

          <div className="text-xs text-amber-300 bg-amber-900/30 border border-amber-700/40 rounded-lg p-3">
            ⚠ POV required. Full match recording, no cheating, no early quit. Violations may trigger multi‑ban
            (email + device + IP).
          </div>

          <button
            onClick={sendChallenge}
            className="w-full py-3 rounded-lg bg-gradient-to-r from-neonPurple to-neonBlue text-black font-semibold"
          >
            Send challenge
          </button>
        </div>
      )}
    </div>
  )
}

