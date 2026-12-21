import { Link } from "react-router";
import type { SignInResponse } from "@/components/auth/hooks/use-login";
import { BRAND_NAME } from "@/components/landing/constants/landing-header-constants";
import { DASHBOARD_HOME_ROUTE, GREETINGS } from "../constants/dashboard-header-constants";

export function getGreeting(hour = new Date().getHours()) {
  return GREETINGS.find((g) => hour < g.until)?.text ?? GREETINGS[0].text;
}

// Floating pill surface shared by desktop and mobile; shadow deepens once scrolled.
export function headerSurfaceClass(scrolled: boolean) {
  return `border bg-[#FDFCFA]/90 backdrop-blur-xl transition-shadow duration-500 ${
    scrolled
      ? 'border-[#E6E1D8] shadow-[0_12px_40px_-12px_rgba(28,26,23,0.18)]'
      : 'border-[#E6E1D8]/70 shadow-[0_4px_20px_-12px_rgba(28,26,23,0.12)]'
  }`;
}

export function BrandLogo({ className = 'text-[28px]' }: { className?: string }) {
  return (
    <Link to={DASHBOARD_HOME_ROUTE} className='group flex items-baseline gap-1.5' aria-label={`${BRAND_NAME} dashboard`}>
      <span className={`font-['Instrument_Serif'] leading-none tracking-tight text-[#1C1A17] ${className}`}>
        Tidy<em className='text-[#5E6E4F]'>haus</em>
      </span>
      <span className='size-1.5 rounded-full bg-[#5E6E4F] transition-transform duration-300 group-hover:scale-150' />
    </Link>
  );
}

// Initials disc. The corner dot mirrors email verification: olive = verified, amber = pending.
export function UserAvatar({ user, className = 'size-9 text-[13px]' }: { user: SignInResponse; className?: string }) {
  const initials = `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase();
  return (
    <span aria-hidden='true' className={`relative grid shrink-0 place-items-center rounded-full bg-[#5E6E4F] font-medium tracking-wide text-[#FBFAF7] ${className}`}>
      {initials}
      <span className={`absolute right-0 bottom-0 size-2.5 rounded-full ring-2 ring-[#FDFCFA] ${user.verified ? 'bg-[#8FA67A]' : 'bg-[#C9963F]'}`} />
    </span>
  );
}

// Top block of the account menu: time-aware greeting, email and verification state.
export function AccountSummary({ user }: { user: SignInResponse }) {
  return (
    <div className='flex items-center gap-3 px-3 pt-2 pb-3'>
      <UserAvatar user={user} className='size-11 text-[15px]' />
      <div className='flex min-w-0 flex-col gap-1'>
        <span className="font-['Instrument_Serif'] text-[22px] leading-none text-[#1C1A17]">
          {getGreeting()}, <em className='text-[#5E6E4F]'>{user.firstName}</em>
        </span>
        <span className='truncate text-[13px] text-[#7A7368]'>{user.email}</span>
        <span
          className={`inline-flex w-fit items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium tracking-wide ${
            user.verified ? 'bg-[#5E6E4F]/10 text-[#5E6E4F]' : 'bg-[#C9963F]/12 text-[#9A6F25]'
          }`}
        >
          <span className={`size-1.5 rounded-full ${user.verified ? 'bg-[#5E6E4F]' : 'bg-[#C9963F]'}`} />
          {user.verified ? 'Verified account' : 'Email not verified'}
        </span>
      </div>
    </div>
  );
}

const ICON_PROPS = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
} as const;

export const ArrowIcon = ({ className = 'size-4' }: { className?: string }) => (
  <svg {...ICON_PROPS} className={className}><path d='M5 12h14M13 6l6 6-6 6' /></svg>
);

export const ChevronIcon = ({ className = 'size-4' }: { className?: string }) => (
  <svg {...ICON_PROPS} className={className}><path d='m6 9 6 6 6-6' /></svg>
);

export const LogoutIcon = ({ className = 'size-4' }: { className?: string }) => (
  <svg {...ICON_PROPS} className={className}><path d='M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l5-5-5-5M15 12H3' /></svg>
);
