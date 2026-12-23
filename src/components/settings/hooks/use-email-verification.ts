import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ME_QUERY_KEY, type SignInResponse } from '@/components/auth/hooks/use-login';
import { apiRequest, type ApiError } from '@/lib/utils/api-request';
import { 
  SEND_CODE_ENDPOINT, 
  VERIFY_EMAIL_ENDPOINT, 
  VERIFY_EMAIL_RESEND_ENDPOINT 
} from '../constants/settings-constants';

// The server emails the signed-in user, so no address is sent.
export function useSendEmailCode() {
  return useMutation<void, ApiError>({
    mutationFn: () => apiRequest(SEND_CODE_ENDPOINT, 'POST'),
  });
}

export function useVerifyEmail() {
  const queryClient = useQueryClient();
  return useMutation<void, ApiError, string>({
    // A string, never a number: codes can start with 0.
    mutationFn: (code) => apiRequest(VERIFY_EMAIL_ENDPOINT, 'POST', { code }),
    onSuccess: () => {
      queryClient.setQueryData<SignInResponse | null>(ME_QUERY_KEY, (user) => user && { ...user, verified: true });
    },
  });
}

export function useResendVerifyCode() {
  return useMutation<void, ApiError>({
    mutationFn: () => apiRequest(VERIFY_EMAIL_RESEND_ENDPOINT, 'GET'),
  })
}
