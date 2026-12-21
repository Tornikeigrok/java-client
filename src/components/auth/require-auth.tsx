import { useMe } from './hooks/use-login';
import { Outlet } from 'react-router';
import { Navigate } from 'react-router';
import { Spinner } from './spinner';

export const RequireAuth = () => {
  const { data, isPending } = useMe();

  if (isPending) {
    return <Spinner />;
  }

  return data ? <Outlet /> : <Navigate to="/signin" replace/>
}
