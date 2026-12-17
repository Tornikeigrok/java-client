import { LandingHeader } from '@/components/landing/landing-header';
import { LandingHero } from '@/components/landing/landing-hero';

export const LandingPage = () => {
  return (
    <div className='min-h-screen bg-[#FBFAF7]'>
        <LandingHeader />
        <main>
          <LandingHero />
        </main>
    </div>
  )
}
