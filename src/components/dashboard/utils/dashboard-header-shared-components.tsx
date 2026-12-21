import { useLayoutEffect, useRef, useState, type FocusEvent, type ReactElement } from "react";
import { Link, NavLink, useLocation } from "react-router";
import type { SignInResponse } from "@/components/auth/hooks/use-login";
import { BRAND_NAME } from "@/components/landing/constants/landing-header-constants";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/ui/radix-dropdown";
import {
  BOOK_VISIT_LINK,
  BOOK_VISIT_ROUTE,
  DASHBOARD_HOME_ROUTE,
  GREETINGS,
  accountMenuLinks,
  dashboardNavLinks,
} from "../constants/dashboard-header-constants";

export function getGreeting(hour = new Date().getHours()) {
  return GREETINGS.find((g) => hour < g.until)?.text ?? GREETINGS[0].text;
}

// Edge-to-edge bar: clear at the top, frosted glass once scrolled, slides away while scrolling down.
export function headerBarClass(scrolled: boolean, hidden: boolean) {
  return `sticky top-0 z-50 transition-[transform,background-color,backdrop-filter] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]
    after:pointer-events-none after:absolute after:inset-x-0 after:bottom-0 after:h-px after:bg-linear-to-r after:from-transparent after:via-[#E6E1D8] after:to-transparent
    ${scrolled ? 'bg-[#FBFAF7]/75 backdrop-blur-xl backdrop-saturate-150' : 'bg-transparent'}
    ${hidden ? '-translate-y-full' : 'translate-y-0'}`;
}

export function BrandLogo({ className = 'text-[26px]' }: { className?: string }) {
  return (
    <Link to={DASHBOARD_HOME_ROUTE} className='group flex w-fit items-baseline gap-1.5' aria-label={`${BRAND_NAME} dashboard`}>
      <span className={`font-['Instrument_Serif'] leading-none tracking-tight text-[#1C1A17] ${className}`}>
        Tidy<em className='text-[#5E6E4F]'>haus</em>
      </span>
      <span className='size-1.5 rounded-full bg-[#5E6E4F] transition-transform duration-300 group-hover:scale-150' />
    </Link>
  );
}

type Slot = { left: number; width: number };

/**
 * Nav with two gliding layers: a soft highlight that follows the cursor from link to link,
 * and an olive marker that travels to the active page on navigation. Plain CSS transitions, no animation library.
 */
export function GlideNav() {
  const { pathname } = useLocation();
  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const [active, setActive] = useState<Slot | null>(null);
  const [hover, setHover] = useState<Slot | null>(null);
  const [hovering, setHovering] = useState(false);

  // Measure after layout so the marker lands under the active link before paint, without a flash.
  useLayoutEffect(() => {
    const el = linkRefs.current[dashboardNavLinks.findIndex((link) => link.to === pathname)];
    setActive(el ? { left: el.offsetLeft, width: el.offsetWidth } : null);
  }, [pathname]);

  const slotOf = (el: HTMLElement): Slot => ({ left: el.offsetLeft, width: el.offsetWidth });

  return (
    <nav aria-label='Dashboard' className='relative flex items-center' onMouseLeave={() => setHovering(false)}>
      {/* Cursor highlight. It keeps its last position while hidden, so the next hover glides in from there. */}
      <span
        aria-hidden='true'
        className={`absolute inset-y-0 rounded-full bg-[#1C1A17]/[0.05] transition-[transform,width,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          hovering ? 'opacity-100' : 'opacity-0'
        }`}
        style={{ width: hover?.width ?? 0, transform: `translateX(${hover?.left ?? 0}px)` }}
      />
      {/* Active page marker */}
      <span
        aria-hidden='true'
        className={`absolute -bottom-1.5 h-[3px] w-4 rounded-full bg-[#5E6E4F] transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          active ? 'opacity-100' : 'opacity-0'
        }`}
        style={{ transform: `translateX(${active ? active.left + active.width / 2 - 8 : 0}px)` }}
      />

      {dashboardNavLinks.map((link, i) => (
        <NavLink
          key={link.to}
          ref={(el) => { linkRefs.current[i] = el; }}
          to={link.to}
          end={link.to === DASHBOARD_HOME_ROUTE}
          onMouseEnter={(e) => { setHover(slotOf(e.currentTarget)); setHovering(true); }}
          onFocus={(e) => { setHover(slotOf(e.currentTarget)); setHovering(true); }}
          onBlur={() => setHovering(false)}
          className='relative rounded-full px-4 py-2 text-[14px] text-[#7A7368] transition-colors duration-300 outline-none hover:text-[#1C1A17] focus-visible:text-[#1C1A17] aria-[current=page]:text-[#1C1A17]'
        >
          {link.label}
        </NavLink>
      ))}
    </nav>
  );
}

// Initials disc. The corner dot mirrors email verification: olive = verified, amber = pending.
export function UserAvatar({ user, className = 'size-9 text-[13px]' }: { user: SignInResponse; className?: string }) {
  const initials = `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase();
  return (
    <span aria-hidden='true' className={`relative grid shrink-0 place-items-center rounded-full bg-linear-to-br from-[#6F8160] to-[#4E5D41] font-medium tracking-wide text-[#FBFAF7] ${className}`}>
      {initials}
      <span className={`absolute right-0 bottom-0 size-2.5 rounded-full ring-2 ring-[#FBFAF7] ${user.verified ? 'bg-[#8FA67A]' : 'bg-[#C9963F]'}`} />
    </span>
  );
}

// Header card of the account menu: a soft olive glow behind the avatar, name, email and verification state.
function AccountCard({ user }: { user: SignInResponse }) {
  return (
    <div className='relative overflow-hidden rounded-[18px] border border-[#E6E1D8]/80 bg-[#F4F1EA] p-4'>
      <span aria-hidden='true' className='pointer-events-none absolute -top-12 -right-10 size-36 rounded-full bg-[#8FA67A]/30 blur-2xl' />
      <span aria-hidden='true' className='pointer-events-none absolute -bottom-16 -left-8 size-32 rounded-full bg-[#E8D9BE]/70 blur-2xl' />

      <div className='relative flex items-center gap-3'>
        <UserAvatar user={user} className='size-12 text-[15px] shadow-[0_6px_16px_-6px_rgba(78,93,65,0.6)]' />
        <div className='flex min-w-0 flex-col'>
          <span className='text-[11px] font-medium tracking-[0.14em] text-[#7A7368] uppercase'>{getGreeting()}</span>
          <span className='truncate text-[16px] font-semibold tracking-tight text-[#1C1A17]'>{user.firstName} {user.lastName}</span>
          <span className='truncate text-[13px] text-[#7A7368]'>{user.email}</span>
        </div>
      </div>

      <div
        className={`relative mt-3 flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-[12px] ${
          user.verified ? 'bg-[#FDFCFA]/70 text-[#4E5D41]' : 'bg-[#C9963F]/12 text-[#9A6F25]'
        }`}
      >
        {user.verified ? <CheckIcon className='size-3.5' /> : <span className='size-1.5 animate-pulse rounded-full bg-[#C9963F]' />}
        {user.verified ? 'Verified account' : 'Verify your email to book visits'}
      </div>
    </div>
  );
}

// Read at render time: the icon consts are declared at the bottom of this file.
const accountLinkIcon = (to: string): ((props: { className?: string }) => ReactElement) | undefined =>
  ({
    [DASHBOARD_HOME_ROUTE]: HouseIcon,
    '/dashboard/visits': CalendarIcon,
    '/dashboard/billing': CardIcon,
    '/dashboard/settings': GearIcon,
    [BOOK_VISIT_ROUTE]: PlusIcon,
  })[to];

// Item styling for the account menu. Radix's own highlight is switched off; the shared glide pill draws it instead.
const MENU_ITEM_CLASS = 'group/item relative z-10 gap-3 px-2.5 py-2 data-highlighted:bg-transparent!';

interface AccountMenuProps {
  user: SignInResponse;
  onLogout: () => void;
  isLoggingOut: boolean;
  /** Mobile: avatar-only trigger, and the menu also carries the page sections and booking, since there is no nav bar. */
  compact?: boolean;
}

export function AccountMenu({ user, onLogout, isLoggingOut, compact = false }: AccountMenuProps) {
  const { pathname } = useLocation();
  const links = compact ? [...dashboardNavLinks, BOOK_VISIT_LINK] : accountMenuLinks;

  // Same glide as the nav, vertical: Radix focuses whichever item is highlighted (mouse or keyboard), so focus drives the pill.
  const [pill, setPill] = useState<{ top: number; height: number } | null>(null);
  const [showPill, setShowPill] = useState(false);
  const trackItem = {
    onFocus: (e: FocusEvent<HTMLElement>) => {
      setPill({ top: e.currentTarget.offsetTop, height: e.currentTarget.offsetHeight });
      setShowPill(true);
    },
    onBlur: () => setShowPill(false),
  };

  return (
    <DropdownMenu>
      {compact ? (
        <DropdownMenuTrigger
          aria-label='Account menu'
          className='rounded-full outline-none transition-[box-shadow,transform] active:scale-95 focus-visible:ring-2 focus-visible:ring-[#5E6E4F]/40 data-[state=open]:ring-4 data-[state=open]:ring-[#1C1A17]/[0.06]'
        >
          <UserAvatar user={user} />
        </DropdownMenuTrigger>
      ) : (
        <DropdownMenuTrigger
          aria-label='Account menu'
          className='group flex h-10 items-center gap-2 rounded-full pr-3 pl-0.5 text-[#1C1A17] transition-colors outline-none hover:bg-[#1C1A17]/[0.05] focus-visible:ring-2 focus-visible:ring-[#5E6E4F]/40 data-[state=open]:bg-[#1C1A17]/[0.05]'
        >
          <UserAvatar user={user} />
          <span className='text-[14px] font-medium'>{user.firstName}</span>
          <ChevronIcon className='size-3.5 text-[#7A7368] transition-transform duration-300 group-data-[state=open]:rotate-180' />
        </DropdownMenuTrigger>
      )}

      <DropdownMenuContent className={`p-1.5 ${compact ? 'w-[calc(100vw-24px)] max-w-[340px]' : 'w-[300px]'}`} onCloseAutoFocus={() => setShowPill(false)}>
        <AccountCard user={user} />

        <div className='relative mt-1.5'>
          <span
            aria-hidden='true'
            className={`pointer-events-none absolute inset-x-0 rounded-xl bg-[#1C1A17]/[0.05] transition-[transform,height,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
              showPill ? 'opacity-100' : 'opacity-0'
            }`}
            style={{ height: pill?.height ?? 0, transform: `translateY(${pill?.top ?? 0}px)` }}
          />

          {links.map((link) => {
            const Icon = accountLinkIcon(link.to);
            const isActive = link.to === pathname;
            return (
              <DropdownMenuItem key={link.to} asChild className={MENU_ITEM_CLASS} {...trackItem}>
                <Link to={link.to} aria-current={isActive ? 'page' : undefined}>
                  <span className='grid size-8 shrink-0 place-items-center rounded-lg border border-[#E6E1D8] bg-[#FDFCFA] text-[#5E6E4F] shadow-[0_1px_2px_rgba(28,26,23,0.06)] transition-transform duration-300 group-data-highlighted/item:scale-105'>
                    {Icon && <Icon className='size-4' />}
                  </span>
                  <span className='flex min-w-0 flex-1 flex-col'>
                    <span className='flex items-center gap-1.5 text-[14px] font-medium'>
                      {link.label}
                      {isActive && <span className='size-1.5 rounded-full bg-[#5E6E4F]' />}
                    </span>
                    <span className='truncate text-[12px] text-[#7A7368]'>{link.description}</span>
                  </span>
                  <ArrowIcon className='size-3.5 -translate-x-1 text-[#7A7368] opacity-0 transition-all duration-300 group-data-highlighted/item:translate-x-0 group-data-highlighted/item:opacity-100' />
                </Link>
              </DropdownMenuItem>
            );
          })}

          <DropdownMenuSeparator className='mx-2.5 my-1.5' />

          <DropdownMenuItem
            disabled={isLoggingOut}
            onSelect={onLogout}
            className={`${MENU_ITEM_CLASS} text-[14px] text-[#7A7368] data-highlighted:text-[#1C1A17]`}
            {...trackItem}
          >
            <span className='grid size-8 shrink-0 place-items-center'>
              <LogoutIcon className='size-4 transition-transform duration-300 group-data-highlighted/item:translate-x-0.5' />
            </span>
            {isLoggingOut ? 'Logging out…' : 'Log out'}
          </DropdownMenuItem>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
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

export const PlusIcon = ({ className = 'size-4' }: { className?: string }) => (
  <svg {...ICON_PROPS} className={className}><path d='M12 5v14M5 12h14' /></svg>
);

export const ChevronIcon = ({ className = 'size-4' }: { className?: string }) => (
  <svg {...ICON_PROPS} className={className}><path d='m6 9 6 6 6-6' /></svg>
);

export const LogoutIcon = ({ className = 'size-4' }: { className?: string }) => (
  <svg {...ICON_PROPS} className={className}><path d='M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l5-5-5-5M15 12H3' /></svg>
);

export const CheckIcon = ({ className = 'size-4' }: { className?: string }) => (
  <svg {...ICON_PROPS} className={className}><path d='m5 12.5 4.5 4.5L19 7.5' /></svg>
);

export const CardIcon = ({ className = 'size-4' }: { className?: string }) => (
  <svg {...ICON_PROPS} className={className}><rect x='3' y='5' width='18' height='14' rx='2.5' /><path d='M3 10h18M7 15h3' /></svg>
);

export const GearIcon = ({ className = 'size-4' }: { className?: string }) => (
  <svg {...ICON_PROPS} className={className}><circle cx='12' cy='12' r='3' /><path d='M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z' /></svg>
);

export const HouseIcon = ({ className = 'size-4' }: { className?: string }) => (
  <svg {...ICON_PROPS} className={className}><path d='M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z' /></svg>
);

export const CalendarIcon = ({ className = 'size-4' }: { className?: string }) => (
  <svg {...ICON_PROPS} className={className}><rect x='3' y='5' width='18' height='16' rx='2.5' /><path d='M3 10h18M8 3v4M16 3v4' /></svg>
);
