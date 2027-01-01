import { useLocation } from 'react-router';
import { useMe } from '@/components/auth/hooks/use-login';
import { Spinner } from '@/components/auth/spinner';
import { DashboardHeader } from '@/components/dashboard/components/dashboard-header';
import { CONTACT_ROUTE } from '@/components/dashboard/constants/dashboard-header-constants';
import { SiteHeader } from '@/components/legal/components/site-header';
import { SITE_URL } from '@/constants/site';
import { ContactForm } from './components/contact-form';
import { VisitorContact } from './components/visitor-contact';
import { CONTACT_COPY as COPY, CONTACT_META } from './constants/contact-constants';

export const Contact = () => {
  const { data: user, isFetched } = useMe();
  const about: string | undefined = useLocation().state?.about;

  if (!isFetched) return <Spinner />;

  return (
    <div className='min-h-screen bg-[#FBFAF7] text-[#1C1A17]'>
      {user ? <DashboardHeader /> : <SiteHeader />}
      <main aria-labelledby='contact-title' className='overflow-x-clip px-4 pt-10 pb-20 sm:px-8 lg:pt-12'>
        <title>{CONTACT_META.title}</title>
        <meta name='description' content={CONTACT_META.description} />
        <link rel='canonical' href={`${SITE_URL}${CONTACT_ROUTE}`} />

        {user ? (
          <div className='mx-auto flex max-w-2xl flex-col gap-10'>
            <div className='text-center motion-safe:animate-item-in'>
              <h1 id='contact-title' className='text-[52px] leading-[0.95] font-medium tracking-[-0.045em] sm:text-[76px]'>
                {COPY.title} <em className='font-serif font-normal tracking-[-0.02em] text-[#5E6E4F]'>{COPY.accent}</em>
              </h1>
              <p className='mx-auto mt-4 max-w-md text-[16px] leading-relaxed text-pretty text-[#4A463F]'>{COPY.body}</p>
            </div>

            <ContactForm email={user.email} about={about} />
          </div>
        ) : (
          <VisitorContact />
        )}
      </main>
    </div>
  );
};
