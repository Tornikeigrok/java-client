import { useMutation } from '@tanstack/react-query';
import { apiRequest, type ApiError } from '@/lib/utils/api-request';
import { BILLING_PORTAL_ENDPOINT } from '../constants/settings-constants';

export function useCreateStripePortal() {
  return useMutation<{ url: string }, ApiError>({
    mutationFn: () => apiRequest(BILLING_PORTAL_ENDPOINT, 'POST'),
    onSuccess: ({ url }) => window.location.assign(url),
  });
}
