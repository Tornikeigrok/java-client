import { LandingHeader } from '@/components/landing/landing-header';
import { LandingHero } from '@/components/landing/landing-hero';
import { LandingBody } from '@/components/landing/landing-body';

export const LandingPage = () => {
  return (
    <div className='min-h-screen bg-[#FBFAF7]'>
        <LandingHeader />
        <main>
          <LandingHero />
          <LandingBody />
        </main>
    </div>
  )
}
