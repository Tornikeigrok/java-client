import { useState } from 'react';
import { AuthLeftContent } from './auth-left-content';
import { AuthPanel } from './components/auth-form-parts';
import { RequestCodeForm, ResetDone, ResetPasswordForm } from './components/forgot-password-steps';
import { FORGOT_PASSWORD_META } from './constants/auth-constants';

export const ForgotPassword = () => {
  // Set once a code has been requested; kept in memory only, so a refresh starts over.
  const [email, setEmail] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  return (
    <main className='min-h-dvh bg-[#FBFAF7] lg:grid lg:h-dvh lg:grid-cols-[1.1fr_1fr] lg:gap-3 lg:p-3'>
      <title>{FORGOT_PASSWORD_META.title}</title>
      <meta name='description' content={FORGOT_PASSWORD_META.description} />
      <meta name='robots' content='noindex, nofollow' />

      <AuthLeftContent />
      <AuthPanel>
        {done ? (
          <ResetDone />
        ) : email ? (
          <ResetPasswordForm email={email} onDone={() => setDone(true)} onChangeEmail={() => setEmail(null)} />
        ) : (
          <RequestCodeForm onSent={setEmail} />
        )}
      </AuthPanel>
    </main>
  );
};
