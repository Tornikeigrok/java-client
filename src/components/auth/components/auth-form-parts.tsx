import { useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import type { UseFormRegisterReturn } from 'react-hook-form';
import { BRAND_NAME } from '@/components/landing/constants/landing-header-constants';
import { INPUT, enter } from '../utils/auth-form-utils';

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

export function FormHeading({ eyebrow, title, accent, body, compact = false }:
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
        className={`${INPUT} pr-14`}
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
