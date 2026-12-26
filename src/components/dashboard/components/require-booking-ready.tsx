import { Navigate, Outlet } from 'react-router';
import { useMe } from '@/components/auth/hooks/use-login';
import { CALENDAR_ID, DASHBOARD_HOME_ROUTE } from '../constants/dashboard-header-constants';
import { bookingBlocker } from '../utils/dashboard-booking-gate-utils';

export const RequireBookingReady = () => {
  const { data: user } = useMe();

  return user && !bookingBlocker(user) ? <Outlet /> : <Navigate to={{ pathname: DASHBOARD_HOME_ROUTE, hash: CALENDAR_ID }} replace />;
};
