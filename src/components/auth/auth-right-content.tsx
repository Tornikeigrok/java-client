import { useState } from 'react';
import { Link } from 'react-router';
import { loginValidation, registerValidation } from '@/lib/utils/input-validation';
import { AuthPanel, EmailInput, Field, FormAlert, FormHeading, GoogleButton, OrDivider, PasswordInput, SubmitButton, TextInput } from './components/auth-form-parts';
import { AUTH_ERRORS, FORGOT_PASSWORD_ROUTE, GOOGLE_SIGN_IN, LOGIN_RIGHT, REGISTER_RIGHT, type AuthMode } from './constants/auth-constants';
import { useAuthForm } from './hooks/use-auth-form';
import { useLogin, useRegister, useContinueWithGoogle } from './hooks/use-login';
import { SWITCH_LINK, SWITCH_ROW, authErrorMessage, enter } from './utils/auth-form-utils';
import { useSearchParams } from 'react-router';

function SwitchPrompt({ text, action, onClick, step }: 
  { text: string; action: string; onClick: () => void; step: number }) {
  return (
    <p className={SWITCH_ROW} style={enter(step)}>
      {text}{' '}
      <button type='button' onClick={onClick} className={SWITCH_LINK}>
        {action}
      </button>
    </p>
  );
}

function LegalNotice({ lead, step, className = '' }: { lead: string; step: number; className?: string }) {
  return (
    <p className={`text-[12px] leading-relaxed text-[#7A7368] motion-safe:animate-item-in ${className}`} style={enter(step)}>
      {lead}{' '}
      <Link to='/terms' target='_blank' className='underline underline-offset-4 hover:text-[#1C1A17]'>Terms</Link> and{' '}
      <Link to='/privacy' target='_blank' className='underline underline-offset-4 hover:text-[#1C1A17]'>Privacy Policy</Link>.
    </p>
  );
}

// ---- Forms ----
function LoginForm({ onSwitch }: { onSwitch: () => void }) {
  const [params] = useSearchParams();
  const quoteId = Number(params.get('next'));
  const { mutate, isPending, error, reset } = useLogin(quoteId);
  const { register, onSubmit, errors } = useAuthForm(loginValidation, mutate);
  const google = useContinueWithGoogle(quoteId);
  const failure = error ?? google.error;
  const returnedFromGoogle = params.get('error') === 'google' ? AUTH_ERRORS.google : null;

  return (
    <>
      <FormHeading {...LOGIN_RIGHT} />

      <GoogleButton onClick={() => { reset(); google.mutate(); }} pending={google.isPending} step={3} />
      <LegalNotice lead={GOOGLE_SIGN_IN.legal} step={3} className='mt-3 text-center' />
      <OrDivider step={3} />

      <form noValidate onSubmit={onSubmit} className='flex flex-col'>
        <div className='flex flex-col gap-3'>
          <Field id='login-email' label='Email' error={errors.email?.message} step={4}>
            <EmailInput {...register('email')} id='login-email' error={errors.email?.message} />
          </Field>
          <Field id='login-password' label='Password' error={errors.password?.message} step={5}>
            <PasswordInput {...register('password')} id='login-password' error={errors.password?.message} autoComplete='current-password' />
          </Field>
        </div>

        {/* After the fields, so Tab goes from email straight to password. */}
        <Link
          to={FORGOT_PASSWORD_ROUTE}
          className='mt-3 mb-4 self-end rounded-sm text-[13px] text-[#5E6E4F] underline decoration-transparent underline-offset-4 transition-colors duration-300 outline-none hover:decoration-current focus-visible:ring-2 focus-visible:ring-[#5E6E4F] focus-visible:ring-offset-4 focus-visible:ring-offset-[#FBFAF7] motion-safe:animate-item-in short:mb-2'
          style={enter(5)}
        >
          Forgot password?
        </Link>

        <FormAlert message={isPending || google.isPending ? null : failure ? authErrorMessage(failure, 'login') : returnedFromGoogle} />
        <SubmitButton label={LOGIN_RIGHT.submit} pendingLabel={LOGIN_RIGHT.submitting} pending={isPending} step={6} />
      </form>

      <SwitchPrompt text={LOGIN_RIGHT.newHere} action={LOGIN_RIGHT.newHereLink} onClick={onSwitch} step={7} />
    </>
  );
}

function RegisterForm({ onSwitch }: { onSwitch: () => void }) {
  const { mutate, isPending, error } = useRegister();
  const { register, onSubmit, errors } = useAuthForm(registerValidation, mutate);

  return (
    <>
      <FormHeading {...REGISTER_RIGHT} compact />

      <form noValidate onSubmit={onSubmit} className='mt-7 flex flex-col gap-3 short:mt-5 short:gap-3'>
        <div className='grid grid-cols-2 gap-3'>
          <Field id='register-first-name' label='First name' error={errors.firstName?.message} step={4}>
            <TextInput {...register('firstName')} id='register-first-name' error={errors.firstName?.message} autoComplete='given-name' placeholder='Jane' />
          </Field>
          <Field id='register-last-name' label='Last name' error={errors.lastName?.message} step={4}>
            <TextInput {...register('lastName')} id='register-last-name' error={errors.lastName?.message} autoComplete='family-name' placeholder='Doe' />
          </Field>
        </div>
        <Field id='register-email' label='Email' error={errors.email?.message} step={5}>
          <EmailInput {...register('email')} id='register-email' error={errors.email?.message} />
        </Field>
        <Field id='register-password' label='Password' hint={REGISTER_RIGHT.passwordHint} error={errors.password?.message} step={6}>
          <PasswordInput {...register('password')} id='register-password' error={errors.password?.message} autoComplete='new-password' describedBy='register-password-hint' />
        </Field>

        <FormAlert message={error && authErrorMessage(error, 'register')} />
        <SubmitButton label={REGISTER_RIGHT.submit} pendingLabel={REGISTER_RIGHT.submitting} pending={isPending} step={7} />

        <LegalNotice lead={REGISTER_RIGHT.legal} step={8} />
      </form>

      <SwitchPrompt text={REGISTER_RIGHT.haveAccount} action={REGISTER_RIGHT.haveAccountLink} onClick={onSwitch} step={9} />
    </>
  );
}

// ---- Panel ----
export const AuthRightContent = () => {
  const [mode, setMode] = useState<AuthMode>('login');

  return (
    <AuthPanel>
      {/* Switching mode remounts the form, so its entrance animation replays. */}
      {mode === 'login'
        ? <LoginForm onSwitch={() => setMode('register')} />
        : <RegisterForm onSwitch={() => setMode('login')} />}
    </AuthPanel>
  );
};
