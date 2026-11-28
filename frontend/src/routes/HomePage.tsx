import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { HeroSection } from '../features/services/components/HeroSection'
import { HowItWorks } from '../features/services/components/HowItWorks'
import { MobileHomeView } from '../features/services/components/MobileHomeView'
import { ServicesPreview } from '../features/services/components/ServicesPreview'
import { ContactSection } from '../features/settings/components/ContactSection'

/** Landing page publik (FigCraft Beranda ID 2206 & Mobile Beranda ID 4099). */
export function HomePage() {
  const { hash } = useLocation()

  useEffect(() => {
    if (!hash) return
    const target = document.getElementById(hash.slice(1))
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [hash])

  return (
    <>
      <MobileHomeView />
      <div className="hidden md:block">
        <HeroSection />
        <HowItWorks />
        <ServicesPreview />
        <ContactSection />
      </div>
    </>
  )
}
