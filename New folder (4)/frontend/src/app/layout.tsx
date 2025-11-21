import type { Metadata } from 'next'
import './globals.css'
import Navbar from '@/components/Navbar'
import BackendStatus from '@/components/BackendStatus'
import { getLanguage } from '@/lib/i18n'

export const metadata: Metadata = {
  title: 'ScrimX Arena - Gaming Tournaments Platform',
  description: 'Join ScrimX Arena for epic gaming tournaments and competitions',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="scroll-smooth" suppressHydrationWarning>
      <body className="body-bg min-h-screen" suppressHydrationWarning style={{ overflowY: 'auto' }}>
        <div className="relative z-10">
          <Navbar />
          <main className="relative z-10">
            {children}
          </main>
          <BackendStatus />
        </div>
      </body>
    </html>
  )
}

