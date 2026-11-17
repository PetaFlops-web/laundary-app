import { ContactSection } from '../features/settings/components/ContactSection'
import { HeroSection } from '../features/services/components/HeroSection'
import { HowItWorks } from '../features/services/components/HowItWorks'
import { ServicesPreview } from '../features/services/components/ServicesPreview'

/** Landing page publik (FR-14) — hero, cuplikan layanan, alur, kontak. */
export function HomePage() {
  return (
    <>
      <HeroSection />
      <ServicesPreview />
      <HowItWorks />
      <ContactSection />
    </>
  )
}
