import type { ReactNode } from 'react';
import { Link } from 'react-router';

// The site's primary CTA: rounded pill with an arrow disc that tilts up on hover. `dark` sits on light surfaces
// (header), `light` on dark ones (hero tagline strip), so the two read as the same button.
const TONES = {
  dark: { pill: 'bg-[#1C1A17] text-[#FBFAF7] hover:bg-[#2E2B26]', disc: 'bg-[#FBFAF7] text-[#1C1A17]' },
  light: { pill: 'bg-[#FBFAF7] text-[#1C1A17] hover:bg-[#EDE9E1]', disc: 'bg-[#1C1A17] text-[#FBFAF7]' },
};

export function ArrowPillLink({ to, tone = 'dark', children }: { to: string; tone?: keyof typeof TONES; children: ReactNode }) {
  const t = TONES[tone];
  return (
    <Link
      to={to}
      className={`group inline-flex h-11 items-center gap-3 rounded-full pr-1.5 pl-5 text-[14px] font-medium transition-[background-color,transform] duration-300 active:scale-[0.97] ${t.pill}`}
    >
      {children}
      <span className={`grid size-8 place-items-center overflow-hidden rounded-full ${t.disc}`}>
        <svg
          viewBox='0 0 24 24'
          className='size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-rotate-45'
          fill='none'
          stroke='currentColor'
          strokeWidth='2'
          strokeLinecap='round'
          strokeLinejoin='round'
          aria-hidden='true'
        >
          <path d='M5 12h14M13 6l6 6-6 6' />
        </svg>
      </span>
    </Link>
  );
}
