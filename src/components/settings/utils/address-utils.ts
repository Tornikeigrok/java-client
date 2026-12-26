import type { ApiError } from '@/lib/utils/api-request';
import { ADDRESS_MODAL_COPY } from '../constants/address-constants';

interface AddressParts {
  street?: string | null;
  unit?: string | null;
  city?: string | null;
  state?: string | null;
  zip?: string | null;
}

export function addressLines({ street, unit, city, state, zip }: AddressParts) {
  const place = [city, state].filter(Boolean).join(', ');
  return [[street, unit].filter(Boolean).join(', '), [place, zip].filter(Boolean).join(' ')];
}

export function addressErrorMessage({ status }: ApiError) {
  const { errors } = ADDRESS_MODAL_COPY;
  if (status === undefined) return errors.network;
  return status === 400 ? errors.invalid : errors.generic;
}
