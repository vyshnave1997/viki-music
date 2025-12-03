// ============================================
// 2. app/layout.tsx - UPDATE THIS FILE
// ============================================
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { ConfigProvider, theme } from 'antd'
import { SessionProvider } from '@/components/SessionProvider'
import { AudioProvider } from '@/context/AudioContext'
import './globals.scss'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'VIKI Music',
  description: 'Your personal music streaming platform',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark">
      <body className={inter.className}>
        <SessionProvider>
          <AudioProvider>
            <ConfigProvider
              theme={{
                algorithm: theme.darkAlgorithm,
                token: {
                  colorPrimary: '#ffffff',
                  colorBgBase: '#000000',
                  colorBgContainer: '#000000',
                  colorBorder: '#1f1f1f',
                  colorText: '#ffffff',
                  colorTextSecondary: '#a0a0a0',
                  fontSize: 14,
                  borderRadius: 8,
                },
              }}
            >
              {children}
            </ConfigProvider>
          </AudioProvider>
        </SessionProvider>
      </body>
    </html>
  )
}