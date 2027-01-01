import type { ComponentProps } from 'react';
import { FieldError } from '@/components/auth/components/auth-form-parts';
import { errorProps } from '@/components/auth/utils/auth-form-utils';
import { CheckIcon } from '@/components/dashboard/utils/dashboard-header-shared-components';
import { INPUT_BOX } from '../utils/contact-utils';

type DetailFieldProps = { label: string; hint?: string; error?: string; done: boolean } & ComponentProps<'input'>;

export function DetailField({ label, hint, error, done, ...input }: DetailFieldProps) {
  const id = `visitor-${input.name}`;
  return (
    <div className='flex min-w-0 flex-col gap-2.5'>
      <div className={INPUT_BOX}>
        <input
          type='text'
          {...input}
          {...errorProps(`${id}-error`, error)}
          id={id}
          placeholder=' '
          className='peer block h-16 w-full bg-transparent pt-5.5 pr-11 pl-4 text-[17px] tracking-[-0.015em] text-[#1C1A17] caret-[#4E5D41] outline-none autofill:shadow-[inset_0_0_0_100px_#F5F2EB] focus:autofill:shadow-[inset_0_0_0_100px_#fff]'
        />
        <label
          htmlFor={id}
          className='pointer-events-none absolute top-5 left-4 origin-left -translate-y-2.5 scale-[0.78] text-[17px] leading-6 tracking-[-0.015em] whitespace-nowrap text-[#4E5D41] transition-[translate,scale,color] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none peer-[:placeholder-shown:not(:focus,:autofill)]:translate-y-0 peer-[:placeholder-shown:not(:focus,:autofill)]:scale-100 peer-[:placeholder-shown:not(:focus,:autofill)]:text-[#1C1A17]'
        >
          {label} {hint && <span className='text-[#6B655B]'>{hint}</span>}
        </label>
        <span
          aria-hidden='true'
          className={`pointer-events-none absolute top-1/2 right-4 grid -translate-y-1/2 size-4.5 place-items-center rounded-full bg-[#4E5D41] text-white transition-[opacity,scale] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${done ? '' : 'scale-50 opacity-0'}`}
        >
          <CheckIcon className='size-3' />
        </span>
      </div>
      <FieldError id={`${id}-error`} message={error} />
    </div>
  );
}
