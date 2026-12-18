import { LandingHeader } from '@/components/landing/landing-header';
import { LandingHero } from '@/components/landing/landing-hero';
import { LandingBody } from '@/components/landing/landing-body';
import { Footer } from '@/components/landing/footer';

export const LandingPage = () => {
  return (
    <div className='min-h-screen bg-[#FBFAF7]'>
        <LandingHeader />
        <main>
          <LandingHero />
          <LandingBody />
        </main>
        <footer>
          <Footer />
        </footer>
    </div>
  )
}
