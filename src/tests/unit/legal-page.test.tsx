import { render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { CONTACT_ROUTE } from '@/components/dashboard/constants/dashboard-header-constants';
import { FOOTER_LEGAL_LINKS } from '@/components/landing/constants/landing-footer-constants';
import { BRAND_NAME } from '@/components/landing/constants/landing-header-constants';
import { LEGAL_COPY, LEGAL_UPDATED } from '@/components/legal/constants/legal-constants';
import { PRIVACY } from '@/components/legal/constants/privacy-constants';
import { TERMS } from '@/components/legal/constants/terms-constants';
import { PrivacyPage } from '@/pages/privacy-page';
import { TermsPage } from '@/pages/terms-page';

describe.each([
    { name: 'Terms', Page: TermsPage, doc: TERMS },
    { name: 'Privacy', Page: PrivacyPage, doc: PRIVACY },
])('$name page', ({ Page, doc }) => {
    beforeEach(() => {
        render(
            <MemoryRouter>
                <Page />
            </MemoryRouter>,
        );
    });

    it('has its name as the only h1', () => {
        const headings = screen.getAllByRole('heading', { level: 1 });
        expect(headings).toHaveLength(1);
        expect(headings[0]).toHaveTextContent(`${doc.title} ${doc.accent}`);
    });

    it('sets the page title and description, and can appear in search results', async () => {
        await waitFor(() => expect(document.title).toBe(doc.meta.title));
        expect(document.head.querySelector('meta[name="description"]')).toHaveAttribute('content', doc.meta.description);
        expect(document.head.querySelector('meta[name="robots"]')).not.toBeInTheDocument();
    });

    it('shows the introduction and every point of the short version', () => {
        expect(screen.getByText(doc.intro)).toBeInTheDocument();
        const summary = within(screen.getByRole('region', { name: LEGAL_COPY.summary }));
        expect(summary.getAllByRole('listitem').map((item) => item.textContent)).toEqual(doc.summary);
    });

    it('shows the real date it was last updated', () => {
        expect(LEGAL_UPDATED).toMatch(/^(January|February|March|April|May|June|July|August|September|October|November|December)( \d{1,2})?,? \d{4}$/);
        expect(screen.getByText(`${LEGAL_COPY.updated} ${LEGAL_UPDATED}`)).toBeInTheDocument();
    });

    it('names the brand in its introduction, and no legal company anywhere', () => {
        expect(doc.intro).toContain(`${BRAND_NAME} (“we”, “us”)`);
        expect(document.body).not.toHaveTextContent(/legal company|business mailing address/i);
    });

    it('shows every section in full, with lists as lists', () => {
        for (const section of doc.sections) {
            const region = within(screen.getByRole('region', { name: section.title }));
            for (const block of section.body) {
                if (typeof block === 'string') expect(region.getByText(block)).toBeInTheDocument();
            }
            expect(region.queryAllByRole('listitem').map((item) => item.textContent)).toEqual(section.body.filter(Array.isArray).flat());
        }
    });

    it('links the contents to each section, in order', () => {
        const links = within(screen.getByRole('navigation', { name: LEGAL_COPY.contents })).getAllByRole('link');
        expect(links.map((link) => link.textContent)).toEqual(doc.sections.map((section) => section.title));
        links.forEach((link, i) => {
            const target = document.getElementById(link.getAttribute('href')!.slice(1));
            expect(target).toBe(screen.getByRole('region', { name: doc.sections[i].title }));
        });
    });

    it('links home, to booking, to both legal pages and to the contact page', () => {
        expect(screen.getByRole('link', { name: `${BRAND_NAME} home` })).toHaveAttribute('href', '/');
        expect(screen.getByRole('link', { name: LEGAL_COPY.book })).toHaveAttribute('href', '/signin');
        expect(screen.getByRole('link', { name: LEGAL_COPY.contact })).toHaveAttribute('href', CONTACT_ROUTE);
        const legal = within(screen.getByRole('navigation', { name: LEGAL_COPY.legalNav }));
        for (const link of FOOTER_LEGAL_LINKS) {
            expect(legal.getByRole('link', { name: link.label })).toHaveAttribute('href', link.to);
        }
    });

    it('has a unique id for every section', () => {
        const ids = doc.sections.map((section) => section.id);
        expect(new Set(ids).size).toBe(ids.length);
    });
});
