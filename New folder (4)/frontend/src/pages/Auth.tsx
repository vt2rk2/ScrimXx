import React, { useState } from 'react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [username, setUsername] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      if (isLogin) {
        await axios.post('/api/auth/login', { email, password })
      } else {
        await axios.post('/api/auth/register', { email, password, username })
      }
      navigate('/dashboard')
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  const discordLogin = () => {
    window.location.href = '/api/auth/discord'
  }

  return (
    <div className="max-w-md mx-auto mt-16 card-neon rounded-2xl p-8">
      <h2 className="text-2xl font-bold mb-4 neon-text">{isLogin ? 'Login' : 'Create account'}</h2>
      <div className="flex gap-2 mb-4 text-sm">
        <button
          className={`flex-1 py-2 rounded-lg ${isLogin ? 'bg-purple-600' : 'bg-slate-800'}`}
          onClick={() => setIsLogin(true)}
        >
          Login
        </button>
        <button
          className={`flex-1 py-2 rounded-lg ${!isLogin ? 'bg-purple-600' : 'bg-slate-800'}`}
          onClick={() => setIsLogin(false)}
        >
          Sign up
        </button>
      </div>

      <form onSubmit={submit} className="space-y-3">
        {!isLogin && (
          <input
            className="w-full p-3 rounded-lg bg-slate-900 border border-slate-700"
            placeholder="Username"
            value={username}
            onChange={e => setUsername(e.target.value)}
            required
          />
        )}
        <input
          className="w-full p-3 rounded-lg bg-slate-900 border border-slate-700"
          placeholder="Email"
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          required
        />
        <input
          className="w-full p-3 rounded-lg bg-slate-900 border border-slate-700"
          placeholder="Password"
          type="password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          required
        />
        {error && <div className="text-red-400 text-sm">{error}</div>}
        <button
          disabled={loading}
          className="w-full py-3 rounded-lg bg-gradient-to-r from-neonPurple to-neonBlue text-black font-semibold"
        >
          {loading ? 'Please wait...' : isLogin ? 'Login' : 'Sign up'}
        </button>
      </form>

      <div className="mt-4 text-center">
        <button
          onClick={discordLogin}
          className="w-full py-2 rounded-lg bg-[#5562ea] text-white font-medium text-sm"
        >
          Continue with Discord
        </button>
      </div>
    </div>
  )
}
