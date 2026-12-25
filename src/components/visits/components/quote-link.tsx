import { Link } from 'react-router';
import { QUOTES_ROUTE } from '@/components/dashboard/constants/dashboard-header-constants';
import type { Booking } from '@/components/dashboard/hooks/use-book-visit';
import { fromDateKey } from '@/components/dashboard/utils/dashboard-calendar-utils';
import { ArrowIcon } from '@/components/dashboard/utils/dashboard-header-shared-components';
import { QUOTE_LINK_LABEL } from '../constants/visits-constants';

const SIZE = {
  large: 'h-11 rounded-full bg-[#4E5D41] px-5 text-[15px] text-[#FBFAF7] hover:bg-[#1C1A17]',
  small: 'h-10 rounded-xl border border-[#1C1A17]/20 px-4 text-[14px] text-[#1C1A17] hover:border-[#1C1A17]',
};

// Opens the visit's quote. The date is for screen readers, so a list of these doesn't all sound the same.
export const QuoteLink = ({ visit: { id, date }, size }: { visit: Booking; size: keyof typeof SIZE }) => (
  <Link
    to={`${QUOTES_ROUTE}/booking/${id}`}
    className={`group inline-flex items-center gap-2.5 font-medium outline-none transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-[#5E6E4F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FBFAF7] ${SIZE[size]}`}
  >
    {QUOTE_LINK_LABEL}{' '}
    <span className='sr-only'>for {fromDateKey(date).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}</span>
    <ArrowIcon className='size-4 transition-transform duration-300 group-hover:translate-x-0.5' />
  </Link>
);
