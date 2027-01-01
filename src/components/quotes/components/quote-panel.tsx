import { useState } from 'react';
import { Link } from 'react-router';
import { DASHBOARD_CONTACT_ROUTE } from '@/components/dashboard/constants/dashboard-header-constants';
import { startAt } from '@/components/dashboard/utils/dashboard-booking-shared-components';
import { ArrowIcon, CheckIcon } from '@/components/dashboard/utils/dashboard-header-shared-components';
import { LONG_PRICE_LENGTH, QUOTE_BALANCE, QUOTE_COPY as COPY, QUOTE_EYEBROW, QUOTE_MOTION as MOTION, QUOTE_RESULT } from '../constants/quotes-constants';
import type { Quote } from '../hooks/use-quote';
import { daysUntil, formatPrice, quoteStage } from '../utils/quotes-utils';
import { AcceptQuote } from './accept-quote';
import { DeclineQuote } from './decline-quote';

const PRIMARY =
  'group relative flex min-h-14 w-full cursor-pointer items-center justify-center rounded-xl bg-[#3E4A34] px-12 text-[17px] font-medium text-[#FBFAF7] outline-none transition-colors duration-300 hover:bg-[#5E6E4F] focus-visible:ring-2 focus-visible:ring-[#5E6E4F] focus-visible:ring-offset-3 focus-visible:ring-offset-[#F1EDE4]';

const PrimaryArrow = () => <ArrowIcon className='absolute right-5 size-5 transition-transform duration-300 group-hover:translate-x-1' />;

function OpenQuote({ quote }: { quote: Quote }) {
  const [now] = useState(() => new Date());
  const { expiresAt } = quote;
  const deadline = new Date(expiresAt);

  return (
    <>
      <div className='flex items-end justify-between gap-4'>
        <p className='text-[14px] text-[#6B655B]'>
          {COPY.acceptBy}
          <time dateTime={expiresAt} className='mt-0.5 block text-[16px] font-medium tracking-[-0.01em] text-[#1C1A17]'>
            {deadline.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </time>
        </p>
        <p className='flex shrink-0 items-center gap-2 text-[14px] leading-6 text-[#5F594F] tabular-nums'>
          <span aria-hidden='true' className='size-2 rounded-full bg-[#C9963F]' />
          {COPY.daysLeft(daysUntil(deadline, now))}
        </p>
      </div>

      <div className='mt-7 space-y-2'>
        <AcceptQuote quote={quote}>
          <button type='button' className={PRIMARY}>
            {COPY.accept}
            <PrimaryArrow />
          </button>
        </AcceptQuote>
        <DeclineQuote quoteId={quote.id} />
      </div>
    </>
  );
}

function ClosedQuote({ status }: { status: keyof typeof QUOTE_RESULT }) {
  const { label, link } = QUOTE_RESULT[status];
  const accepted = status === 'ACCEPTED' || status === 'COMPLETED';
  return (
    <>
      <p className='flex items-center gap-3 text-[16px] font-medium text-[#1C1A17]'>
        {accepted ? (
          <span aria-hidden='true' className='grid size-6 place-items-center rounded-full bg-[#3E4A34] text-[#FBFAF7]'><CheckIcon className='size-3' /></span>
        ) : (
          <span aria-hidden='true' className='size-2 rounded-full border border-[#7A7368]' />
        )}
        {label}
      </p>
      <Link to={link.to} className={`${PRIMARY} mt-7`}>
        {link.label}
        <PrimaryArrow />
      </Link>
    </>
  );
}

// The price and what to do about it. Stays in view beside the details on a desktop, and comes first on a phone.
export function QuotePanel({ quote, paid }: { quote: Quote; paid: boolean }) {
  const { id, price, deposit, balanceStatus } = quote;
  const status = quoteStage(quote);
  const balance = balanceStatus && QUOTE_BALANCE[balanceStatus];
  const amount = formatPrice(price);
  const lapsed = status === 'DECLINED' || status === 'EXPIRED' || status === 'CANCELLED';

  return (
    <section aria-labelledby='price-title' className='self-start rounded-xl bg-[#F1EDE4] p-6 motion-safe:animate-item-in sm:p-8 lg:sticky lg:top-24 lg:order-last' style={startAt(MOTION.panel)}>
      <h2 id='price-title' className={QUOTE_EYEBROW}>{COPY.price}</h2>
      <p
        className={`mt-3 font-serif leading-[0.9] tracking-[-0.03em] wrap-anywhere tabular-nums 
          ${amount.length > LONG_PRICE_LENGTH ? 'text-[56px]' : 'text-[80px] sm:text-[92px]'} 
          ${
          lapsed ? 'text-[#7A7368] line-through decoration-1' : 'text-[#1C1A17]'}`}
      >
        {amount}
      </p>
      {!lapsed && (
        <dl className='mt-6 space-y-2 text-[15px] text-[#5F594F] tabular-nums'>
          <div className='flex justify-between gap-4'>
            <dt>{status === 'SENT' ? COPY.deposit : COPY.depositPaid}</dt>
            <dd className='font-medium text-[#1C1A17]'>{formatPrice(deposit)}</dd>
          </div>
          <div className='flex justify-between gap-4'>
            <dt>{balance ? balance.label : COPY.remaining}</dt>
            <dd className='font-medium text-[#1C1A17]'>{formatPrice(price - deposit)}</dd>
          </div>
        </dl>
      )}
      {balance && <p className='mt-4 text-[14px] leading-relaxed text-[#5F594F]'>{balance.note}</p>}

      <hr className='my-7 border-[#1C1A17]/15' />
      {status !== 'SENT' ? (
        <ClosedQuote status={status} />
      ) : paid ? (
        <p role='status' className='text-[16px] font-medium text-[#1C1A17]'>{COPY.confirmingPayment}</p>
      ) : (
        <OpenQuote quote={quote} />
      )}

      <p className='mt-6 text-center text-[14px] leading-relaxed text-[#6B655B]'>
        {COPY.question}{' '}
        <Link to={DASHBOARD_CONTACT_ROUTE} state={{ about: COPY.contactAbout(id) }} className='border-b border-[#1C1A17]/40 pb-0.5 whitespace-nowrap text-[#1C1A17] transition-colors hover:border-[#1C1A17]'>{COPY.contactUs}</Link>
      </p>
    </section>
  );
}
