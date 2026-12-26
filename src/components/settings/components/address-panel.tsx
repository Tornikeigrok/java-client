import type { SignInResponse } from '@/components/auth/hooks/use-login';
import { ADDRESS_COPY } from '../constants/address-constants';
import { addressLines } from '../utils/address-utils';
import { AddressModal } from './address-modal';

export function AddressPanel({ user }: { user: SignInResponse }) {
  const [street, place] = addressLines(user);

  return (
    <div className='flex flex-wrap items-center justify-between gap-x-6 gap-y-4'>
      {user.street ? (
        <address className='min-w-0 text-[15px] leading-relaxed font-medium wrap-anywhere text-[#1C1A17] not-italic'>
          {street}
          <span className='block text-[13px] font-normal text-[#7A7368]'>{place}</span>
        </address>
      ) : (
        <p className='flex flex-wrap items-baseline gap-x-2 gap-y-1 text-[15px] font-medium text-[#1C1A17]'>
          {ADDRESS_COPY.label}
          <span className='text-[13px] font-normal text-[#7A7368]'>{ADDRESS_COPY.body}</span>
        </p>
      )}
      <AddressModal user={user} />
    </div>
  );
}
