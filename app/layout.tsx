import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: '八卦解卦助手',
  description: '基于传统易学智慧的智能解卦助手',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="zh-CN">
      <body className="min-h-screen antialiased">
        {children}
      </body>
    </html>
  )
}
