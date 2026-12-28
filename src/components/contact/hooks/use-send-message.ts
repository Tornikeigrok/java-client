import { useMutation } from '@tanstack/react-query';
import { apiRequest, type ApiError } from '@/lib/utils/api-request';
import type { ContactValidationType } from '@/lib/utils/input-validation';
import { CONTACT_ENDPOINT } from '../constants/contact-constants';

export function useSendMessage() {
  return useMutation<void, ApiError, ContactValidationType>({
    mutationFn: (body) => apiRequest(CONTACT_ENDPOINT, 'POST', body),
  });
}
