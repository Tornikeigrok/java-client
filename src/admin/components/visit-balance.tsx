import { useState } from 'react';
import { FormAlert } from '@/components/auth/components/auth-form-parts';
import { formatPrice } from '@/components/quotes/utils/quotes-utils';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/ui/radix-dialog';
import { BALANCE_STATUS, VISIT_BALANCE_COPY as COPY } from '../constants/quote-review-constants';
import { useCompleteVisit } from '../hooks/use-complete-visit';
import type { Balance } from '../hooks/use-get-booking';
import { completeVisitProblem } from '../utils/complete-visit-utils';

const PRIMARY =
  'h-12 cursor-pointer rounded-xl bg-[#3E4A34] px-6 text-[15px] font-medium text-[#FBFAF7] outline-none transition-colors hover:bg-[#5E6E4F] focus-visible:ring-2 focus-visible:ring-[#5E6E4F] focus-visible:ring-offset-2 aria-disabled:cursor-wait aria-disabled:bg-[#5E6E4F]';

interface VisitBalanceProps {
  bookingId: number;
  name: string;
  status: 'CONFIRMED' | 'COMPLETED';
  balance: Balance | null;
}

export function VisitBalance({ bookingId, name, status, balance }: VisitBalanceProps) {
  const [open, setOpen] = useState(false);
  const { mutate, isPending, error } = useCompleteVisit(bookingId);

  if (!balance && status === 'COMPLETED') return null;

  const amount = balance && formatPrice(balance.amount);

  return (
    <section aria-labelledby='balance-title' className='border-t border-[#1C1A17] pt-6'>
      <h2 id='balance-title' className='text-[24px] leading-tight font-medium tracking-[-0.03em] text-[#1C1A17]'>{COPY.title}</h2>
      {balance && amount ? (
        <>
          <p className='mt-3 font-serif text-[36px] leading-none tracking-[-0.02em] text-[#1C1A17] tabular-nums'>{amount}</p>
          {balance.status && <p role='status' className='mt-3 text-[15px] leading-relaxed text-[#5F594F]'>{BALANCE_STATUS[balance.status]}</p>}
          {status === 'CONFIRMED' && (
            <Dialog open={open} onOpenChange={(next) => !isPending && setOpen(next)}>
              <DialogTrigger className={`mt-6 ${PRIMARY}`}>{COPY.open}</DialogTrigger>
              <DialogContent>
                <DialogTitle>{COPY.dialogTitle}</DialogTitle>
                <DialogDescription>{COPY.dialogBody(name, amount)}</DialogDescription>
                {error && !isPending && <div className='mt-4'><FormAlert message={completeVisitProblem(error)} /></div>}
                <div className='mt-6 grid gap-2 sm:grid-cols-2'>
                  <DialogClose className='h-12 cursor-pointer rounded-xl border border-[#1C1A17]/20 text-[15px] font-medium text-[#1C1A17] outline-none transition-colors hover:border-[#1C1A17] focus-visible:ring-2 focus-visible:ring-[#5E6E4F]'>
                    {COPY.cancel}
                  </DialogClose>
                  <button type='button' onClick={() => !isPending && mutate()} aria-disabled={isPending} aria-busy={isPending} className={PRIMARY}>
                    {isPending ? COPY.pending : COPY.confirm(amount)}
                  </button>
                </div>
              </DialogContent>
            </Dialog>
          )}
        </>
      ) : (
        <p className='mt-3 text-[15px] leading-relaxed text-[#5F594F]'>{COPY.noDeposit}</p>
      )}
    </section>
  );
}
