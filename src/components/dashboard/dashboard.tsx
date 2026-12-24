import { useEffect } from 'react';
import { useLocation } from 'react-router';
import { DashboardWelcome } from './components/dashboard-welcome';
import { DashboardCalendar } from './components/dashboard-calendar';
import { DashboardAllBookings } from './components/dashboard-all-bookings';

export const Dashboard = () => {
  const { hash, key } = useLocation();

  // The router doesn't scroll to #sections itself. The key changes on every click, so the same link works twice.
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash, key]);

  return (
    <main className='min-h-screen bg-[#FBFAF7]'>
      <DashboardWelcome />
      <DashboardCalendar />
      <DashboardAllBookings />
    </main>
  );
};
