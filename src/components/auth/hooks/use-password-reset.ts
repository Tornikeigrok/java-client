import { useMutation } from '@tanstack/react-query';
import { apiRequest, type ApiError } from '@/lib/utils/api-request';
import { FORGOT_PASSWORD_ENDPOINT, RESET_PASSWORD_ENDPOINT } from '../constants/auth-constants';

export interface ForgotPasswordBody {
  email: string;
}

export interface ResetPasswordBody {
  email: string;
  code: string;
  password: string;
}

// Succeeds for any valid email, whether or not it has an account.
export function useForgotPassword() {
  return useMutation<void, ApiError, ForgotPasswordBody>({
    mutationFn: (body) => apiRequest(FORGOT_PASSWORD_ENDPOINT, 'POST', body),
  });
}

export function useResetPassword() {
  return useMutation<void, ApiError, ResetPasswordBody>({
    mutationFn: (body) => apiRequest(RESET_PASSWORD_ENDPOINT, 'POST', body),
  });
}
