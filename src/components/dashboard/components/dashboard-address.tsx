import { Link } from 'react-router';
import { useMe } from '@/components/auth/hooks/use-login';
import { ADD_ADDRESS_ROUTE, ADDRESS_COPY as COPY } from '../constants/dashboard-address-constants';
import { bookingBlocker } from '../utils/dashboard-booking-gate-utils';
import { ArrowIcon } from '../utils/dashboard-header-shared-components';

function AddressLabel({ name }: { name: string }) {
  return (
    <div
      aria-hidden='true'
      className='relative hidden h-[92px] w-[168px] shrink-0 -rotate-3 rounded-[10px] bg-[#FDFCFA] px-4 py-3 shadow-[0_1px_2px_rgba(28,26,23,0.06),0_10px_24px_-10px_rgba(28,26,23,0.22)] motion-safe:transition-[rotate] motion-safe:duration-500 motion-safe:ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/address:rotate-0 sm:block'
    >
      <p className='text-[10px] text-[#7A7368]'>{COPY.label}</p>
      <p className='mt-0.5 max-w-[96px] truncate font-serif text-[18px] leading-tight text-[#1C1A17] italic'>{name}</p>
      <span className='mt-3 block w-[112px] border-b border-dashed border-[#1C1A17]/30' />
      <span className='mt-3 block w-[76px] border-b border-dashed border-[#1C1A17]/30' />
      <span className='absolute top-3 right-3 grid h-8 w-7 place-items-center rounded-[3px] border border-dashed border-[#5E6E4F]/60 bg-[#E6E7D7] text-[#4E5D41]'>
        <svg viewBox='0 0 24 24' className='size-4' fill='none' stroke='currentColor' strokeWidth='1.75' strokeLinecap='round' strokeLinejoin='round'>
          <path d='M4 11 12 4l8 7M6 9.5V20h12V9.5M10 20v-5h4v5' />
        </svg>
      </span>
    </div>
  );
}

export const DashboardAddress = () => {
  const { data: user } = useMe();

  if (!user || bookingBlocker(user) !== 'address') return null;

  return (
    <div className='mx-auto max-w-7xl px-4 pt-6 lg:px-8 lg:pt-8'>
      <section
        aria-labelledby='address-title'
        className='group/address flex flex-col gap-5 rounded-[28px] bg-[#F1ECE3] p-6 motion-safe:animate-item-in sm:flex-row sm:items-center sm:gap-7 sm:py-5 sm:pr-7 sm:pl-7'
      >
        <AddressLabel name={user.firstName} />
        <div className='min-w-0 flex-1'>
          <h2 id='address-title' className='text-[24px] leading-[1.1] font-medium tracking-[-0.035em] text-[#1C1A17] lg:text-[28px]'>
            {COPY.title} <em className='font-serif font-normal tracking-[-0.01em] text-[#5E6E4F]'>{COPY.accent}</em>
          </h2>
          <p className='mt-2 max-w-[48ch] text-[15px] leading-relaxed text-pretty text-[#5F594F]'>{COPY.body}</p>
        </div>
        <Link
          to={ADD_ADDRESS_ROUTE}
          className='group flex h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-[#1C1A17] px-5 text-[15px] font-medium text-[#FBFAF7] outline-none transition-colors duration-300 hover:bg-[#4E5D41] focus-visible:ring-2 focus-visible:ring-[#5E6E4F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F1ECE3]'
        >
          {COPY.action}
          <ArrowIcon className='size-4 transition-transform duration-300 group-hover:translate-x-0.5' />
        </Link>
      </section>
    </div>
  );
};
