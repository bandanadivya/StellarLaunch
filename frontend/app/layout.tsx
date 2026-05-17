import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'StellarLaunch - No-Code Token Deployment',
  description: 'Deploy SEP-0041 compliant tokens on Stellar in under 2 minutes',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-50">
        <nav className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-16">
              <div className="flex items-center">
                <a href="/" className="text-2xl font-bold text-stellar-600">
                  StellarLaunch
                </a>
              </div>
              <div className="flex items-center space-x-8">
                <a href="/" className="text-gray-700 hover:text-stellar-600 transition-colors">
                  Home
                </a>
                <a href="/launch" className="text-gray-700 hover:text-stellar-600 transition-colors">
                  Launch Token
                </a>
                <a href="/tokens" className="text-gray-700 hover:text-stellar-600 transition-colors">
                  All Tokens
                </a>
              </div>
            </div>
          </div>
        </nav>
        <main>{children}</main>
        <footer className="bg-gray-900 text-white py-8 mt-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-gray-400">StellarLaunch - No-Code Token Deployment</p>
                <p className="text-sm text-gray-500 mt-1">Built on Stellar Soroban</p>
              </div>
              <div className="flex space-x-4">
                <a href="https://github.com/bandanadivya/StellarLaunch" className="text-gray-400 hover:text-white transition-colors">
                  GitHub
                </a>
              </div>
            </div>
          </div>
        </footer>
      </body>
    </html>
  )
}