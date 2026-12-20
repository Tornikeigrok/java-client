import { QueryClient, useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/utils/api-request";


// Login
export interface LoginBody {
    email: string;
    password: string;
}

export interface SignInResponse {
    email: string;
    firstName: string;
    lastName: string;
    verified: boolean;
}

export function useLogin() {
    return useMutation({
        mutationFn: (body: LoginBody) => apiRequest<SignInResponse>(`/api/auth/login`, 'POST', body),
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
    return useMutation({
        mutationFn: (body: RegisterBody) => apiRequest<SignInResponse>(`/api/auth/register`, 'POST', body)
    });
}
