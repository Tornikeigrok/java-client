import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { FormAlert } from '@/components/auth/components/auth-form-parts';
import type { Booking } from '@/components/dashboard/hooks/use-book-visit';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/ui/radix-dialog';
import { CANCEL_COPY as COPY, VISIT_PARAM } from '../constants/visits-constants';
import { useCancelBooking } from '../hooks/use-reschedule';
import { changeProblem, isLateChange, visitTime } from '../utils/visits-utils';

export function CancelVisit({ visit }: { visit: Booking }) {
  const { id, date, time, status } = visit;
  const [open, setOpen] = useState(false);
  const [openedAt, setOpenedAt] = useState(() => new Date());
  const [, setParams] = useSearchParams();
  const { mutate, isPending, error, reset } = useCancelBooking(id);
  const paid = status === 'CONFIRMED';
  const late = paid && isLateChange(visit, openedAt);

  const toggle = (next: boolean) => {
    if (isPending) return;
    if (next) {
      reset();
      setOpenedAt(new Date());
    }
    setOpen(next);
  };

  const cancel = () => {
    if (isPending) return;
    mutate(undefined, {
      onSuccess: () => {
        setOpen(false);
        setParams({ [VISIT_PARAM]: String(id) }, { replace: true, preventScrollReset: true });
      },
    });
  };

  return (
    <Dialog open={open} onOpenChange={toggle}>
      <DialogTrigger className='h-11 cursor-pointer rounded-xl border border-[#1C1A17]/20 px-5 text-[15px] font-medium text-[#5F594F] outline-none transition-colors hover:border-[#1C1A17] hover:text-[#1C1A17] focus-visible:ring-2 focus-visible:ring-[#5E6E4F]'>
        {COPY.open}
      </DialogTrigger>
      <DialogContent className='max-h-[calc(100dvh-2rem)] overflow-y-auto'>
        <DialogTitle>{COPY.title}</DialogTitle>
        <DialogDescription>{COPY.body(visitTime(date, time))}</DialogDescription>
        <p className={`mt-5 rounded-2xl px-4 py-3.5 text-[15px] leading-relaxed ${late ? 'bg-[#C9963F]/15 text-[#1C1A17]' : 'bg-[#E6E7D7]/60 text-[#4A463F]'}`}>
          {late ? COPY.late : paid ? COPY.free : COPY.unpaid}
        </p>
        {error && !isPending && <div className='mt-4'><FormAlert message={changeProblem(error)} /></div>}
        <div className='mt-6 grid gap-2 sm:grid-cols-2'>
          <DialogClose className='h-12 cursor-pointer rounded-xl border border-[#1C1A17]/20 text-[15px] font-medium text-[#1C1A17] outline-none transition-colors hover:border-[#1C1A17] focus-visible:ring-2 focus-visible:ring-[#5E6E4F]'>
            {COPY.keep}
          </DialogClose>
          <button
            type='button'
            onClick={cancel}
            aria-disabled={isPending}
            aria-busy={isPending}
            className='h-12 cursor-pointer rounded-xl bg-[#1C1A17] text-[15px] font-medium text-[#FBFAF7] outline-none transition-colors hover:bg-[#8A3324] focus-visible:ring-2 focus-visible:ring-[#5E6E4F] focus-visible:ring-offset-2 aria-disabled:cursor-wait'
          >
            {isPending ? COPY.pending : COPY.confirm}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
