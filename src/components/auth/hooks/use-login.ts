import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest, type ApiError } from "@/lib/utils/api-request";
import { useNavigate } from "react-router";
import { LOGOUT_ENDPOINT, SIGNIN_ROUTE } from "@/components/dashboard/constants/dashboard-header-constants";

export const ME_QUERY_KEY = ['/auth/me'];

// Login
export interface LoginBody {
    email: string;
    password: string;
}

export interface SignInResponse {
    id: number;
    email: string;
    firstName: string;
    lastName: string;
    verified: boolean;
    street?: string | null;
    unit?: string | null;
    city?: string | null;
    state?: string | null;
    zip?: string | null;
    feedbackGiven?: boolean;
}

const isQuoteId = (quoteId: number) => Number.isInteger(quoteId) && quoteId > 0;

export function signedInRoute(quoteId = 0) {
  return isQuoteId(quoteId) ? `/dashboard/quotes/${quoteId}` : '/dashboard';
}

export function useLogin(quoteId: number = 0) {
    const queryClient = useQueryClient();
    const navigate = useNavigate();
    return useMutation({
        mutationFn: (body: LoginBody) => apiRequest<SignInResponse>(`/api/auth/login`, 'POST', body),
        onSuccess: (user) => {
            queryClient.setQueryData(ME_QUERY_KEY, user);
            navigate(signedInRoute(quoteId), { replace: true });
        },
    });
}

// Register
export interface RegisterBody {
    firstName: string;
    lastName: string,
    email: string;
    password: string
}

export function useRegister() {
    const queryClient = useQueryClient();
    const navigate = useNavigate();
    return useMutation({
        mutationFn: (body: RegisterBody) => apiRequest<SignInResponse>(`/api/auth/register`, 'POST', body),
        onSuccess: (user) => {
            queryClient.setQueryData(ME_QUERY_KEY, user);
            navigate('/dashboard', { replace: true });
        },
    });
}

const unlessSignedOut = ({ state }: { state: { error: ApiError | null } }) => state.error?.status !== 401;

export function useMe() {
    return useQuery<SignInResponse, ApiError>({
        queryKey: ME_QUERY_KEY,
        queryFn: () => apiRequest('/api/auth/validate', 'GET'),
        retry: false,
        refetchOnWindowFocus: unlessSignedOut,
        refetchOnReconnect: unlessSignedOut,
    })
}

export function useLogout() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  return useMutation({
    mutationFn: () => apiRequest<void>(LOGOUT_ENDPOINT, 'POST'),
    onSuccess: () => {
      queryClient.setQueryData(ME_QUERY_KEY, null);
      navigate(SIGNIN_ROUTE, { replace: true });
    },
  });
}

export function useContinueWithGoogle(quoteId: number = 0) {
    const query = isQuoteId(quoteId) ? `?quoteId=${quoteId}` : '';
    return useMutation({
        mutationFn: () => apiRequest<{ url: string }>(`/api/auth/oauth/google/authorization${query}`, "POST"),
        onSuccess: ({ url }) => {
            window.location.href = url;
        }
    })
}
