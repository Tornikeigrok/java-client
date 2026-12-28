import { useEffect, useRef } from 'react';
import { CheckIcon } from '@/components/dashboard/utils/dashboard-header-shared-components';
import type { ContactValidationType } from '@/lib/utils/input-validation';
import { CONTACT_SENT_COPY as COPY } from '../constants/contact-constants';
import { EnvelopeFront } from './envelope-front';

const after = (ms: number) => ({ animationDelay: `${ms}ms` });

export function MessageSent({ sent, onAgain }: { sent: ContactValidationType; onAgain: () => void }) {
  const title = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    title.current?.focus();
  }, []);

  return (
    <div className='flex flex-col items-center pt-28 text-center'>
      <div aria-hidden='true' className='relative isolate h-[190px] w-[300px] drop-shadow-[0_18px_28px_rgba(28,26,23,0.14)] motion-safe:animate-callout-in sm:h-[210px] sm:w-[340px]'>
        <div className='absolute inset-0 rounded-xl bg-[#BCC4AA]' />
        <div className='absolute inset-x-4 top-3 bottom-3 z-10 overflow-hidden rounded-md bg-white p-5 text-left motion-safe:animate-letter-in'>
          <p className='line-clamp-4 text-[13px] leading-relaxed wrap-anywhere text-[#4A463F]'>{sent.message}</p>
        </div>
        <div className='absolute inset-0 z-20 overflow-hidden rounded-xl'>
          <EnvelopeFront />
        </div>
        <div className='absolute inset-x-0 top-0 z-30 h-[58%] origin-top motion-safe:animate-flap-close'>
          <div className='size-full rounded-t-xl bg-[#CBD1BA] [clip-path:polygon(0_0,100%_0,50%_100%)]' />
        </div>
        <span className='absolute top-[58%] left-1/2 z-40 grid size-11 -translate-1/2 place-items-center rounded-full bg-[#4E5D41] text-[#FBFAF7] motion-safe:animate-seal-in'>
          <CheckIcon className='size-5' />
        </span>
      </div>

      <h2
        ref={title}
        tabIndex={-1}
        className='mt-10 text-[32px] leading-tight font-medium tracking-[-0.04em] outline-none motion-safe:animate-item-in sm:text-[40px]'
        style={after(1500)}
      >
        {COPY.title} <em className='font-serif font-normal tracking-[-0.01em] text-[#5E6E4F]'>{COPY.accent}</em>
      </h2>
      <p className='mt-3 max-w-full text-[16px] leading-relaxed text-[#4A463F] motion-safe:animate-item-in' style={after(1600)}>
        {COPY.body} <span className='font-medium wrap-anywhere text-[#1C1A17]'>{sent.from}</span>
      </p>
      <button
        type='button'
        onClick={onAgain}
        className='mt-6 cursor-pointer rounded-sm text-[15px] font-medium underline decoration-[#1C1A17]/30 underline-offset-4 outline-none transition-colors hover:decoration-[#1C1A17] focus-visible:ring-2 focus-visible:ring-[#5E6E4F] focus-visible:ring-offset-4 focus-visible:ring-offset-[#FBFAF7] motion-safe:animate-item-in'
        style={after(1700)}
      >
        {COPY.again}
      </button>
    </div>
  );
}
