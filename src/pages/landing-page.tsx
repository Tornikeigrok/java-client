import { LandingHeader } from '@/components/landing/landing-header';
import { LandingHero } from '@/components/landing/landing-hero';
import { LandingBody } from '@/components/landing/landing-body';
import { Footer } from '@/components/landing/footer';
import { HOME_TITLE } from '@/constants/page-meta';
import { SITE_URL } from '@/constants/site';

export const LandingPage = () => {
  return (
    <div className='min-h-screen bg-[#FBFAF7]'>
        <title>{HOME_TITLE}</title>
        <link rel='canonical' href={`${SITE_URL}/`} />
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
