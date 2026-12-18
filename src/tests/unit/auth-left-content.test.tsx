import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { AuthLeftContent } from '@/components/auth/login/auth-left-content';
import { BRAND_NAME } from '@/components/landing/constants/landing-header-constants';
import { AUTH_LEFT, AUTH_PHOTO } from '@/components/auth/login/constants/auth-constants';

describe('AuthLeftContent', () => {
    beforeEach(() => {
        render(
            <MemoryRouter>
                <AuthLeftContent />
            </MemoryRouter>
        );
    });

    it('is a side panel next to the form', () => {
        expect(screen.getByRole('complementary')).toBeInTheDocument();
    });

    it('links the wordmark home', () => {
        expect(screen.getByRole('link', { name: `${BRAND_NAME} home` })).toHaveAttribute('href', '/');
    });

    it('shows the photo with alt text, loaded with high priority', () => {
        const photo = screen.getByRole('img', { name: AUTH_PHOTO.alt });
        expect(photo).toHaveAttribute('src', AUTH_PHOTO.src);
        expect(photo).toHaveAttribute('fetchpriority', 'high');
    });

    it('shows the chip, quote and every proof point', () => {
        expect(screen.getByText(AUTH_LEFT.chipTitle)).toBeInTheDocument();
        expect(screen.getByText(AUTH_LEFT.chipBody)).toBeInTheDocument();
        expect(screen.getByText(AUTH_LEFT.quoteAccent)).toBeInTheDocument();
        for (const point of AUTH_LEFT.proof) {
            expect(screen.getByText(point)).toBeInTheDocument();
        }
    });
});
