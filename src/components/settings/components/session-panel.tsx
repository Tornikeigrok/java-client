import { ArrowIcon } from '@/components/dashboard/utils/dashboard-header-shared-components';
import { SESSION_COPY } from '../constants/settings-constants';

interface SessionPanelProps {
  onLogout: () => void;
  isLoggingOut: boolean;
  failed: boolean;
}

export function SessionPanel({ onLogout, isLoggingOut, failed }: SessionPanelProps) {
  return (
    <div>
      <div className='flex items-center justify-between gap-6'>
        <p className='text-[15px] font-medium text-[#1C1A17]'>
          {SESSION_COPY.device}
          <span className='ml-2 text-[13px] font-normal text-[#7A7368]'>{SESSION_COPY.active}</span>
        </p>

        <button
          type='button'
          onClick={onLogout}
          disabled={isLoggingOut}
          className='group relative inline-flex shrink-0 items-center gap-1.5 py-1 text-[14px] font-semibold text-[#1C1A17] outline-none focus-visible:ring-2 focus-visible:ring-[#5E6E4F]/40 focus-visible:ring-offset-4 disabled:cursor-wait disabled:opacity-60'
        >
          {isLoggingOut ? SESSION_COPY.loggingOut : SESSION_COPY.logout}
          <ArrowIcon className='size-3.5 -rotate-45 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5' />
          <span
            aria-hidden='true'
            className='absolute inset-x-0 bottom-0 h-px origin-right scale-x-0 bg-[#1C1A17] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:origin-left group-hover:scale-x-100'
          />
        </button>
      </div>

      {failed && (
        <p role='alert' className='mt-3 text-[13px] text-[#A3412E]'>
          {SESSION_COPY.error}
        </p>
      )}
    </div>
  );
}
