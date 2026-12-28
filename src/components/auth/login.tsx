import { useSearchParams } from 'react-router';
import { AuthLeftContent } from './auth-left-content';
import { AuthRightContent } from './auth-right-content';
import { AuthShell } from './components/auth-form-parts';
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
    <AuthShell>
      <AuthLeftContent />
      <AuthRightContent />
    </AuthShell>
  );
};
