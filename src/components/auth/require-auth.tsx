import { useMe } from './hooks/use-login';
import { Outlet, useParams } from 'react-router';
import { Navigate } from 'react-router';
import { Spinner } from './spinner';

export const RequireAuth = () => {
  const { data, isPending } = useMe();
  const { quoteId } = useParams();

  if (isPending) {
    return <Spinner />;
  }

  return data ? <Outlet /> : <Navigate to={quoteId ? `/signin?next=${quoteId}` : '/signin'} replace />
}
