import type { ComponentProps } from 'react';
import { FieldError } from '@/components/auth/components/auth-form-parts';
import { errorProps } from '@/components/auth/utils/auth-form-utils';
import { CheckIcon } from '@/components/dashboard/utils/dashboard-header-shared-components';

const ICONS = {
  name: 'M8.500 8a3.500 3.500 0 1 0 7 0 3.500 3.500 0 1 0-7 0M5 20c.5-4 3.300-6 7-6s6.500 2 7 6',
  from: 'M4 6h16v12H4zM4 7l8 6 8-6',
  zip: 'M12 21c-4-4.500-6-7.800-6-11a6 6 0 1 1 12 0c0 3.200-2 6.500-6 11M10 10a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
  phone: 'M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1M11 18h2',
};

type DetailFieldProps = { name: keyof typeof ICONS; label: string; hint?: string; error?: string; done: boolean } & ComponentProps<'input'>;

export function DetailField({ label, hint, error, done, className = '', ...input }: DetailFieldProps) {
  const id = `visitor-${input.name}`;
  return (
    <div className={`flex min-w-0 flex-col gap-2 ${className}`}>
      <div className='relative'>
        <input
          type='text'
          {...input}
          {...errorProps(`${id}-error`, error)}
          id={id}
          placeholder=' '
          className='peer block h-15 w-full rounded-2xl border border-[#1C1A17]/20 bg-white pt-5 pr-3 pl-12 text-[16px] tracking-[-0.01em] text-[#1C1A17] caret-[#4E5D41] shadow-[0_1px_2px_rgba(28,26,23,0.05)] outline-none transition-[border-color,box-shadow] duration-300 hover:border-[#1C1A17]/40 focus:border-[#4E5D41] focus:shadow-[0_0_0_4px_rgba(94,110,79,0.16)] aria-invalid:border-[#B4432F] aria-invalid:focus:shadow-[0_0_0_4px_rgba(180,67,47,0.12)] autofill:shadow-[inset_0_0_0_100px_#fff] max-[359px]:pl-3.5'
        />
        <svg
          viewBox='0 0 24 24'
          className='pointer-events-none absolute top-1/2 left-3.5 size-5.5 -translate-y-1/2 text-[#8A8477] transition-colors duration-300 peer-focus:text-[#4E5D41] peer-[:not(:placeholder-shown)]:text-[#4E5D41] peer-aria-invalid:text-[#B4432F] max-[359px]:hidden'
          fill='none' stroke='currentColor' strokeWidth='1.5' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'
        >
          <path d={ICONS[input.name]} />
        </svg>
        <label
          htmlFor={id}
          className='pointer-events-none absolute top-4.5 left-12 origin-left -translate-y-2.5 scale-[0.8] text-[16px] leading-6 tracking-[-0.01em] whitespace-nowrap text-[#4A463F] transition-[translate,scale,color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none peer-focus:text-[#4E5D41] peer-[:placeholder-shown:not(:focus,:autofill)]:translate-y-0 peer-[:placeholder-shown:not(:focus,:autofill)]:scale-100 max-[359px]:left-3.5'
        >
          {label} {hint && <span className='text-[#6B655B]'>{hint}</span>}
        </label>
        <span
          aria-hidden='true'
          className={`pointer-events-none absolute top-2.5 right-2.5 grid size-4.5 place-items-center rounded-full bg-[#4E5D41] text-white transition-[opacity,scale] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${done ? '' : 'scale-50 opacity-0'}`}
        >
          <CheckIcon className='size-3' />
        </span>
      </div>
      <FieldError id={`${id}-error`} message={error} />
    </div>
  );
}
