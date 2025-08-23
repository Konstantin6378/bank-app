import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'RoadMap развития - Bank App',
  description: 'Познакомьтесь с планами развития нашего банковского приложения. От PWA до мобильных версий - мы работаем над будущим банкинга!',
  viewport: 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no',
  themeColor: '#3B82F6',
}

export default function RoadMapLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {children}
    </div>
  )
}

