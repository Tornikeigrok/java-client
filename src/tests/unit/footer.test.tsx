import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { Footer } from '@/components/landing/footer';
import { BRAND_NAME } from '@/components/landing/constants/landing-header-constants';
import {
    FOOTER_COLUMNS,
    FOOTER_LEGAL_LINKS,
    FOOTER_SERVICE_AREA,
    FOOTER_TAGLINE,
} from '@/components/landing/constants/landing-footer-constants';

describe('Footer', () => {
    beforeEach(() => {
        render(
            <MemoryRouter>
                <Footer />
            </MemoryRouter>
        );
    });

    it('shows the brand link home, tagline and service area', () => {
        expect(screen.getByRole('link', { name: `${BRAND_NAME} home` })).toHaveAttribute('href', '/');
        expect(screen.getByText(FOOTER_TAGLINE)).toBeInTheDocument();
        expect(screen.getByText(FOOTER_SERVICE_AREA)).toBeInTheDocument();
    });

    it('renders every column with its links', () => {
        const nav = within(screen.getByRole('navigation', { name: 'Footer' }));
        for (const col of FOOTER_COLUMNS) {
            // "Services" is both a column title and a link, so only match the title <p>.
            expect(nav.getByText(col.title, { selector: 'p' })).toBeInTheDocument();
            for (const link of col.links) {
                if (link.href) {
                    expect(nav.getAllByRole('link', { name: link.label }).some((a) => a.getAttribute('href') === link.href)).toBe(true);
                } else {
                    // Links without href (e.g. opening hours) are plain text, not dead links.
                    expect(nav.queryByRole('link', { name: link.label })).not.toBeInTheDocument();
                    expect(nav.getByText(link.label)).toBeInTheDocument();
                }
            }
        }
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
