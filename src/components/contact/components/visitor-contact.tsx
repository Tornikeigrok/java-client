import { useState } from 'react';
import { flushSync } from 'react-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useSearchParams } from 'react-router';
import { ArrowPillLink } from '@/components/landing/utils/arrow-pill-link';
import { LEGAL_COPY } from '@/components/legal/constants/legal-constants';
import { visitorContactValidation, type VisitorContactType } from '@/lib/utils/input-validation';
import { VISITOR_BOOKING as BOOKING, VISITOR_COPY as COPY, VISITOR_SERVICES } from '../constants/contact-constants';
import { VisitorForm } from './visitor-form';
import { VisitorSent } from './visitor-sent';

export function VisitorContact() {
  const [params] = useSearchParams();
  const selectedService = VISITOR_SERVICES.find(({ label }) => label === params.get('service'))?.label ?? '';
  const [sentTo, setSentTo] = useState<string | null>(null);
  const form = useForm<VisitorContactType>({
    resolver: zodResolver(visitorContactValidation),
    defaultValues: { name: '', from: '', phone: '', zip: '', service: selectedService, other: '', message: '' },
  });

  const showSent = ({ from }: VisitorContactType) => {
    form.setValue('message', '');
    setSentTo(from);
  };

  const writeAgain = () => {
    flushSync(() => setSentTo(null));
    form.setFocus('message');
  };

  return (
    <div className='mx-auto max-w-3xl [overflow-anchor:none]'>
      {!sentTo && (
        <div className='text-center motion-safe:animate-item-in'>
          <p className='text-[12px] font-semibold tracking-[0.18em] text-[#5E6E4F] uppercase'>{COPY.eyebrow}</p>
          <h1 id='contact-title' className='mt-3 text-[40px] leading-[0.95] font-medium tracking-[-0.045em] text-balance sm:text-[60px]'>
            {COPY.title} <em className='font-serif font-normal tracking-[-0.02em] text-[#5E6E4F]'>{COPY.accent}</em>
          </h1>
          <p className='mx-auto mt-4 max-w-md text-[16px] leading-relaxed text-pretty text-[#4A463F]'>{COPY.body}</p>
        </div>
      )}

      <div className='mt-10 motion-safe:animate-item-in lg:mt-12'>
        {sentTo ? <VisitorSent replyTo={sentTo} onAgain={writeAgain} /> : <VisitorForm form={form} onSent={showSent} />}
      </div>

      <section aria-labelledby='contact-booking' className='mt-24 flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:justify-between sm:gap-10'>
        <div>
          <h2 id='contact-booking' className='font-serif text-[26px] leading-none tracking-[-0.01em]'>{BOOKING.title}</h2>
          <p className='mt-2.5 max-w-md text-[15px] leading-relaxed text-pretty text-[#4A463F]'>{BOOKING.body}</p>
        </div>
        <div className='shrink-0'>
          <ArrowPillLink to={LEGAL_COPY.bookTo}>{LEGAL_COPY.book}</ArrowPillLink>
        </div>
      </section>
    </div>
  );
}
