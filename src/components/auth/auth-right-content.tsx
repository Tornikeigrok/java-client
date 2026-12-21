import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { BRAND_NAME } from '@/components/landing/constants/landing-header-constants';
import { LOGIN_RIGHT, AUTH_STAGGER_MS, REGISTER_RIGHT, AUTH_ERRORS, type AuthMode } from './constants/auth-constants';
import { useLogin, useRegister } from './hooks/use-login';
import type { ApiError } from '@/lib/utils/api-request';
import { loginValidation, registerValidation } from '@/lib/utils/input-validation';
import { zodResolver } from "@hookform/resolvers/zod";
import type { ZodType } from 'zod';
import { useForm, type FieldValues, type UseFormRegisterReturn } from "react-hook-form";


const SERIF = "font-['Instrument_Serif']";
const INPUT =
  'h-14 w-full rounded-[14px] border border-transparent bg-[#F1ECE3] px-4 text-[16px] text-[#1C1A17] placeholder:text-[#A39C90] outline-none transition-[background-color,border-color,box-shadow] duration-200 hover:bg-[#ECE6DB] focus:border-[#1C1A17] focus:bg-[#FBFAF7] focus:ring-4 focus:ring-[#5E6E4F]/12 aria-invalid:border-[#B4432F] aria-invalid:bg-[#FBFAF7] aria-invalid:focus:ring-[#B4432F]/12';
const LABEL = 'text-[12px] font-semibold tracking-[0.14em] text-[#4A463F] uppercase';
const FIELD = 'flex flex-col gap-2 motion-safe:animate-item-in';
const SWITCH_LINK = 'font-medium text-[#1C1A17] underline decoration-[#1C1A17]/30 underline-offset-4 transition-colors hover:decoration-[#1C1A17]';

const enter = (step: number) => ({ animationDelay: `${step * AUTH_STAGGER_MS}ms` });

// Links an input to its error message for screen readers and the invalid style.
const errorProps = (errorId: string, message?: string) => ({
  'aria-invalid': !!message,
  'aria-describedby': message ? errorId : undefined,
});


function FormHeading({ eyebrow, title, accent, body, compact = false }:
    { eyebrow: string; title: string; accent: string; body: string; compact?: boolean }) {
  return (
    <>
      <p className='text-[13px] font-semibold tracking-[0.18em] text-[#5E6E4F] uppercase motion-safe:animate-item-in' style={enter(0)}>
        {eyebrow}
      </p>
      <h1
        className={`leading-[0.95] font-medium tracking-[-0.045em] text-[#1C1A17] motion-safe:animate-item-in ${
          compact ? 'mt-3 text-[44px] sm:text-[48px]' : 'mt-4 text-[52px] sm:text-[60px]'
        }`}
        style={enter(1)}
      >
        {title} <em className={`${SERIF} font-normal tracking-[-0.01em] text-[#5E6E4F]`}>{accent}.</em>
      </h1>
      <p className={`${compact ? 'mt-3' : 'mt-5'} max-w-sm text-[16px] leading-relaxed text-[#4A463F] motion-safe:animate-item-in`} style={enter(2)}>
        {body}
      </p>
    </>
  );
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return <p id={id} role='alert' className='text-[13px] text-[#B4432F]'>{message}</p>;
}

// Turns a failed auth request into copy that never leaks raw server text.
function authErrorMessage(error: ApiError, mode: AuthMode) {
  if (error.status === undefined) return AUTH_ERRORS.network;
  if (error.status === 429) return AUTH_ERRORS.tooManyAttempts;
  if (mode === 'login' && (error.status === 400 || error.status === 401)) return AUTH_ERRORS.invalidCredentials;
  if (mode === 'register' && error.status === 409) return AUTH_ERRORS.emailTaken;
  return AUTH_ERRORS.generic;
}

function FormAlert({ error, mode }: { error: Error | null; mode: AuthMode }) {
  if (!error) return null;
  return (
    <div
      role='alert'
      className='flex items-start gap-3 rounded-2xl border border-[#B4432F]/20 bg-[#B4432F]/[0.06] px-4 py-3.5 text-[14px] leading-snug text-[#8A3324] motion-safe:animate-item-in'
    >
      <svg viewBox='0 0 24 24' className='mt-px size-[18px] shrink-0 text-[#B4432F]' fill='none' stroke='currentColor' strokeWidth='1.8' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
        <circle cx='12' cy='12' r='9' />
        <path d='M12 7.5v5M12 16.25v.01' />
      </svg>
      <p>{authErrorMessage(error as ApiError, mode)}</p>
    </div>
  );
}

function PasswordInput({ id, autoComplete, describedBy, error, ...field }:
    { id: string; autoComplete: string; describedBy?: string; error?: string } & UseFormRegisterReturn) {
  const errorId = `${id}-error`;
  return (
    <div className='relative'>
      <input
        {...field}
        id={id}
        type='password'
        autoComplete={autoComplete}
        placeholder='••••••••'
        aria-invalid={!!error}
        aria-describedby={[describedBy, error && errorId].filter(Boolean).join(' ') || undefined}
        className={`${INPUT} pr-14`}
      />
      <button
        type='button'
        aria-label='Show password'
        className='absolute top-1/2 right-2 grid size-10 -translate-y-1/2 place-items-center rounded-xl text-[#7A7368] transition-colors hover:bg-[#E6E1D8] hover:text-[#1C1A17] focus-visible:ring-2 focus-visible:ring-[#5E6E4F] focus-visible:outline-none'
      >
        <svg viewBox='0 0 24 24' className='size-[18px]' fill='none' stroke='currentColor' strokeWidth='1.8' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
          <path d='M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z' />
          <circle cx='12' cy='12' r='3' />
        </svg>
      </button>
    </div>
  );
}

function SubmitButton({ label, pendingLabel, pending, step }:
    { label: string; pendingLabel: string; pending: boolean; step: number }) {
  return (
    <button
      type='submit'
      disabled={pending}
      aria-busy={pending}
      className='group mt-4 inline-flex h-14 w-full items-center justify-between rounded-full bg-[#1C1A17] pr-2 pl-7 text-[16px] font-medium text-[#FBFAF7] transition-[background-color,scale] duration-300 hover:bg-[#2E2B26] active:scale-[0.98] focus-visible:ring-4 focus-visible:ring-[#5E6E4F]/30 focus-visible:outline-none disabled:cursor-wait disabled:bg-[#2E2B26] motion-safe:animate-item-in'
      style={enter(step)}
    >
      {pending ? pendingLabel : label}
      <span className='grid size-10 place-items-center rounded-full bg-[#FBFAF7] text-[#1C1A17]'>
        {pending ? (
          <svg viewBox='0 0 24 24' className='size-4 motion-safe:animate-spin' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' aria-hidden='true'>
            <path d='M21 12a9 9 0 1 1-9-9' />
          </svg>
        ) : (
          <svg viewBox='0 0 24 24' className='size-4 transition-transform duration-300 group-hover:-rotate-45' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
            <path d='M5 12h14M13 6l6 6-6 6' />
          </svg>
        )}
      </span>
    </button>
  );
}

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

function useAuthForm<T extends FieldValues>(schema: ZodType<T, T>, submit: (data: T) => void) {
  const { register, handleSubmit, formState: { errors } } = useForm<T>({ resolver: zodResolver(schema) });
  return { register, errors, onSubmit: handleSubmit(submit) };
}

// ---- Forms ----
function LoginForm({ onSwitch }: { onSwitch: () => void }) {
  const { mutate, isPending, error } = useLogin();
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
            <Link to='/forgot-password' className='text-[13px] text-[#5E6E4F] underline decoration-[#5E6E4F]/30 underline-offset-4 transition-colors hover:decoration-[#5E6E4F]'>
              Forgot password?
            </Link>
          </div>
          <PasswordInput {...register('password')} error={errors.password?.message} id='login-password' autoComplete='current-password' />
          <FieldError id='login-password-error' message={errors.password?.message} />
        </div>

        <FormAlert error={error} mode='login' />
        <SubmitButton label={LOGIN_RIGHT.submit} pendingLabel={LOGIN_RIGHT.submitting} pending={isPending} step={5} />
      </form>

      <SwitchPrompt text={LOGIN_RIGHT.newHere} action={LOGIN_RIGHT.newHereLink} onClick={onSwitch} step={6} />
    </>
  );
}

function RegisterForm({ onSwitch }: { onSwitch: () => void }) {
  const navigate = useNavigate();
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

        <FormAlert error={error} mode='register' />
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
    <section className='flex min-h-dvh flex-col px-6 py-6 sm:px-10 lg:min-h-0 lg:py-4'>
      {/* Top bar: wordmark on mobile (left panel is hidden there), back link always */}
      <div className='flex items-center justify-between lg:justify-end'>
        <Link to='/' className='inline-flex items-baseline gap-1 lg:hidden' aria-label={`${BRAND_NAME} home`}>
          <span className={`${SERIF} text-[26px] leading-none tracking-tight text-[#1C1A17]`}>
            Tidy<em className='text-[#5E6E4F]'>haus</em>
          </span>
          <span className='size-1.5 rounded-full bg-[#5E6E4F]' />
        </Link>
        <Link to='/' className='group inline-flex h-10 items-center gap-2 rounded-full px-4 text-[14px] text-[#4A463F] transition-colors hover:bg-[#F3F0E9] hover:text-[#1C1A17]'>
          <svg viewBox='0 0 24 24' className='size-4 transition-transform duration-300 group-hover:-translate-x-0.5' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
            <path d='M19 12H5M11 18l-6-6 6-6' />
          </svg>
          Back to site
        </Link>
      </div>

      {/* Switching mode remounts the form, so its entrance animation replays. */}
      <div className='mx-auto flex w-full max-w-[380px] flex-1 flex-col justify-center py-8'>
        {mode === 'login'
          ? <LoginForm onSwitch={() => setMode('register')} />
          : <RegisterForm onSwitch={() => setMode('login')} />}
      </div>
    </section>
  );
};
