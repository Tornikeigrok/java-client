import type { SignInResponse } from '@/components/auth/hooks/use-login';
import { SETTINGS_HEADING } from '../constants/settings-constants';
import { enter } from '../utils/settings-utils';

export function SettingsHero({ user }: { user: SignInResponse }) {
  const initials = `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase();
  return (
    <div className='group flex items-end gap-6 sm:gap-8'>
      <div className='relative shrink-0 motion-safe:animate-item-in'>
        <span aria-hidden='true' className='absolute -inset-y-5 left-1/2 w-px origin-top bg-[#5E6E4F]/35 motion-safe:animate-rule-y' style={enter(1)} />
        <span aria-hidden='true' className='absolute -inset-x-5 top-1/2 h-px origin-left bg-[#5E6E4F]/35 motion-safe:animate-rule-x' style={enter(1)} />
        <div className='relative grid size-20 place-items-center border border-[#5E6E4F]/60 bg-[#FBFAF7] sm:size-24'>
          <span
            aria-hidden='true'
            className='absolute inset-2 border border-[#5E6E4F]/25 transition-[inset] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:inset-1'
          />
          <span
            aria-hidden='true'
            className='text-[28px] font-light tracking-[-0.04em] text-[#5E6E4F] transition-[letter-spacing] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:tracking-[0.04em] sm:text-[34px]'
          >
            {initials}
          </span>
        </div>
      </div>

      <div className='min-w-0 motion-safe:animate-item-in' style={enter(1)}>
        <p className='text-[11px] font-medium tracking-[0.24em] text-[#7A7368] uppercase'>{SETTINGS_HEADING.eyebrow}</p>
        <h1 id='settings-title' className='mt-2 text-[40px] leading-[0.9] font-semibold tracking-[-0.055em] text-[#1C1A17] sm:text-[56px]'>
          {SETTINGS_HEADING.title} {SETTINGS_HEADING.accent}
          <span className='text-[#5E6E4F]'>.</span>
        </h1>
      </div>
    </div>
  );
}
