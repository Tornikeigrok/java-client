import { useEffect, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Link, useParams, useSearchParams } from 'react-router';
import { toast } from 'sonner';
import { DASHBOARD_HOME_ROUTE } from '@/components/dashboard/constants/dashboard-header-constants';
import { CLIP, startAt } from '@/components/dashboard/utils/dashboard-booking-shared-components';
import { ArrowIcon } from '@/components/dashboard/utils/dashboard-header-shared-components';
import { VisitsEmpty } from '@/components/visits/components/visits-section';
import { QuoteDetails } from './components/quote-details';
import { QuotePanel } from './components/quote-panel';
import { QuoteSteps } from './components/quote-steps';
import { DEPOSIT_PAID_TOAST, PAYMENT_PARAM, QUOTE_BACK, QUOTE_COPY, QUOTE_ERRORS, QUOTE_HEADING, QUOTE_META, QUOTE_MOTION as MOTION } from './constants/quotes-constants';
import { useQuote, type Quote } from './hooks/use-quote';
import { isMissing, quoteStage } from './utils/quotes-utils';

const TEXT_LINK = 'mt-5 inline-block cursor-pointer border-b border-[#1C1A17]/40 pb-0.5 text-[15px] text-[#1C1A17] transition-colors hover:border-[#1C1A17]';

function QuoteContent({ quote, paid }: { quote: Quote; paid: boolean }) {
  const queryClient = useQueryClient();
  const status = quoteStage(quote);
  const { title, accent, body } = QUOTE_HEADING[status];
  const headingRef = useRef<HTMLHeadingElement>(null);
  const shownStatus = useRef(status);

  // Answering removes the button that had focus. The new heading says what happened, so focus goes there.
  useEffect(() => {
    if (shownStatus.current === status) return;
    shownStatus.current = status;
    headingRef.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
    if (paid) queryClient.invalidateQueries({ queryKey: ['/api/bookings'] });
  }, [status, paid, queryClient]);

  return (
    <>
      <QuoteSteps status={status} />
      <Link
        to={QUOTE_BACK.to}
        className='group mt-8 inline-flex items-center gap-2.5 rounded-sm text-[15px] font-medium text-[#3E4A34] outline-none transition-colors hover:text-[#1C1A17] focus-visible:ring-2 focus-visible:ring-[#5E6E4F] focus-visible:ring-offset-4 focus-visible:ring-offset-[#FBFAF7] lg:mt-10'
      >
        <ArrowIcon className='size-4 rotate-180 transition-transform duration-300 group-hover:-translate-x-0.5' />
        {QUOTE_BACK.label}
      </Link>
      <h1 ref={headingRef} tabIndex={-1} className='mt-5 font-serif text-[52px] leading-[0.95] tracking-[-0.025em] text-[#1C1A17] outline-none lg:text-[76px]'>
        <span key={title} className={`${CLIP} pb-[0.12em]`}>
          <span className='block motion-safe:animate-rise-in' style={startAt(MOTION.title)}>{title}</span>
        </span>{' '}
        <em key={accent} className={`${CLIP} -mt-[0.12em] pb-[0.2em] tracking-[-0.015em] text-[#5E6E4F]`}>
          <span className='block motion-safe:animate-rise-in' style={startAt(MOTION.title + MOTION.titleGap)}>{accent}</span>
        </em>
      </h1>
      <p key={body} className='mt-1 max-w-[72ch] text-[16px] leading-relaxed text-pretty text-[#5F594F] motion-safe:animate-item-in lg:text-[17px]' style={startAt(MOTION.title + 2 * MOTION.titleGap)}>
        {body}
      </p>
      <div className='mt-8 grid gap-x-16 gap-y-10 lg:mt-10 lg:grid-cols-[1fr_420px]'>
        <QuotePanel quote={quote} paid={paid} />
        <QuoteDetails quote={quote} />
      </div>
    </>
  );
}

// Where the "your quote is ready" email leads (by quote id) and the visits page (by booking id): the price, what it covers, and the customer's answer.
export const Quotes = () => {
  const { quoteId, bookingId } = useParams();
  const [params, setParams] = useSearchParams();
  const paid = params.get(PAYMENT_PARAM.name) === PAYMENT_PARAM.success;
  const { data: quote, isPending, error, refetch } = useQuote(bookingId ? `booking/${Number(bookingId)}` : `${Number(quoteId)}`, paid);
  const confirmed = paid && quote?.status === 'ACCEPTED';
  const { notFound, failed } = QUOTE_ERRORS;

  useEffect(() => {
    if (!confirmed) return;
    const { id, title, description } = DEPOSIT_PAID_TOAST;
    toast.success(title, { id, description });
    setParams((current) => {
      current.delete(PAYMENT_PARAM.name);
      return current;
    }, { replace: true });
  }, [confirmed, setParams]);

  return (
    <main className='min-h-screen bg-[#FBFAF7]'>
      <title>{QUOTE_META.title}</title>
      <meta name='description' content={QUOTE_META.description} />
      <meta name='robots' content='noindex, nofollow' />

      <div className='mx-auto max-w-7xl px-4 pt-8 pb-20 lg:px-8 lg:pt-10 lg:pb-28'>
        {quote ? (
          <QuoteContent key={quote.id} quote={quote} paid={paid} />
        ) : isPending ? (
          <p role='status' className='text-[15px] text-[#5F594F]'>{QUOTE_COPY.loading}</p>
        ) : (
          <div role='alert'>
            {error && isMissing(error) ? (
              <>
                <VisitsEmpty title={notFound.title} body={notFound.body} />
                <Link to={DASHBOARD_HOME_ROUTE} className={TEXT_LINK}>{notFound.back}</Link>
              </>
            ) : (
              <>
                <VisitsEmpty title={failed.title} body={failed.body} />
                <button type='button' onClick={() => refetch()} className={TEXT_LINK}>{failed.retry}</button>
              </>
            )}
          </div>
        )}
      </div>
    </main>
  );
};
