import { BOOKING_STATUS, BOOKING_STEP_COUNT, statusLabel } from '../constants/dashboard-all-bookings-constants';
import type { Booking } from '../hooks/use-book-visit';

export function VisitStatus({ booking }: { booking: Booking }) {
  const { done } = BOOKING_STATUS[booking.status];
  return (
    <p className='flex items-center gap-3 text-[14px] text-[#5F594F]'>
      {done > 0 && (
        <span aria-hidden='true' className='flex gap-1'>
          {Array.from({ length: BOOKING_STEP_COUNT }, (_, i) => (
            <span key={i} className={`h-[3px] w-4 rounded-full ${i < done ? 'bg-[#5E6E4F]' : i === done ? 'bg-[#C9963F]' : 'bg-[#1C1A17]/15'}`} />
          ))}
        </span>
      )}
      {statusLabel(booking)}
    </p>
  );
}
