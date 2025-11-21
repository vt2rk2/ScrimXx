'use client'

import React, { useState } from 'react'

type Message = {
  id: number
  fromMe: boolean
  text: string
}

export default function Chat() {
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState<Message[]>([
    { id: 1, fromMe: false, text: 'Yo, ready for the 2v2?' },
    { id: 2, fromMe: true, text: 'Give me 2 minutes, launching the game.' },
  ])

  const send = () => {
    if (!input.trim()) return
    setMessages(prev => [...prev, { id: Date.now(), fromMe: true, text: input.trim() }])
    setInput('')
  }

  return (
    <div className="max-w-3xl mx-auto mt-8 px-2 card-neon rounded-2xl p-4 flex flex-col h-[480px]">
      <h1 className="text-xl font-semibold mb-3">Direct Messages (mock)</h1>
      <div className="flex-1 overflow-y-auto space-y-2 mb-3">
        {messages.map(m => (
          <div key={m.id} className={`flex ${m.fromMe ? 'justify-end' : 'justify-start'}`}>
            <div
              className={
                'px-3 py-2 rounded-xl max-w-[70%] text-sm ' +
                (m.fromMe ? 'bg-neonPurple text-white' : 'bg-slate-800 text-slate-100')
              }
            >
              {m.text}
            </div>
          </div>
        ))}
      </div>
      <div className="flex gap-2">
        <input
          className="flex-1 p-2 rounded-lg bg-slate-900 border border-slate-700"
          placeholder="Type a message..."
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && send()}
        />
        <button
          className="px-4 py-2 rounded-lg bg-neonBlue text-black text-sm font-semibold"
          onClick={send}
        >
          Send
        </button>
      </div>
    </div>
  )
}

