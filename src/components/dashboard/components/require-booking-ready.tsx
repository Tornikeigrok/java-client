import { useState } from 'react';
import { Navigate, Outlet } from 'react-router';
import { useMe } from '@/components/auth/hooks/use-login';
import { CALENDAR_ID, DASHBOARD_HOME_ROUTE } from '../constants/dashboard-header-constants';
import { useFetchAllBookings } from '../hooks/use-book-visit';
import { bookingBlocker, hasMaxRequests } from '../utils/dashboard-booking-gate-utils';
import { toDateKey } from '../utils/dashboard-calendar-utils';

export const RequireBookingReady = () => {
  const { data: user } = useMe();
  const { data: bookings } = useFetchAllBookings();
  const [today] = useState(() => toDateKey(new Date()));
  const [maxOnArrival, setMaxOnArrival] = useState<boolean>();

  if (bookings && maxOnArrival === undefined) setMaxOnArrival(hasMaxRequests(bookings, today));

  return user && !bookingBlocker(user, maxOnArrival) ? <Outlet /> : <Navigate to={{ pathname: DASHBOARD_HOME_ROUTE, hash: CALENDAR_ID }} replace />;
};
