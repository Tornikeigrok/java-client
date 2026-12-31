import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { AuthLeftContent } from '@/components/auth/auth-left-content';
import { BRAND_NAME } from '@/components/landing/constants/landing-header-constants';
import { AUTH_LEFT } from '@/components/auth/constants/auth-constants';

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

    it('shows the brand name with no dot after it', () => {
        const logo = screen.getByRole('link', { name: `${BRAND_NAME} home` });
        expect(logo).toHaveTextContent(new RegExp(`^${BRAND_NAME}$`));
        expect(logo.querySelector('.rounded-full')).not.toBeInTheDocument();
    });

    it('shows the quote and every proof point', () => {
        expect(screen.getByText(AUTH_LEFT.quoteAccent)).toBeInTheDocument();
        for (const point of AUTH_LEFT.proof) {
            expect(screen.getByText(point)).toBeInTheDocument();
        }
    });

    it('has no placeholders left', () => {
        expect(screen.getByRole('complementary')).not.toHaveTextContent(/[[\]]/);
    });

    it('hides the drawn lines from screen readers and uses no images', () => {
        const panel = screen.getByRole('complementary');
        expect(panel.querySelector('canvas')).toHaveAttribute('aria-hidden', 'true');
        expect(panel.querySelector('img')).not.toBeInTheDocument();
    });
});
