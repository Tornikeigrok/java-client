import { useState, type ComponentProps, type ReactNode } from 'react';
import { Link } from 'react-router';
import type { UseFormRegisterReturn } from 'react-hook-form';
import { BRAND_NAME } from '@/components/landing/constants/landing-header-constants';
import { FIELD, ROW, ROW_INPUT, ROW_LABEL, enter, errorProps } from '../utils/auth-form-utils';

const SERIF = 'font-serif';

// The form side of every auth page: top bar plus a centered column.
export function AuthPanel({ children }: { children: ReactNode }) {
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

      <div className='mx-auto flex w-full max-w-[380px] flex-1 flex-col justify-center py-8'>
        {children}
      </div>
    </section>
  );
}

// Clips a word while it rises into view. The padding leaves room for descenders and the italic's overhang.
const CLIP = '-mx-[0.06em] inline-block overflow-hidden px-[0.06em] pb-[0.18em] align-bottom';

// compact: for longer titles and fuller forms.
export function FormHeading({ eyebrow, title, accent, body, compact = false }:
    { eyebrow: string; title: string; accent: string; body: string; compact?: boolean }) {
  return (
    <>
      <p className='text-[15px] text-[#5E6E4F] motion-safe:animate-item-in' style={enter(0)}>{eyebrow}</p>
      <h1
        className={`mt-3 font-serif leading-[0.95] tracking-[-0.025em] text-[#1C1A17] ${
          compact ? 'text-[48px] sm:text-[56px] short:text-[48px]' : 'text-[76px] sm:text-[96px] short:text-[76px]'
        }`}
      >
        <span className={CLIP}>
          <span className='block motion-safe:animate-rise-in' style={enter(1)}>{title}</span>
        </span>{' '}
        <em className={`${CLIP} text-[#5E6E4F]`}>
          <span className='block motion-safe:animate-rise-in' style={enter(2)}>{accent}</span>
        </em>
      </h1>
      <p className='mt-1 max-w-sm text-[16px] leading-relaxed text-pretty text-[#4A463F] motion-safe:animate-item-in' style={enter(3)}>
        {body}
      </p>
    </>
  );
}

// A label and its input on one line, with the error under it. The hint's id is `${id}-hint`.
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
      className='group mt-4 flex h-14 w-full cursor-pointer items-center justify-between rounded-xl bg-[#1C1A17] px-5 text-[16px] font-medium text-[#FBFAF7] transition-[background-color,scale] duration-300 hover:bg-[#2E2B26] active:scale-[0.98] focus-visible:ring-4 focus-visible:ring-[#5E6E4F]/30 focus-visible:outline-none disabled:cursor-wait disabled:bg-[#2E2B26] motion-safe:animate-item-in'
      style={enter(step)}
    >
      {pending ? pendingLabel : label}
      {pending ? (
        <svg viewBox='0 0 24 24' className='size-4 motion-safe:animate-spin' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' aria-hidden='true'>
          <path d='M21 12a9 9 0 1 1-9-9' />
        </svg>
      ) : (
        <svg viewBox='0 0 24 24' className='size-4 transition-transform duration-300 group-hover:-rotate-45' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
          <path d='M5 12h14M13 6l6 6-6 6' />
        </svg>
      )}
    </button>
  );
}
