import { Player } from './types'

export const mockPlayers: Player[] = [
  { id: '1', username: 'ShadowStrike', rank: 'Diamond III', kd: 2.34, matches: 482, hours: 340, discord: 'Shadow#1234', trustLevel: 'Verified', avatar: '🎮' },
  { id: '2', username: 'NeonKnight', rank: 'Champion I', kd: 2.89, matches: 651, hours: 520, discord: 'Neon#5678', trustLevel: 'Advanced', avatar: '⚡' },
  { id: '3', username: 'VortexGaming', rank: 'Grand Champion', kd: 3.12, matches: 892, hours: 780, discord: 'Vortex#9012', trustLevel: 'Verified', avatar: '🔥' },
  { id: '4', username: 'PhantomFury', rank: 'Diamond II', kd: 2.01, matches: 398, hours: 280, discord: 'Phantom#3456', trustLevel: 'Trusted', avatar: '👻' },
  { id: '5', username: 'CyberPulse', rank: 'Champion II', kd: 2.67, matches: 543, hours: 420, discord: 'Cyber#7890', trustLevel: 'Advanced', avatar: '💎' },
]

export const mockLeaderboard = [...mockPlayers].sort((a, b) => b.kd - a.kd)
