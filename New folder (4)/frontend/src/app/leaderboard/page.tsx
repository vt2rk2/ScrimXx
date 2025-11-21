'use client'

import React, { useState } from 'react'
import { mockPlayers } from '@/mockData'

type GameKey = 'rocket_league' | 'black_ops_7'
type ModeRL = '1v1' | '2v2' | '3v3' | '4v4'
type ModeBO = '1v1' | '2v2' | '3v3' | '4v4' | '5v5' | '6v6'

export default function Leaderboard() {
  const [game, setGame] = useState<GameKey>('rocket_league')
  const [mode, setMode] = useState<string>('2v2')

  const modesRL: ModeRL[] = ['1v1', '2v2', '3v3', '4v4']
  const modesBO: ModeBO[] = ['1v1', '2v2', '3v3', '4v4', '5v5', '6v6']

  // placeholder data: duplicate players to simulate up to 250 rows
  const rows = Array.from({ length: 40 }).map((_, i) => {
    const base = mockPlayers[i % mockPlayers.length]
    return {
      rank: i + 1,
      username: base.username,
      avatar: base.avatar,
      kd: base.kd + (Math.random() * 0.2 - 0.1),
      matches: base.matches + i * 3,
      team: game === 'rocket_league' ? 'RL Squad' : 'BO7 Stack'
    }
  })

  const title =
    game === 'rocket_league'
      ? `Rocket League • ${mode} leaderboard`
      : `Black Ops 7 • ${mode} leaderboard`

  return (
    <div className="max-w-5xl mx-auto mt-8 px-2 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold mb-1">{title}</h1>
          <p className="text-xs text-slate-400">
            Top 250 players globally, updated weekly. KD-based placement with hidden MMR.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
          <button
            onClick={() => {
              setGame('rocket_league')
              setMode('2v2')
            }}
            className={
              'px-3 py-1.5 rounded-full border ' +
              (game === 'rocket_league'
                ? 'border-cyan-400 bg-slate-900 text-cyan-200'
                : 'border-slate-700 text-slate-300 hover:border-slate-500')
            }
          >
            Rocket League
          </button>
          <button
            onClick={() => {
              setGame('black_ops_7')
              setMode('4v4')
            }}
            className={
              'px-3 py-1.5 rounded-full border ' +
              (game === 'black_ops_7'
                ? 'border-violet-400 bg-slate-900 text-violet-200'
                : 'border-slate-700 text-slate-300 hover:border-slate-500')
            }
          >
            Black Ops 7
          </button>
        </div>
      </div>

      {/* mode tabs */}
      <div className="flex flex-wrap gap-2 text-xs">
        {(game === 'rocket_league' ? modesRL : modesBO).map(m => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className={
              'px-3 py-1.5 rounded-full border ' +
              (mode === m
                ? 'border-cyan-400 bg-slate-900 text-cyan-200'
                : 'border-slate-700 text-slate-300 hover:border-slate-500')
            }
          >
            {m}
          </button>
        ))}
      </div>

      {/* table */}
      <div className="card-neon rounded-2xl overflow-hidden">
        <div className="grid grid-cols-6 gap-2 px-4 py-2 text-[11px] text-slate-400 border-b border-slate-800">
          <span>#</span>
          <span className="col-span-2">Player</span>
          <span>Team</span>
          <span className="text-right">KD</span>
          <span className="text-right">Matches</span>
        </div>
        <div className="max-h-[520px] overflow-y-auto text-sm">
          {rows.map(row => (
            <div
              key={row.rank}
              className="grid grid-cols-6 gap-2 px-4 py-2 border-b border-slate-900/60 hover:bg-slate-900/60"
            >
              <span className="text-xs text-slate-400">
                {row.rank <= 3 ? ['🥇', '🥈', '🥉'][row.rank - 1] : `#${row.rank}`}
              </span>
              <div className="col-span-2 flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-slate-800 flex items-center justify-center text-base">
                  {row.avatar}
                </div>
                <span className="font-medium text-sm">{row.username}</span>
              </div>
              <span className="text-xs text-slate-300">{row.team}</span>
              <span className="text-right text-cyan-300 font-semibold">
                {row.kd.toFixed(2)}
              </span>
              <span className="text-right text-xs text-slate-300">{row.matches}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

