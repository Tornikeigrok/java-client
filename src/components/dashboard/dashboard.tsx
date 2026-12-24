import { DashboardWelcome } from './components/dashboard-welcome';
import { DashboardCalendar } from './components/dashboard-calendar';
import { DashboardAllBookings } from './components/dashboard-all-bookings';

export const Dashboard = () => {
  return (
    <main className='min-h-screen bg-[#FBFAF7]'>
      <DashboardWelcome />
      <DashboardCalendar />
      <DashboardAllBookings />
    </main>
  );
};
