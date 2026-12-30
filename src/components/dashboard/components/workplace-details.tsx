import { useRef } from 'react';
import { useMe } from '@/components/auth/hooks/use-login';
import { addressLines } from '@/components/settings/utils/address-utils';
import { BUSINESS_NAME_MAX_LENGTH, ROOM_SELECTION_MOTION as MOTION, VISIT_ADDRESS_MAX_LENGTH, WORKPLACE_COPY } from '../constants/dashboard-room-selection-constants';
import type { BookingDraft, RoomSelectionErrors } from '../utils/dashboard-booking-draft-utils';
import { startAt } from '../utils/dashboard-booking-shared-components';

const LABEL = 'text-[14px] text-[#6B655B]';
const INPUT =
  'h-13 w-full scroll-my-40 rounded-none border-b border-[#1C1A17]/30 bg-transparent text-[20px] text-[#1C1A17] outline-none transition-[border-color,box-shadow] placeholder:text-[#7A7368] focus:border-[#5E6E4F] focus:shadow-[0_1px_0_0_#5E6E4F] aria-invalid:border-[#9B3D2E] sm:text-[22px]';
const ERROR = 'mt-2.5 text-[15px] text-[#9B3D2E] empty:hidden';

interface WorkplaceDetailsProps {
  draft: BookingDraft;
  errors: RoomSelectionErrors;
  onFill: (form: HTMLFormElement) => void;
}

export function WorkplaceDetails({ draft, errors, onFill }: WorkplaceDetailsProps) {
  const { data: user } = useMe();
  const addressRef = useRef<HTMLInputElement>(null);
  const { title, hint, businessName, visitAddress, useSaved } = WORKPLACE_COPY.details;

  const fillSavedAddress = () => {
    const input = addressRef.current;
    if (!input?.form || !user) return;
    input.value = addressLines(user).join(', ');
    input.focus();
    onFill(input.form);
  };

  return (
    <section aria-labelledby='workplace-title' className='mt-14 px-4 motion-safe:animate-item-in sm:px-6 lg:mt-16' style={startAt(MOTION.notes)}>
      <h2 id='workplace-title' className='text-[26px] font-medium tracking-[-0.035em] text-[#1C1A17]'>{title}</h2>
      <p className='mt-1.5 text-[15px] leading-relaxed text-[#6B655B]'>{hint}</p>

      <div className='mt-7 grid gap-7'>
        <div>
          <label htmlFor='business-name' className={LABEL}>{businessName.label}</label>
          <input
            id='business-name'
            name='businessName'
            type='text'
            autoComplete='organization'
            maxLength={BUSINESS_NAME_MAX_LENGTH}
            defaultValue={draft.businessName}
            placeholder={businessName.placeholder}
            aria-invalid={!!errors.businessName}
            aria-describedby='business-name-error'
            className={INPUT}
          />
          <p id='business-name-error' role='alert' className={ERROR}>{errors.businessName?.[0]}</p>
        </div>
        <div>
          <div className='flex flex-wrap items-baseline justify-between gap-x-5 gap-y-1'>
            <label htmlFor='visit-address' className={LABEL}>{visitAddress.label}</label>
            {user?.street && (
              <button
                type='button'
                onClick={fillSavedAddress}
                className='cursor-pointer rounded-sm text-[14px] text-[#1C1A17] underline decoration-[#1C1A17]/40 underline-offset-4 outline-none transition-colors hover:decoration-[#1C1A17] focus-visible:ring-2 focus-visible:ring-[#5E6E4F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FBFAF7]'
              >
                {useSaved}
              </button>
            )}
          </div>
          <input
            ref={addressRef}
            id='visit-address'
            name='visitAddress'
            type='text'
            maxLength={VISIT_ADDRESS_MAX_LENGTH}
            defaultValue={draft.visitAddress}
            placeholder={visitAddress.placeholder}
            aria-invalid={!!errors.visitAddress}
            aria-describedby='visit-address-error'
            className={INPUT}
          />
          <p id='visit-address-error' role='alert' className={ERROR}>{errors.visitAddress?.[0]}</p>
        </div>
      </div>
    </section>
  );
}
