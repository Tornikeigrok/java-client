import { useState, type ComponentProps, type ReactNode } from 'react';
import { Link } from 'react-router';
import type { UseFormRegisterReturn } from 'react-hook-form';
import { BRAND_NAME } from '@/components/landing/constants/landing-header-constants';
import { GOOGLE_SIGN_IN } from '../constants/auth-constants';
import { FIELD, ROW, ROW_INPUT, ROW_LABEL, enter, errorProps } from '../utils/auth-form-utils';

export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <main className='bg-[#FBFAF7] lg:h-dvh lg:p-4'>
      <div className='relative isolate flex min-h-dvh flex-col overflow-hidden lg:h-full lg:min-h-0 lg:flex-row lg:rounded-[28px] lg:bg-[#F1ECE3] lg:p-3'>
        {children}
      </div>
    </main>
  );
}

export function AuthPanel({ children }: { children: ReactNode }) {
  return (
    <section className='flex flex-1 flex-col bg-[#FBFAF7] lg:shadow-[0_12px_40px_-16px_rgba(28,26,23,0.16)] px-6 sm:px-10 lg:min-w-0 lg:overflow-y-auto lg:rounded-[18px] lg:py-4'>
      <div className='flex items-center justify-between pt-5 lg:-mr-5 lg:justify-end lg:pt-0'>
        <Link to='/' className='inline-flex items-baseline gap-1 lg:hidden' aria-label={`${BRAND_NAME} home`}>
          <span className='font-serif text-[28px] leading-none tracking-tight text-[#1C1A17]'>
            Dwell<em className='text-[#5E6E4F]'>ody</em>
          </span>
          <span className='size-1.5 rounded-full bg-[#5E6E4F]' />
        </Link>
        <Link to='/' className='group -mr-4 inline-flex h-10 items-center gap-2 rounded-full px-4 text-[14px] text-[#4A463F] transition-colors outline-none hover:text-[#1C1A17] focus-visible:ring-2 focus-visible:ring-[#5E6E4F] lg:mr-0 lg:hover:bg-[#F1ECE3]'>
          <svg viewBox='0 0 24 24' className='size-4 transition-transform duration-300 group-hover:-translate-x-0.5' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
            <path d='M19 12H5M11 18l-6-6 6-6' />
          </svg>
          Back to site
        </Link>
      </div>

      <div className='mx-auto flex w-full max-w-[360px] flex-1 flex-col justify-center py-8 lg:py-6'>
        {children}
      </div>
    </section>
  );
}

// compact: for longer titles and fuller forms.
export function FormHeading({ eyebrow, title, accent, body, compact = false }:
    { eyebrow: string; title: string; accent: string; body: string; compact?: boolean }) {
  return (
    <>
      <p className='text-[12px] font-semibold tracking-[0.18em] text-[#5E6E4F] uppercase motion-safe:animate-item-in' style={enter(0)}>{eyebrow}</p>
      <h1
        className={`mt-3 leading-[0.95] font-medium tracking-[-0.045em] text-[#1C1A17] motion-safe:animate-item-in ${
          compact ? 'text-[38px] sm:text-[42px]' : 'text-[48px] sm:text-[56px] short:text-[52px]'
        }`}
        style={enter(1)}
      >
        {title} <em className='font-serif font-normal tracking-[-0.01em] text-[#5E6E4F]'>{accent}</em>
      </h1>
      <p className='mt-3 max-w-sm text-[15px] leading-relaxed text-pretty text-[#4A463F] motion-safe:animate-item-in' style={enter(2)}>
        {body}
      </p>
    </>
  );
}

// A label and its input in one rounded box, with the error under it. The hint's id is `${id}-hint`.
export function Field({ id, label, hint, error, step, children }:
    { id: string; label: string; hint?: string; error?: string; step: number; children: ReactNode }) {
  return (
    <div className={`${FIELD} min-w-0`} style={enter(step)}>
      <div className={ROW}>
        <div className='flex items-baseline justify-between gap-4'>
          <label htmlFor={id} className={ROW_LABEL}>{label}</label>
          {hint && <span id={`${id}-hint`} className='text-[13px] text-[#7A7368]'>{hint}</span>}
        </div>
        {children}
      </div>
      <FieldError id={`${id}-error`} message={error} />
    </div>
  );
}

export function TextInput({ id, error, className = '', ...input }: { id: string; error?: string } & ComponentProps<'input'>) {
  return <input type='text' {...input} {...errorProps(`${id}-error`, error)} id={id} className={`${ROW_INPUT} ${className}`} />;
}

// The tick appears once the browser reads the email as complete.
export function EmailInput(props: { id: string; error?: string } & UseFormRegisterReturn) {
  return (
    <div className='relative'>
      <TextInput {...props} type='email' autoComplete='email' placeholder='you@example.com' className='pr-8' />
      <svg
        viewBox='0 0 24 24'
        className='pointer-events-none absolute top-1/2 right-0 size-[18px] -translate-y-1/2 scale-75 text-[#5E6E4F] opacity-0 transition-[opacity,scale] duration-300 peer-[:valid:not(:placeholder-shown,[aria-invalid=true])]:scale-100 peer-[:valid:not(:placeholder-shown,[aria-invalid=true])]:opacity-100'
        fill='none' stroke='currentColor' strokeWidth='1.8' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'
      >
        <path d='m5 12.5 4.5 4.5L19 7.5' />
      </svg>
    </div>
  );
}

export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return <p id={id} role='alert' className='text-[13px] text-[#B4432F]'>{message}</p>;
}

export function FormAlert({ message }: { message?: string | null }) {
  if (!message) return null;
  return (
    <div
      role='alert'
      className='flex items-start gap-3 rounded-2xl border border-[#B4432F]/20 bg-[#B4432F]/[0.06] px-4 py-3.5 text-[14px] leading-snug text-[#8A3324] motion-safe:animate-item-in'
    >
      <svg viewBox='0 0 24 24' className='mt-px size-[18px] shrink-0 text-[#B4432F]' fill='none' stroke='currentColor' strokeWidth='1.8' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
        <circle cx='12' cy='12' r='9' />
        <path d='M12 7.5v5M12 16.25v.01' />
      </svg>
      <p>{message}</p>
    </div>
  );
}

export function PasswordInput({ id, autoComplete, describedBy, error, ...field }:
    { id: string; autoComplete: string; describedBy?: string; error?: string } & UseFormRegisterReturn) {
  const errorId = `${id}-error`;
  const [visible, setVisible] = useState(false);
  return (
    <div className='relative'>
      <input
        {...field}
        id={id}
        type={visible ? 'text' : 'password'}
        autoComplete={autoComplete}
        placeholder='••••••••'
        aria-invalid={!!error}
        aria-describedby={[describedBy, error && errorId].filter(Boolean).join(' ') || undefined}
        className={`${ROW_INPUT} pr-10`}
      />
      <button
        type='button'
        aria-label='Show password'
        aria-pressed={visible}
        onClick={() => setVisible(!visible)}
        className='absolute top-1/2 right-2 grid size-10 -translate-y-1/2 place-items-center rounded-xl text-[#7A7368] transition-colors hover:bg-[#E6E1D8] hover:text-[#1C1A17] aria-pressed:text-[#5E6E4F] focus-visible:ring-2 focus-visible:ring-[#5E6E4F] focus-visible:outline-none'
      >
        <svg viewBox='0 0 24 24' className='size-[18px]' fill='none' stroke='currentColor' strokeWidth='1.8' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
          <path d='M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z' />
          <circle cx='12' cy='12' r='3' />
        </svg>
      </button>
    </div>
  );
}

export function SubmitButton({ label, pendingLabel, pending, step }:
    { label: string; pendingLabel: string; pending: boolean; step: number }) {
  return (
    <button
      type='submit'
      disabled={pending}
      aria-busy={pending}
      className='group mt-3 flex h-12 w-full cursor-pointer items-center justify-between rounded-full bg-[#1C1A17] pr-1.5 pl-5 text-[15px] font-medium text-[#FBFAF7] transition-[background-color,scale] duration-300 hover:bg-[#2E2B26] active:scale-[0.98] focus-visible:ring-4 focus-visible:ring-[#5E6E4F]/30 focus-visible:outline-none disabled:cursor-wait disabled:bg-[#2E2B26] motion-safe:animate-item-in'
      style={enter(step)}
    >
      {pending ? pendingLabel : label}
      <span className='grid size-9 place-items-center overflow-hidden rounded-full bg-[#FBFAF7] text-[#1C1A17]'>
        {pending ? (
          <svg viewBox='0 0 24 24' className='size-4 motion-safe:animate-spin' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' aria-hidden='true'>
            <path d='M21 12a9 9 0 1 1-9-9' />
          </svg>
        ) : (
          <svg viewBox='0 0 24 24' className='size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-rotate-45' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
            <path d='M5 12h14M13 6l6 6-6 6' />
          </svg>
        )}
      </span>
    </button>
  );
}

export function GoogleButton({ onClick, pending, step }: { onClick: () => void; pending: boolean; step: number }) {
  return (
    <button
      type='button'
      onClick={onClick}
      disabled={pending}
      aria-busy={pending}
      className='mt-7 flex h-12 w-full cursor-pointer items-center justify-center gap-3 rounded-full border border-[#1C1A17]/20 bg-white text-[15px] font-medium text-[#1C1A17] transition-[background-color,border-color,box-shadow,scale] duration-300 outline-none hover:border-[#1C1A17]/40 hover:shadow-[0_6px_20px_-10px_rgba(28,26,23,0.35)] active:scale-[0.98] focus-visible:ring-4 focus-visible:ring-[#5E6E4F]/30 disabled:cursor-wait disabled:bg-[#F1ECE3] motion-safe:animate-item-in short:mt-5'
      style={enter(step)}
    >
      {pending ? (
        <svg viewBox='0 0 24 24' className='size-[18px] motion-safe:animate-spin' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' aria-hidden='true'>
          <path d='M21 12a9 9 0 1 1-9-9' />
        </svg>
      ) : (
        <svg viewBox='0 0 48 48' className='size-[18px]' aria-hidden='true'>
          <path fill='#EA4335' d='M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z' />
          <path fill='#4285F4' d='M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z' />
          <path fill='#FBBC05' d='M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z' />
          <path fill='#34A853' d='M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z' />
        </svg>
      )}
      {pending ? GOOGLE_SIGN_IN.pending : GOOGLE_SIGN_IN.label}
    </button>
  );
}

export function OrDivider({ step }: { step: number }) {
  return (
    <div className='my-5 flex items-center gap-4 text-[13px] text-[#7A7368] motion-safe:animate-item-in short:my-3' style={enter(step)}>
      <span className='h-px flex-1 bg-[#1C1A17]/12' />
      {GOOGLE_SIGN_IN.divider}
      <span className='h-px flex-1 bg-[#1C1A17]/12' />
    </div>
  );
}
