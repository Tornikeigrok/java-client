import { useState } from 'react';
import { Link } from 'react-router';
import { BRAND_NAME } from '@/components/landing/constants/landing-header-constants';
import { LOGIN_RIGHT, AUTH_STAGGER_MS, REGISTER_RIGHT, type AuthMode } from './constants/auth-constants';
import { useLogin, useRegister } from './hooks/use-login';
import { loginValidation, registerValidation } from '@/lib/utils/input-validation';
import { zodResolver } from "@hookform/resolvers/zod";
import type { ZodType } from 'zod';
import { useForm, type FieldValues, type UseFormRegisterReturn } from "react-hook-form";
import { toast } from 'sonner';

const SERIF = "font-['Instrument_Serif']";
const INPUT =
  'h-13 w-full rounded-2xl border border-[#E6E1D8] bg-[#FDFCFA] px-4 text-[16px] text-[#1C1A17] placeholder:text-[#A39C90] outline-none transition-[border-color,box-shadow] duration-200 hover:border-[#1C1A17]/25 focus:border-[#5E6E4F] focus:ring-4 focus:ring-[#5E6E4F]/15 aria-invalid:border-[#B4432F] aria-invalid:focus:border-[#B4432F] aria-invalid:focus:ring-[#B4432F]/15';
const LABEL = 'text-[14px] font-medium text-[#1C1A17]';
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
      <p className='text-[13px] font-semibold tracking-[0.18em] text-[#3E4A34] uppercase motion-safe:animate-item-in' style={enter(0)}>
        {eyebrow}
      </p>
      <h1
        className={`${SERIF} leading-[0.95] tracking-[-0.02em] text-[#1C1A17] motion-safe:animate-item-in ${
          compact ? 'mt-3 text-[48px] sm:text-[52px]' : 'mt-4 text-[56px] sm:text-[64px]'
        }`}
        style={enter(1)}
      >
        {title} <em className='text-[#5E6E4F]'>{accent}</em>.
      </h1>
      <p className={`${compact ? 'mt-3' : 'mt-4'} text-[16px] leading-relaxed text-[#4A463F] motion-safe:animate-item-in`} style={enter(2)}>
        {body}
      </p>
    </>
  );
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return <p id={id} role='alert' className='text-[13px] text-[#B4432F]'>{message}</p>;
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
        className='absolute top-1/2 right-2 grid size-10 -translate-y-1/2 place-items-center rounded-xl text-[#7A7368] transition-colors hover:bg-[#F3F0E9] hover:text-[#1C1A17] focus-visible:ring-2 focus-visible:ring-[#5E6E4F] focus-visible:outline-none'
      >
        <svg viewBox='0 0 24 24' className='size-[18px]' fill='none' stroke='currentColor' strokeWidth='1.8' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
          <path d='M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z' />
          <circle cx='12' cy='12' r='3' />
        </svg>
      </button>
    </div>
  );
}

function SubmitButton({ label, step }: { label: string; step: number }) {
  return (
    <button
      type='submit'
      className='group mt-3 inline-flex h-14 w-full items-center justify-between rounded-full bg-[#1C1A17] pr-2 pl-7 text-[16px] font-medium text-[#FBFAF7] transition-colors hover:bg-[#2E2B26] focus-visible:ring-4 focus-visible:ring-[#5E6E4F]/30 focus-visible:outline-none motion-safe:animate-item-in'
      style={enter(step)}
    >
      {label}
      <span className='grid size-10 place-items-center rounded-full bg-[#FBFAF7] text-[#1C1A17]'>
        <svg viewBox='0 0 24 24' className='size-4 transition-transform duration-300 group-hover:-rotate-45' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
          <path d='M5 12h14M13 6l6 6-6 6' />
        </svg>
      </span>
    </button>
  );
}

function SwitchPrompt({ text, action, onClick, step }: 
    { text: string; action: string; onClick: () => void; step: number }) {
  return (
    <p className='mt-4 border-t border-[#E6E1D8] pt-6 text-center text-[14px] text-[#7A7368] motion-safe:animate-item-in' style={enter(step)}>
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
  const { mutate, isPending, isSuccess, isError } = useLogin();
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

        <SubmitButton label={LOGIN_RIGHT.submit} step={5} />
      </form>

      <SwitchPrompt text={LOGIN_RIGHT.newHere} action={LOGIN_RIGHT.newHereLink} onClick={onSwitch} step={6} />
    </>
  );
}

function RegisterForm({ onSwitch }: { onSwitch: () => void }) {
  const { mutate } = useRegister();
  const { register, onSubmit, errors } = useAuthForm(registerValidation, mutate);

  return (
    <>
      <FormHeading {...REGISTER_RIGHT} compact />

      <form noValidate onSubmit={onSubmit} className='mt-7 flex flex-col gap-4'>
        <div className={FIELD} style={enter(3)}>
          <label htmlFor='register-name' className={LABEL}>Full name</label>
          <input
            {...register('fullName')}
            {...errorProps('register-name-error', errors.fullName?.message)}
            id='register-name' type='text' autoComplete='name' placeholder='Jane Doe' className={INPUT} />
          <FieldError id='register-name-error' message={errors.fullName?.message} />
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

        <SubmitButton label={REGISTER_RIGHT.submit} step={6} />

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
