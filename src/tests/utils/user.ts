import type { SignInResponse } from '@/components/auth/hooks/use-login';

export const testUser: SignInResponse = {
    email: 'jane@example.com',
    firstName: 'Jane',
    lastName: 'Doe',
    verified: true,
};
