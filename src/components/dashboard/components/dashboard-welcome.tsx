import { useState } from 'react';
import { useMe } from '@/components/auth/hooks/use-login';
import { DAILY_NOTES } from '../constants/dashboard-welcome-constants';
import { getGreeting } from '../utils/dashboard-header-shared-components';

// Counts days on the customer's own calendar, so the note changes at their midnight.
const noteFor = (date: Date) =>
  DAILY_NOTES[(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000) % DAILY_NOTES.length];

export const DashboardWelcome = () => {
  const { data: user } = useMe();
  const [now] = useState(() => new Date());

  // RequireAuth only renders the dashboard once the user is loaded.
  if (!user) return null;

  return (
    <section aria-labelledby='welcome-title' className='mx-auto max-w-7xl px-4 pt-10 lg:px-8 lg:pt-14'>
      <p className='text-[14px] text-[#7A7368] motion-safe:animate-item-in'>
        {now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
      </p>
      <h1
        id='welcome-title'
        className='mt-2 text-[32px] leading-[1.05] font-medium tracking-[-0.04em] text-[#1C1A17] motion-safe:animate-item-in lg:text-[44px]'
        style={{ animationDelay: '80ms' }}
      >
        {getGreeting(now.getHours())},{' '}
        <em className='font-serif font-normal tracking-[-0.01em] wrap-anywhere text-[#5E6E4F]'>{user.firstName}.</em>
      </h1>
      <p
        className='mt-4 max-w-[52ch] text-[16px] leading-relaxed text-pretty text-[#5F594F] motion-safe:animate-item-in lg:text-[17px]'
        style={{ animationDelay: '160ms' }}
      >
        {noteFor(now)}
      </p>
    </section>
  );
};
