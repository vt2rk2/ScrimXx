import React from 'react'
import { Player } from '@/types'
import Link from 'next/link'

type Props = {
  player: Player
}

export default function PlayerCard({ player }: Props) {
  return (
    <div className="card-neon rounded-xl p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="text-4xl">{player.avatar}</div>
          <div>
            <Link to={`/profile/${player.id}`} className="font-semibold hover:text-neonBlue">
              {player.username}
            </Link>
            <div className="text-xs text-slate-400">{player.discord}</div>
            <div className="text-xs text-slate-400">{player.rank}</div>
          </div>
        </div>
        <div className="text-right">
          <div className="text-sm text-slate-400">K/D</div>
          <div className="text-lg font-bold text-neonBlue">{player.kd.toFixed(2)}</div>
        </div>
      </div>

      <div className="flex items-center justify-between text-xs text-slate-400">
        <span>{player.matches} matches • {player.hours}h played</span>
        <span>{player.trustLevel}</span>
      </div>

      <button className="mt-1 w-full py-2 rounded-lg bg-purple-600 hover:bg-purple-700 text-sm font-medium">
        Challenge
      </button>
    </div>
  )
}
