import { useState } from 'react';
import { flushSync } from 'react-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { ArrowPillLink } from '@/components/landing/utils/arrow-pill-link';
import { LEGAL_COPY } from '@/components/legal/constants/legal-constants';
import { visitorContactValidation, type VisitorContactType } from '@/lib/utils/input-validation';
import { VISITOR_BOOKING as BOOKING, VISITOR_COPY as COPY, VISITOR_SERVICES } from '../constants/contact-constants';
import { SpaceDrawing } from './space-drawing';
import { VisitorForm } from './visitor-form';
import { VisitorSent } from './visitor-sent';

export function VisitorContact() {
  const [sentTo, setSentTo] = useState<string | null>(null);
  const form = useForm<VisitorContactType>({
    resolver: zodResolver(visitorContactValidation),
    defaultValues: { name: '', from: '', phone: '', zip: '', service: '', message: '' },
  });
  const service = useWatch({ control: form.control, name: 'service' });

  const showSent = ({ from }: VisitorContactType) => {
    form.setValue('message', '');
    setSentTo(from);
  };

  const writeAgain = () => {
    flushSync(() => setSentTo(null));
    form.setFocus('message');
  };

  return (
    <div className='mx-auto grid max-w-6xl gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-start lg:gap-20'>
      <div className='motion-safe:animate-item-in lg:sticky lg:top-8'>
        <p className='text-[15px] font-medium text-[#5E6E4F]'>{COPY.eyebrow}</p>
        <h1 id='contact-title' className='mt-3 text-[48px] leading-[0.95] font-medium tracking-[-0.045em] sm:text-[64px]'>
          {COPY.title} <em className='block font-serif font-normal tracking-[-0.02em] text-[#5E6E4F]'>{COPY.accent}</em>
        </h1>
        <p className='mt-5 max-w-md text-[16px] leading-relaxed text-pretty text-[#4A463F]'>{COPY.body}</p>
        <div className='mt-10 hidden lg:block'>
          <SpaceDrawing picked={VISITOR_SERVICES.find(({ label }) => label === service)?.zone} />
          <p className='mt-4 text-[14px] text-[#5F594F]'>{COPY.area}</p>
        </div>
      </div>

      <div className='min-w-0 motion-safe:animate-item-in'>
        {sentTo ? <VisitorSent replyTo={sentTo} onAgain={writeAgain} /> : <VisitorForm form={form} onSent={showSent} />}

        <section aria-labelledby='contact-booking' className='mt-8 flex flex-col gap-5 rounded-2xl bg-[#E6E7D7] p-6 sm:flex-row sm:items-center sm:justify-between sm:gap-8'>
          <div>
            <h2 id='contact-booking' className='font-serif text-[26px] leading-none tracking-[-0.01em]'>{BOOKING.title}</h2>
            <p className='mt-2.5 max-w-sm text-[15px] leading-relaxed text-pretty text-[#2E2B26]'>{BOOKING.body}</p>
          </div>
          <div className='shrink-0'>
            <ArrowPillLink to={LEGAL_COPY.bookTo}>{LEGAL_COPY.book}</ArrowPillLink>
          </div>
        </section>
      </div>
    </div>
  );
}
