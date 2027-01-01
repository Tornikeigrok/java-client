import { useEffect, useRef } from 'react';
import { CONTACT_SENT_COPY as COPY } from '../constants/contact-constants';

export function VisitorSent({ replyTo, onAgain }: { replyTo: string; onAgain: () => void }) {
  const title = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    title.current?.focus({ preventScroll: true });
    title.current?.scrollIntoView({ block: 'center' });
  }, []);

  return (
    <div className='border-y border-[#1C1A17]/12 py-14 motion-safe:animate-item-in'>
      <h2 ref={title} tabIndex={-1} className='text-[38px] leading-none font-medium tracking-[-0.045em] outline-none sm:text-[52px]'>
        {COPY.title} <em className='block font-serif font-normal tracking-[-0.02em] text-[#5E6E4F]'>{COPY.accent}</em>
      </h2>
      <p className='mt-6 text-[16px] leading-relaxed text-[#4A463F]'>
        {COPY.body} <span className='font-medium wrap-anywhere text-[#1C1A17]'>{replyTo}</span>
      </p>
      <button
        type='button'
        onClick={onAgain}
        className='mt-8 cursor-pointer rounded-sm text-[15px] font-medium underline decoration-[#1C1A17]/30 underline-offset-4 outline-none transition-colors hover:decoration-[#1C1A17] focus-visible:ring-2 focus-visible:ring-[#5E6E4F] focus-visible:ring-offset-4 focus-visible:ring-offset-[#FBFAF7]'
      >
        {COPY.again}
      </button>
    </div>
  );
}
