import { DashboardWelcome } from './components/dashboard-welcome';
import { DashboardCalendar } from './components/dashboard-calendar';

export const Dashboard = () => {
  return (
    <main className='min-h-screen bg-[#FBFAF7]'>
      <DashboardWelcome />
      <DashboardCalendar />
    </main>
  );
};
