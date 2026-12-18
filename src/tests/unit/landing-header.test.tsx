import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { LandingHeader } from '@/components/landing/landing-header';
import { navLinks } from '@/components/landing/constants/landing-header-constants';
import { BRAND_NAME } from '@/components/landing/constants/landing-header-constants';

const renderHeader = () => {
    render(
        <MemoryRouter>
            <LandingHeader />
        </MemoryRouter>
    )
}

describe('LandingHeader (desktop)', () => {
    beforeEach(() => {
        renderHeader();
    });

    it('displays the brand name', () => {
        expect(screen.getByRole('link', { name: `${BRAND_NAME} home` } )).toBeInTheDocument();
    });

    it("shows the main nav links", () => {
        expect(screen.getByRole('navigation', { name: 'Main' })).toBeInTheDocument();
    });

    it('displays the Book Visit buttons', () => {
       expect(screen.getByRole('link', { name: 'Book a visit' })).toBeInTheDocument();
    });

    it('displays the links', () => {
        for(const label of navLinks.map(k => k.label)) {
            expect(screen.getByRole('link', { name: `${label}` })).toBeInTheDocument();
        }
    });
});
