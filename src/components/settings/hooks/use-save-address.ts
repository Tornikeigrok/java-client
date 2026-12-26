import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ME_QUERY_KEY, type SignInResponse } from '@/components/auth/hooks/use-login';
import { apiRequest, type ApiError } from '@/lib/utils/api-request';
import type { AddressValidationType } from '@/lib/utils/input-validation';
import { ADDRESS_SAVED_TOAST, SAVE_ADDRESS_ENDPOINT } from '../constants/address-constants';

export function useSaveAddress() {
  const queryClient = useQueryClient();
  return useMutation<void, ApiError, AddressValidationType>({
    mutationFn: (address) => apiRequest(SAVE_ADDRESS_ENDPOINT, 'PUT', address),
    onSuccess: (_, address) => {
      queryClient.setQueryData<SignInResponse | null>(ME_QUERY_KEY, (user) => user && { ...user, ...address, unit: address.unit || null });
      toast.success(ADDRESS_SAVED_TOAST.title, { description: ADDRESS_SAVED_TOAST.description });
    },
  });
}
