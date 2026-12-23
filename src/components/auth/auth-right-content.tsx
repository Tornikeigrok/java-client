import { useState } from 'react';
import { Link } from 'react-router';
import { loginValidation, registerValidation } from '@/lib/utils/input-validation';
import { AuthPanel, FieldError, FormAlert, FormHeading, PasswordInput, SubmitButton } from './components/auth-form-parts';
import { FORGOT_PASSWORD_ROUTE, LOGIN_RIGHT, REGISTER_RIGHT, type AuthMode } from './constants/auth-constants';
import { useAuthForm } from './hooks/use-auth-form';
import { useLogin, useRegister } from './hooks/use-login';
import { FIELD, INPUT, LABEL, SWITCH_LINK, authErrorMessage, enter, errorProps } from './utils/auth-form-utils';
import { useSearchParams } from 'react-router';

function SwitchPrompt({ text, action, onClick, step }: 
    { text: string; action: string; onClick: () => void; step: number }) {
  return (
    <p className='mt-6 border-t border-[#1C1A17]/10 pt-6 text-center text-[14px] text-[#7A7368] motion-safe:animate-item-in' style={enter(step)}>
      {text}{' '}
      <button type='button' onClick={onClick} className={SWITCH_LINK}>
        {action}
      </button>
    </p>
  );
}

// ---- Forms ----
function LoginForm({ onSwitch }: { onSwitch: () => void }) {
  const [params] = useSearchParams();
  const { mutate, isPending, error } = useLogin(Number(params.get('next')));
  const { register, onSubmit, errors } = useAuthForm(loginValidation, mutate);

  return (
    <>
      <FormHeading {...LOGIN_RIGHT} />

      <form noValidate onSubmit={onSubmit} className='mt-10 flex flex-col gap-5'>
        <div className={FIELD} style={enter(3)}>
          <label htmlFor='login-email' className={LABEL}>Email</label>
          <input
            {...register('email')}
            {...errorProps('login-email-error', errors.email?.message)}
            id='login-email'
            type='email'
            autoComplete='email'
            placeholder='you@example.com'
            className={INPUT} />
          <FieldError id='login-email-error' message={errors.email?.message} />
        </div>

        <div className={FIELD} style={enter(4)}>
          <div className='flex items-baseline justify-between'>
            <label htmlFor='login-password' className={LABEL}>Password</label>
            <Link to={FORGOT_PASSWORD_ROUTE} className='text-[13px] text-[#5E6E4F] underline decoration-[#5E6E4F]/30 underline-offset-4 transition-colors hover:decoration-[#5E6E4F]'>
              Forgot password?
            </Link>
          </div>
          <PasswordInput {...register('password')} error={errors.password?.message} id='login-password' autoComplete='current-password' />
          <FieldError id='login-password-error' message={errors.password?.message} />
        </div>

        <FormAlert message={error && authErrorMessage(error, 'login')} />
        <SubmitButton label={LOGIN_RIGHT.submit} pendingLabel={LOGIN_RIGHT.submitting} pending={isPending} step={5} />
      </form>

      <SwitchPrompt text={LOGIN_RIGHT.newHere} action={LOGIN_RIGHT.newHereLink} onClick={onSwitch} step={6} />
    </>
  );
}

function RegisterForm({ onSwitch }: { onSwitch: () => void }) {
  const { mutate, isPending, error } = useRegister();
  const { register, onSubmit, errors } = useAuthForm(registerValidation, mutate);

  return (
    <>
      <FormHeading {...REGISTER_RIGHT} compact />

      <form noValidate onSubmit={onSubmit} className='mt-5 flex flex-col gap-3'>
        <div className='flex gap-2'>
         <div className={FIELD} style={enter(3)}>
           <label htmlFor='register-first-name' className={LABEL}>First name</label>
           <input
             {...register('firstName')}
             {...errorProps('register-first-name-error', errors.firstName?.message)}
             id='register-first-name' type='text' autoComplete='given-name' placeholder='Jane' className={INPUT} />
           <FieldError id='register-first-name-error' message={errors.firstName?.message} />
         </div>
         <div className={FIELD} style={enter(3)}>
           <label htmlFor='register-last-name' className={LABEL}>Last name</label>
           <input
             {...register('lastName')}
             {...errorProps('register-last-name-error', errors.lastName?.message)}
             id='register-last-name' type='text' autoComplete='family-name' placeholder='Doe' className={INPUT} />
           <FieldError id='register-last-name-error' message={errors.lastName?.message} />
         </div>
        </div>

        <div className={FIELD} style={enter(4)}>
          <label htmlFor='register-email' className={LABEL}>Email</label>
          <input
            {...register('email')}
            {...errorProps('register-email-error', errors.email?.message)}
            id='register-email' type='email' autoComplete='email' placeholder='you@example.com' className={INPUT} />
          <FieldError id='register-email-error' message={errors.email?.message} />
        </div>

        <div className={FIELD} style={enter(5)}>
          {/* Hint sits beside the label (like "Forgot password?" on login) to save a line. */}
          <div className='flex items-baseline justify-between'>
            <label htmlFor='register-password' className={LABEL}>Password</label>
            <span id='register-password-hint' className='text-[13px] text-[#7A7368]'>{REGISTER_RIGHT.passwordHint}</span>
          </div>
          <PasswordInput {...register('password')} error={errors.password?.message} id='register-password' autoComplete='new-password' describedBy='register-password-hint' />
          <FieldError id='register-password-error' message={errors.password?.message} />
        </div>

        <FormAlert message={error && authErrorMessage(error, 'register')} />
        <SubmitButton label={REGISTER_RIGHT.submit} pendingLabel={REGISTER_RIGHT.submitting} pending={isPending} step={6} />

        <p className='text-center text-[13px] leading-relaxed text-[#7A7368] motion-safe:animate-item-in' style={enter(7)}>
          By creating an account you agree to our{' '}
          <Link to='/terms' className='underline underline-offset-4 hover:text-[#1C1A17]'>Terms</Link> and{' '}
          <Link to='/privacy' className='underline underline-offset-4 hover:text-[#1C1A17]'>Privacy Policy</Link>.
        </p>
      </form>

      <SwitchPrompt text={REGISTER_RIGHT.haveAccount} action={REGISTER_RIGHT.haveAccountLink} onClick={onSwitch} step={8} />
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
