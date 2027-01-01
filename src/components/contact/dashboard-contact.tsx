import { useLocation } from 'react-router';
import { useMe } from '@/components/auth/hooks/use-login';
import { ContactForm } from './components/contact-form';
import { CONTACT_COPY as COPY, DASHBOARD_CONTACT_META } from './constants/contact-constants';

export const DashboardContact = () => {
  const { data: user } = useMe();
  const about: string | undefined = useLocation().state?.about;

  if (!user) return null;

  return (
    <main aria-labelledby='contact-title' className='min-h-screen overflow-x-clip bg-[#FBFAF7] px-4 pt-10 pb-20 text-[#1C1A17] sm:px-8 lg:pt-12'>
      <title>{DASHBOARD_CONTACT_META.title}</title>
      <meta name='description' content={DASHBOARD_CONTACT_META.description} />
      <meta name='robots' content='noindex, nofollow' />

      <div className='mx-auto flex max-w-2xl flex-col gap-10'>
        <div className='text-center motion-safe:animate-item-in'>
          <h1 id='contact-title' className='text-[52px] leading-[0.95] font-medium tracking-[-0.045em] sm:text-[76px]'>
            {COPY.title} <em className='font-serif font-normal tracking-[-0.02em] text-[#5E6E4F]'>{COPY.accent}</em>
          </h1>
          <p className='mx-auto mt-4 max-w-md text-[16px] leading-relaxed text-pretty text-[#4A463F]'>{COPY.body}</p>
        </div>

        <ContactForm email={user.email} about={about} />
      </div>
    </main>
  );
};
