import { DashboardWelcome } from './components/dashboard-welcome';
import { DashboardCalendar } from './components/dashboard-calendar';
import { useFetchAllBookings } from './hooks/use-book-visit';

export const Dashboard = () => {
  const { data: bookings } = useFetchAllBookings();
  console.log(bookings);

  return (
    <main className='min-h-screen bg-[#FBFAF7]'>
      <DashboardWelcome />
      <DashboardCalendar />
    </main>
  );
};
