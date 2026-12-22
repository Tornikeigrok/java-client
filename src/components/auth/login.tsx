import { AuthLeftContent } from './auth-left-content';
import { AuthRightContent } from './auth-right-content';

export const Login = () => {
  return (
    <main className='min-h-dvh bg-[#FBFAF7] lg:grid lg:h-dvh lg:grid-cols-[1.1fr_1fr] lg:gap-3 lg:p-3'>
      <AuthLeftContent />
      <AuthRightContent />
    </main>
  );
};
