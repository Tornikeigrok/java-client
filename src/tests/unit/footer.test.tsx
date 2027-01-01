import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { Footer } from '@/components/landing/footer';
import { BRAND_NAME } from '@/components/landing/constants/landing-header-constants';
import { CONTACT_ROUTE } from '@/components/dashboard/constants/dashboard-header-constants';
import {
    FOOTER_BACK_TO_TOP,
    FOOTER_COLUMNS,
    FOOTER_LEGAL_LINKS,
    FOOTER_TAGLINE,
} from '@/components/landing/constants/landing-footer-constants';
import { SERVICE_LINKS } from '@/constants/services';

describe('Footer', () => {
    beforeEach(() => {
        render(
            <MemoryRouter>
                <Footer />
            </MemoryRouter>
        );
    });

    it('shows the brand link home and tagline', () => {
        expect(screen.getByRole('link', { name: `${BRAND_NAME} home` })).toHaveAttribute('href', '/');
        expect(screen.getByText(FOOTER_TAGLINE)).toBeInTheDocument();
    });

    it('shows the brand name with no dot after it', () => {
        const logo = screen.getByRole('link', { name: `${BRAND_NAME} home` });
        expect(logo).toHaveTextContent(new RegExp(`^${BRAND_NAME}$`));
        expect(logo.querySelector('.rounded-full')).not.toBeInTheDocument();
    });

    it('renders every column with its links', () => {
        const nav = within(screen.getByRole('navigation', { name: 'Footer' }));
        for (const col of FOOTER_COLUMNS) {
            // "Services" is both a column title and a link, so only match the title <p>.
            expect(nav.getByText(col.title, { selector: 'p' })).toBeInTheDocument();
            for (const link of col.links) {
                expect(nav.getAllByRole('link', { name: link.label }).some((a) => a.getAttribute('href') === link.href)).toBe(true);
            }
        }
    });

    it('links to the contact page, with no phone number', () => {
        expect(screen.getByRole('link', { name: 'Contact us' })).toHaveAttribute('href', CONTACT_ROUTE);
        for (const link of screen.getAllByRole('link')) expect(link.getAttribute('href')).not.toMatch(/^tel:/);
    });

    it('still links to the reviews, which the header no longer does', () => {
        expect(screen.getByRole('link', { name: 'Reviews' })).toHaveAttribute('href', '#reviews');
    });

    it('links to the workplace page', () => {
        expect(screen.getByRole('link', { name: 'Workplace organizing' })).toHaveAttribute('href', '/workplace-organizing');
    });

    it.each(SERVICE_LINKS)('links to the $label page', ({ label, href }) => {
        expect(screen.getByRole('link', { name: label })).toHaveAttribute('href', href);
    });

    it('has no placeholders left', () => {
        expect(document.body).not.toHaveTextContent(/[[\]]/);
    });

    it('links back to the top', () => {
        expect(screen.getByRole('link', { name: FOOTER_BACK_TO_TOP })).toHaveAttribute('href', '#');
    });

    it('shows the legal links', () => {
        for (const link of FOOTER_LEGAL_LINKS) {
            expect(screen.getByRole('link', { name: link.label })).toHaveAttribute('href', link.to);
        }
    });

    it('shows the copyright with the current year', () => {
        expect(screen.getByText(`© ${new Date().getFullYear()} ${BRAND_NAME}. All rights reserved.`)).toBeInTheDocument();
    });
});
