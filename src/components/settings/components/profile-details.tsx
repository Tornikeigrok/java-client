import type { SignInResponse } from '@/components/auth/hooks/use-login';
import { PROFILE_FIELDS } from '../constants/settings-constants';

export function ProfileDetails({ user }: { user: SignInResponse }) {
  return (
    <dl className='grid gap-x-8 gap-y-5 sm:grid-cols-2'>
      {PROFILE_FIELDS.map((field) => (
        <div key={field.key} className={`group relative border-b border-[#1C1A17]/12 pb-2.5 ${field.key === 'email' ? 'sm:col-span-2' : ''}`}>
          <dt className='text-[11px] font-medium tracking-[0.2em] text-[#7A7368] uppercase'>{field.label}</dt>
          <dd className='mt-1.5 truncate text-[17px] font-medium tracking-[-0.01em] text-[#1C1A17]'>{user[field.key]}</dd>
          <span
            aria-hidden='true'
            className='absolute -bottom-px left-0 h-px w-full origin-left scale-x-0 bg-[#5E6E4F] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100'
          />
        </div>
      ))}
    </dl>
  );
}
