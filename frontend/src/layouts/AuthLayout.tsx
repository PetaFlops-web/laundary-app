import type React from 'react'
import { Link } from 'react-router-dom'
import defaultIllustration from '../assets/images/laundry-illustration.png'

interface AuthLayoutProps {
  children: React.ReactNode
  illustration?: string
  showFooterNotice?: boolean
}

export function AuthLayout({
  children,
  illustration = defaultIllustration,
  showFooterNotice = true,
}: AuthLayoutProps) {
  return (
    <div className="min-h-screen w-full flex flex-col lg:flex-row bg-white font-sans antialiased">
      {/* Left Column: Form & Brand Area */}
      <div className="w-full lg:w-[520px] xl:w-[580px] 2xl:w-[640px] min-h-screen flex flex-col justify-between p-6 sm:p-10 lg:p-12 xl:p-16 bg-white shrink-0 overflow-y-auto">
        {/* Top Brand Identifier */}
        <div>
          <Link
            to="/"
            className="inline-block text-xl font-bold tracking-tight text-[#001E3E] hover:opacity-85 transition-opacity"
          >
            Achilla Laundry
          </Link>
        </div>

        {/* Form Content (Centered Vertically in Left Column) */}
        <div className="w-full max-w-[420px] mx-auto lg:mx-0 my-auto py-8">
          {children}
        </div>

        {/* Footer Copyright & Help */}
        {showFooterNotice ? (
          <div className="pt-4 flex items-center gap-2 text-xs text-slate-400">
            <span>&copy; {new Date().getFullYear()} Achilla Laundry</span>
            <span>•</span>
            <a
              href="#bantuan"
              onClick={(e) => {
                e.preventDefault()
                alert('Hubungi WhatsApp kami di 080000000000 untuk bantuan.')
              }}
              className="hover:underline hover:text-slate-600 transition-colors"
            >
              Bantuan
            </a>
          </div>
        ) : (
          <div className="pt-4" />
        )}
      </div>

      {/* Right Column: Full-Bleed Deep Navy Playful Artwork Canvas */}
      <div className="hidden lg:flex flex-1 min-h-screen bg-[#13335A] relative items-center justify-center overflow-hidden">
        <img
          src={illustration}
          alt="Achilla Laundry Artwork"
          className="w-full h-full object-cover select-none pointer-events-none"
        />
      </div>
    </div>
  )
}
