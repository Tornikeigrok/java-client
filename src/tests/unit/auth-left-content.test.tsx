import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { AuthLeftContent } from '@/components/auth/auth-left-content';
import { BRAND_NAME } from '@/components/landing/constants/landing-header-constants';
import { AUTH_LEFT, SHELF_ITEMS } from '@/components/auth/constants/auth-constants';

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

    it('draws the shelf with every labelled box', () => {
        for (const item of SHELF_ITEMS.filter((i) => i.label)) {
            expect(screen.getByText(item.label!)).toBeInTheDocument();
        }
        expect(screen.getByText(AUTH_LEFT.hint)).toBeInTheDocument();
    });

    it('shows the quote and every proof point', () => {
        expect(screen.getByText(AUTH_LEFT.quoteAccent)).toBeInTheDocument();
        for (const point of AUTH_LEFT.proof) {
            expect(screen.getByText(point)).toBeInTheDocument();
        }
    });
});
