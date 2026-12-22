import type { SignInResponse } from '@/components/auth/hooks/use-login';

export const testUser: SignInResponse = {
    id: 1,
    email: 'jane@example.com',
    firstName: 'Jane',
    lastName: 'Doe',
    verified: true,
};
