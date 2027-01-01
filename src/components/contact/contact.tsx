import { CONTACT_ROUTE } from '@/components/dashboard/constants/dashboard-header-constants';
import { SiteHeader } from '@/components/legal/components/site-header';
import { SITE_URL } from '@/constants/site';
import { VisitorContact } from './components/visitor-contact';
import { CONTACT_META } from './constants/contact-constants';

export const Contact = () => (
  <div className='min-h-screen bg-[#FBFAF7] text-[#1C1A17]'>
    <SiteHeader />
    <main aria-labelledby='contact-title' className='overflow-x-clip px-4 pt-10 pb-20 sm:px-8 lg:pt-12'>
      <title>{CONTACT_META.title}</title>
      <meta name='description' content={CONTACT_META.description} />
      <link rel='canonical' href={`${SITE_URL}${CONTACT_ROUTE}`} />

      <VisitorContact />
    </main>
  </div>
);
