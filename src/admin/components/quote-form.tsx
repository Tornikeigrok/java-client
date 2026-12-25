import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { FieldError, FormAlert } from '@/components/auth/components/auth-form-parts';
import { INPUT } from '@/components/auth/utils/auth-form-utils';
import { BookingSubmit } from '@/components/dashboard/utils/dashboard-booking-shared-components';
import { toDateKey } from '@/components/dashboard/utils/dashboard-calendar-utils';
import { QUOTE_FORM_COPY as COPY, QUOTE_NOTE_MAX_LENGTH } from '../constants/quote-review-constants';
import { useSendQuote } from '../hooks/use-send-quote';
import { defaultExpiry, expiresAt, quoteProblem, quoteSchema, type QuoteFields } from '../utils/quote-form-utils';

const LABEL = 'text-[14px] font-medium text-[#1C1A17]';

interface QuoteFormProps {
  bookingId: number;
  email: string;
  /** When the visit is: a quote can't stay open past it. */
  date: string;
  time: string;
}

export function QuoteForm({ bookingId, email, date, time }: QuoteFormProps) {
  const [now] = useState(() => new Date());
  const { mutate, isPending, isSuccess, error } = useSendQuote(bookingId);
  const { register, handleSubmit, formState: { errors } } = useForm<QuoteFields>({
    resolver: zodResolver(quoteSchema(date)),
    defaultValues: { price: '', expiresOn: defaultExpiry(date, now), organizerNote: '' },
  });

  const submit = handleSubmit(({ price, expiresOn, organizerNote }) => {
    if (isPending) return;
    mutate({ price: Number(price), organizerNote, expiresAt: expiresAt(expiresOn, date, time) });
  });

  if (isSuccess) {
    return (
      <div role='status' className='border-t border-[#1C1A17] pt-6'>
        <h2 className='font-serif text-[34px] leading-[1.02] tracking-[-0.015em] text-[#5E6E4F]'>{COPY.sent.title}</h2>
        <p className='mt-3 text-[15px] leading-relaxed wrap-anywhere text-[#5F594F]'>{COPY.sent.body(email)}</p>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={submit} aria-labelledby='quote-title' className='border-t border-[#1C1A17] pt-6'>
      <h2 id='quote-title' className='text-[24px] leading-tight font-medium tracking-[-0.03em] text-[#1C1A17]'>{COPY.title}</h2>
      <p className='mt-1.5 text-[15px] leading-normal text-[#6B655B]'>{COPY.hint}</p>

      <div className='mt-6 grid gap-5 sm:grid-cols-2'>
        <div className='flex flex-col gap-2'>
          <label htmlFor='quote-price' className={LABEL}>{COPY.price}</label>
          <input
            {...register('price')}
            id='quote-price'
            type='text'
            inputMode='decimal'
            autoComplete='off'
            placeholder={COPY.pricePlaceholder}
            aria-invalid={!!errors.price}
            aria-describedby={errors.price ? 'quote-price-error' : undefined}
            className={INPUT}
          />
          <FieldError id='quote-price-error' message={errors.price?.message} />
        </div>
        <div className='flex flex-col gap-2'>
          <label htmlFor='quote-expires' className={LABEL}>{COPY.expiresOn}</label>
          <input
            {...register('expiresOn')}
            id='quote-expires'
            type='date'
            min={toDateKey(now)}
            max={date}
            aria-invalid={!!errors.expiresOn}
            aria-describedby={errors.expiresOn ? 'quote-expires-error' : undefined}
            className={INPUT}
          />
          <FieldError id='quote-expires-error' message={errors.expiresOn?.message} />
        </div>
        <div className='flex flex-col gap-2 sm:col-span-2'>
          <label htmlFor='quote-note' className={LABEL}>{COPY.note}</label>
          <textarea
            {...register('organizerNote')}
            id='quote-note'
            rows={4}
            maxLength={QUOTE_NOTE_MAX_LENGTH}
            placeholder={COPY.notePlaceholder}
            aria-invalid={!!errors.organizerNote}
            aria-describedby={errors.organizerNote ? 'quote-note-error' : undefined}
            className={`${INPUT} h-auto min-h-32 resize-y py-3.5`}
          />
          <FieldError id='quote-note-error' message={errors.organizerNote?.message} />
        </div>
        {error && !isPending && (
          <div className='sm:col-span-2'>
            <FormAlert message={quoteProblem(error)} />
          </div>
        )}
      </div>

      <BookingSubmit pending={isPending}>{isPending ? COPY.sending : COPY.submit}</BookingSubmit>
    </form>
  );
}
