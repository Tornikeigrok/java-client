import { ArrowIcon } from '@/components/dashboard/utils/dashboard-header-shared-components';
import { BILLING_COPY as COPY } from '../constants/settings-constants';
import { useCreateStripePortal } from '../hooks/use-stripe-portal';

export const StripePortal = () => {
  const { mutate, isPending, error } = useCreateStripePortal();
  const empty = error?.status === 404;

  return (
    <div>
      <div className='flex flex-wrap items-center justify-between gap-x-6 gap-y-4'>
        <p role='status' className='flex flex-wrap items-baseline gap-x-2 gap-y-1 text-[15px] font-medium text-[#1C1A17]'>
          {empty ? COPY.empty : COPY.label}
          <span className='text-[13px] font-normal text-[#7A7368]'>{empty ? COPY.emptyBody : COPY.body}</span>
        </p>
        {!empty && (
          <button
            type='button'
            onClick={() => mutate()}
            disabled={isPending}
            aria-busy={isPending}
            className='group inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-full bg-[#E6E7D8] px-4 text-[14px] font-semibold text-[#3E4A34] transition-colors duration-300 hover:bg-[#DADDC8] focus-visible:ring-4 focus-visible:ring-[#5E6E4F]/30 focus-visible:outline-none disabled:cursor-wait disabled:opacity-60'
          >
            {isPending ? COPY.opening : COPY.open}
            <ArrowIcon className='size-3.5 -rotate-45 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5' />
          </button>
        )}
      </div>

      {error && !empty && (
        <p role='alert' className='mt-3 text-[13px] text-[#A3412E]'>
          {error.status === 429 ? COPY.tooMany : COPY.error}
        </p>
      )}
    </div>
  );
};
