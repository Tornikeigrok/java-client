import { useState, type ReactElement } from 'react';
import { FormAlert } from '@/components/auth/components/auth-form-parts';
import { formatTime, fromDateKey } from '@/components/dashboard/utils/dashboard-calendar-utils';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/ui/radix-dialog';
import { ACCEPT_COPY as COPY } from '../constants/quotes-constants';
import { useCheckout, type Quote } from '../hooks/use-quote';
import { answerProblem, formatPrice } from '../utils/quotes-utils';

// Accepting books the visit, so it shows what they're agreeing to first. The child is the button that opens it.
export function AcceptQuote({ quote: { id, price, deposit, date, time }, children }: { quote: Quote; children: ReactElement }) {
  const [open, setOpen] = useState(false);
  const { mutate, isPending, error } = useCheckout(id);

  return (
    // Stays open while sending, so the quote can't be declined at the same time.
    <Dialog open={open} onOpenChange={(next) => !isPending && setOpen(next)}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className='max-h-[calc(100dvh-2rem)] overflow-y-auto'>
        <DialogTitle>{COPY.title}</DialogTitle>
        <DialogDescription>{COPY.body}</DialogDescription>
        <dl className='mt-6 divide-y divide-[#1C1A17]/12 border-y border-[#1C1A17]/12'>
          <div className='flex items-center justify-between gap-6 py-4'>
            <dt className='text-[14px] text-[#6B655B]'>{COPY.visit}</dt>
            <dd className='text-right text-[16px] font-medium tracking-[-0.01em] text-[#1C1A17]'>
              <time dateTime={`${date}T${time}`}>
                {fromDateKey(date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                <span className='block text-[14px] font-normal text-[#5F594F] tabular-nums'>{formatTime(time)}</span>
              </time>
            </dd>
          </div>
          <div className='flex items-center justify-between gap-6 py-4'>
            <dt className='text-[14px] text-[#6B655B]'>{COPY.price}</dt>
            <dd className='min-w-0 text-[16px] font-medium wrap-anywhere text-[#1C1A17] tabular-nums'>{formatPrice(price)}</dd>
          </div>
          <div className='flex items-center justify-between gap-6 py-4'>
            <dt className='text-[14px] text-[#6B655B]'>{COPY.deposit}</dt>
            <dd className='min-w-0 font-serif text-[36px] leading-none tracking-[-0.02em] wrap-anywhere text-[#1C1A17] tabular-nums'>{formatPrice(deposit)}</dd>
          </div>
          <div className='flex items-center justify-between gap-6 py-4'>
            <dt className='text-[14px] text-[#6B655B]'>{COPY.remaining}</dt>
            <dd className='min-w-0 text-[16px] font-medium wrap-anywhere text-[#1C1A17] tabular-nums'>{formatPrice(price - deposit)}</dd>
          </div>
        </dl>
        {error && !isPending && <div className='mt-4'><FormAlert message={answerProblem(error)} /></div>}
        <div className='mt-6 grid gap-2 sm:grid-cols-2'>
          <DialogClose className='h-12 cursor-pointer rounded-xl border border-[#1C1A17]/20 text-[15px] font-medium text-[#1C1A17] outline-none transition-colors hover:border-[#1C1A17] focus-visible:ring-2 focus-visible:ring-[#5E6E4F]'>
            {COPY.cancel}
          </DialogClose>
          <button
            type='button'
            onClick={() => !isPending && mutate()}
            aria-disabled={isPending}
            aria-busy={isPending}
            className='h-12 cursor-pointer rounded-xl bg-[#3E4A34] text-[15px] font-medium text-[#FBFAF7] outline-none transition-colors hover:bg-[#5E6E4F] focus-visible:ring-2 focus-visible:ring-[#5E6E4F] focus-visible:ring-offset-2 aria-disabled:cursor-wait aria-disabled:bg-[#5E6E4F]'
          >
            {isPending ? COPY.accepting : COPY.confirm}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
