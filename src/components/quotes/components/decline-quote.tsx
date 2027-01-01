import { useState, type SubmitEvent } from 'react';
import { Link } from 'react-router';
import { FieldError, FormAlert } from '@/components/auth/components/auth-form-parts';
import { useAuthForm } from '@/components/auth/hooks/use-auth-form';
import { errorProps } from '@/components/auth/utils/auth-form-utils';
import { DASHBOARD_CONTACT_ROUTE } from '@/components/dashboard/constants/dashboard-header-constants';
import { otherReasonValidation } from '@/lib/utils/input-validation';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/ui/radix-dialog';
import { DECLINE_COPY as COPY, DECLINE_REASONS, QUOTE_COPY } from '../constants/quotes-constants';
import { useDeclineQuote, type DeclineReason } from '../hooks/use-quote';
import { answerProblem } from '../utils/quotes-utils';

// Declining cancels the visit, so it asks first.
export function DeclineQuote({ quoteId }: { quoteId: number }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<DeclineReason>();
  const { mutate, isPending, error } = useDeclineQuote(quoteId);

  const decline = (note?: string) => {
    if (!isPending) mutate({ reason, note });
  };
  const { register, errors, onSubmit: submitOther } = useAuthForm(otherReasonValidation, ({ reason: note }) => decline(note));

  // Only "Something else" has to be explained.
  const submit = (e: SubmitEvent) => {
    if (reason === 'OTHER') return submitOther(e);
    e.preventDefault();
    decline();
  };

  return (
    // Stays open while sending, so the quote can't be accepted at the same time.
    <Dialog open={open} onOpenChange={(next) => !isPending && setOpen(next)}>
      <DialogTrigger
        className='h-12 w-full cursor-pointer rounded-xl text-[15px] font-medium text-[#5F594F] outline-none transition-colors hover:bg-[#1C1A17]/[0.06] hover:text-[#1C1A17] focus-visible:ring-2 focus-visible:ring-[#5E6E4F]'
      >
        {QUOTE_COPY.decline}
      </DialogTrigger>
      <DialogContent className='max-h-[calc(100dvh-2rem)] overflow-y-auto'>
        <DialogTitle>{COPY.title}</DialogTitle>
        <DialogDescription>{COPY.body}</DialogDescription>
        <form noValidate onSubmit={submit}>
          <fieldset className='mt-6'>
            <legend className='text-[14px] text-[#6B655B]'>{COPY.reasons}</legend>
            <div className='mt-2 divide-y divide-[#1C1A17]/12 border-y border-[#1C1A17]/12'>
              {DECLINE_REASONS.map(({ value, label }) => (
                <div key={value}>
                  <label className='flex min-h-12 cursor-pointer items-center gap-3 text-[16px] text-[#1C1A17]'>
                    <input
                      type='radio'
                      name='reason'
                      value={value}
                      checked={reason === value}
                      onChange={() => setReason(value)}
                      className='size-[18px] shrink-0 cursor-pointer accent-[#5E6E4F]'
                    />
                    {label}
                  </label>
                  {value === 'OTHER' && reason === 'OTHER' && (
                    <div className='space-y-2 pt-1 pb-4 motion-safe:animate-item-in'>
                      <textarea
                        {...register('reason')}
                        {...errorProps('other-reason-error', errors.reason?.message)}
                        rows={3}
                        aria-required='true'
                        aria-label={COPY.otherLabel}
                        placeholder={COPY.otherPlaceholder}
                        className='block max-h-40 min-h-24 w-full resize-none rounded-xl border border-[#1C1A17]/20 bg-[#FDFCFA] px-4 py-3 text-[16px] leading-relaxed text-[#1C1A17] outline-none transition-[border-color,box-shadow] field-sizing-content placeholder:text-[#7A7368] hover:border-[#1C1A17]/40 focus:border-[#5E6E4F] focus:ring-3 focus:ring-[#5E6E4F]/20 aria-invalid:border-[#B4432F] aria-invalid:focus:ring-[#B4432F]/12'
                      />
                      <FieldError id='other-reason-error' message={errors.reason?.message} />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </fieldset>
          <p role='status' className='mt-4 text-[15px] leading-relaxed text-[#5F594F] empty:hidden'>
            {reason === 'TOO_EXPENSIVE' && (
              <>
                {COPY.tooExpensive}{' '}
                <Link to={DASHBOARD_CONTACT_ROUTE} state={{ about: QUOTE_COPY.contactAbout(quoteId) }} className='border-b border-[#1C1A17]/40 pb-0.5 text-[#1C1A17] transition-colors hover:border-[#1C1A17]'>{COPY.tooExpensiveLink}</Link>
              </>
            )}
          </p>
          {error && !isPending && <div className='mt-4'><FormAlert message={answerProblem(error)} /></div>}
          <div className='mt-6 grid gap-2 sm:grid-cols-2'>
            <DialogClose className='h-12 cursor-pointer rounded-xl border border-[#1C1A17]/20 text-[15px] font-medium text-[#1C1A17] outline-none transition-colors hover:border-[#1C1A17] focus-visible:ring-2 focus-visible:ring-[#5E6E4F]'>
              {COPY.keep}
            </DialogClose>
            <button
              type='submit'
              aria-disabled={isPending}
              aria-busy={isPending}
              className='h-12 cursor-pointer rounded-xl bg-[#1C1A17] text-[15px] font-medium text-[#FBFAF7] outline-none transition-colors hover:bg-[#8A3324] focus-visible:ring-2 focus-visible:ring-[#5E6E4F] focus-visible:ring-offset-2 aria-disabled:cursor-wait'
            >
              {isPending ? COPY.declining : COPY.confirm}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
