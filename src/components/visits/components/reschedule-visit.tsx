import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { FormAlert } from '@/components/auth/components/auth-form-parts';
import { VisitCalendar } from '@/components/dashboard/components/dashboard-calendar';
import { DASHBOARD_CONTACT_ROUTE } from '@/components/dashboard/constants/dashboard-header-constants';
import type { Booking } from '@/components/dashboard/hooks/use-book-visit';
import { formatTime } from '@/components/dashboard/utils/dashboard-calendar-utils';
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/ui/radix-dialog';
import { RESCHEDULE_COPY as COPY, VISIT_PARAM } from '../constants/visits-constants';
import { useRescheduleBooking } from '../hooks/use-reschedule';
import { changeProblem, rescheduleBlocker, visitTime, type RescheduleBlocker } from '../utils/visits-utils';

export function RescheduleVisit({ visit }: { visit: Booking }) {
  const { id, date, time, reschedulesLeft } = visit;
  const [open, setOpen] = useState(false);
  const [blocker, setBlocker] = useState<RescheduleBlocker | null>(null);
  const [, setParams] = useSearchParams();
  const { mutate, isPending, error, reset } = useRescheduleBooking();

  const toggle = (next: boolean) => {
    if (isPending) return;
    if (next) {
      reset();
      setBlocker(rescheduleBlocker(visit, new Date()));
    }
    setOpen(next);
  };

  const move = (newDate: string, newTime: string) => {
    if (isPending) return;
    mutate({ id, newDate, newTime }, {
      onSuccess: () => {
        setOpen(false);
        setParams({ [VISIT_PARAM]: String(id) }, { replace: true, preventScrollReset: true });
      },
    });
  };

  return (
    <Dialog open={open} onOpenChange={toggle}>
      <DialogTrigger className='h-11 cursor-pointer rounded-xl border border-[#1C1A17]/20 px-5 text-[15px] font-medium text-[#1C1A17] outline-none transition-colors hover:border-[#1C1A17] focus-visible:ring-2 focus-visible:ring-[#5E6E4F]'>
        {COPY.open}
      </DialogTrigger>
      <DialogContent className={`max-h-[calc(100dvh-2rem)] overflow-y-auto overscroll-contain ${blocker ? '' : 'max-w-5xl!'}`}>
        <DialogTitle>{blocker === 'limit' ? COPY.limitTitle : COPY.title}</DialogTitle>
        <DialogDescription>
          {blocker ? COPY[blocker] : COPY.body(visitTime(date, time))}
          {!blocker && !!reschedulesLeft && ` ${COPY.left(reschedulesLeft)}`}
        </DialogDescription>
        {blocker === 'limit' && (
          <Link
            to={DASHBOARD_CONTACT_ROUTE}
            state={{ about: COPY.contactAbout(visitTime(date, time)) }}
            className='mt-6 flex h-12 items-center justify-center rounded-xl bg-[#1C1A17] text-[15px] font-medium text-[#FBFAF7] outline-none transition-colors hover:bg-[#4E5D41] focus-visible:ring-2 focus-visible:ring-[#5E6E4F] focus-visible:ring-offset-2'
          >
            {COPY.contact}
          </Link>
        )}
        {!blocker && (
          <VisitCalendar
            action={(day, picked) =>
              (picked || error) && (
                <div className='space-y-4'>
                  {error && !isPending && <FormAlert message={changeProblem(error)} />}
                  {picked && (
                    <button
                      type='button'
                      onClick={() => move(day.date, picked.time)}
                      aria-disabled={isPending}
                      aria-busy={isPending}
                      className='h-13 w-full cursor-pointer rounded-full bg-[#1C1A17] px-5 text-[16px] font-medium text-[#FBFAF7] outline-none transition-colors duration-300 hover:bg-[#4E5D41] focus-visible:ring-2 focus-visible:ring-[#5E6E4F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FBFAF7] aria-disabled:cursor-wait aria-disabled:bg-[#4E5D41]'
                    >
                      {isPending ? COPY.pending : COPY.confirm(formatTime(picked.time))}
                    </button>
                  )}
                </div>
              )
            }
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
