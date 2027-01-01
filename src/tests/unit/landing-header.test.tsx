import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { LandingHeader } from '@/components/landing/landing-header';
import { CONTACT_ROUTE } from '@/components/dashboard/constants/dashboard-header-constants';
import { CONTACT_LABEL, navLinks } from '@/components/landing/constants/landing-header-constants';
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

    it('shows the brand name with no dot after it', () => {
        const logo = screen.getByRole('link', { name: `${BRAND_NAME} home` });
        expect(logo).toHaveTextContent(new RegExp(`^${BRAND_NAME}$`));
        expect(logo.querySelector('.rounded-full')).not.toBeInTheDocument();
    });

    it("shows the main nav links", () => {
        expect(screen.getByRole('navigation', { name: 'Main' })).toBeInTheDocument();
    });

    it('displays the Book Visit buttons', () => {
       expect(screen.getByRole('link', { name: 'Book a visit' })).toHaveAttribute('href', '/signin');
    });

    it('links to the contact page, and no longer to the reviews', () => {
        expect(screen.getByRole('link', { name: CONTACT_LABEL })).toHaveAttribute('href', CONTACT_ROUTE);
        expect(screen.queryByRole('link', { name: 'Reviews' })).not.toBeInTheDocument();
    });

    it('displays the links', () => {
        for(const label of navLinks.map(k => k.label)) {
            expect(screen.getByRole('link', { name: `${label}` })).toBeInTheDocument();
        }
    });
});

describe('LandingHeader (desktop): nav highlight', () => {
    // Shares the dashboard's glide highlight: the first decorative span in the nav.
    const highlight = () => {
        const nav = screen.getByRole('navigation', { name: 'Main' });
        return { nav, pill: nav.querySelector(':scope > span[aria-hidden="true"]')! };
    };

    beforeEach(() => {
        renderHeader();
    });

    it('has no underline markers inside the links any more', () => {
        for (const label of navLinks.map((k) => k.label)) {
            expect(screen.getByRole('link', { name: label }).querySelector('span')).toBeNull();
        }
    });

    it('shows the highlight while hovering a link and hides it on leaving the nav', () => {
        const { nav, pill } = highlight();
        expect(pill).toHaveClass('opacity-0');

        fireEvent.mouseEnter(screen.getByRole('link', { name: navLinks[1].label }));
        expect(pill).toHaveClass('opacity-100');

        fireEvent.mouseLeave(nav);
        expect(pill).toHaveClass('opacity-0');
    });

    it('highlights the contact link like the others', () => {
        const { pill } = highlight();

        fireEvent.mouseEnter(screen.getByRole('link', { name: CONTACT_LABEL }));
        expect(pill).toHaveClass('opacity-100');
    });

    it('follows keyboard focus too', () => {
        const { pill } = highlight();
        const link = screen.getByRole('link', { name: navLinks[2].label });

        act(() => link.focus());
        expect(pill).toHaveClass('opacity-100');

        act(() => link.blur());
        expect(pill).toHaveClass('opacity-0');
    });
});

