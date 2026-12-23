import { useSearchParams } from 'react-router';
import { AuthLeftContent } from './auth-left-content';
import { AuthRightContent } from './auth-right-content';
import { useMe } from './hooks/use-login';
import { signedInRoute } from './hooks/use-login';
import { Navigate } from 'react-router';

export const Login = () => {
  const { data: user } = useMe();
  const [params] = useSearchParams();

  if (user) {
    return <Navigate to={signedInRoute(Number(params.get('next')))} replace />;
  }

  return (
    <main className='min-h-dvh bg-[#FBFAF7] lg:grid lg:h-dvh lg:grid-cols-[1.1fr_1fr] lg:gap-3 lg:p-3'>
      <AuthLeftContent />
      <AuthRightContent />
    </main>
  );
};
