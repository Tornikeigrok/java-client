import { useEffect } from 'react';
import { useLocation } from 'react-router';
import { DashboardAddress } from './components/dashboard-address';
import { DashboardWelcome } from './components/dashboard-welcome';
import { DashboardCalendar } from './components/dashboard-calendar';
import { DashboardAllBookings } from './components/dashboard-all-bookings';
import { DashboardFeedback } from './components/dashboard-feedback';
import { DashboardVisitCard } from './components/dashboard-visit-card';

export const Dashboard = () => {
  const { hash, key } = useLocation();

  // The router doesn't scroll to #sections itself. The key changes on every click, so the same link works twice.
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash, key]);

  return (
    <main className='min-h-screen bg-[#FBFAF7]'>
      <DashboardAddress />
      <div className='mx-auto grid max-w-7xl gap-8 px-4 pt-8 lg:grid-cols-2 xl:grid-cols-[1fr_520px] lg:items-center lg:gap-12 lg:px-8 lg:pt-10'>
        <DashboardWelcome />
        <DashboardVisitCard />
      </div>
      <DashboardCalendar />
      <DashboardAllBookings />
      <DashboardFeedback />
    </main>
  );
};
