import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import sitemap from '../../../public/sitemap.xml?raw';
import { FAQS } from '@/components/landing/constants/landing-body-constants';
import { WORKPLACES, WORKPLACES_CONTACT, WORKPLACES_CTA } from '@/components/landing/constants/landing-workplaces-constants';
import {
    WORKPLACE_CLOSING,
    WORKPLACE_FAQS,
    WORKPLACE_FAQ_HEADING,
    WORKPLACE_HERO,
    WORKPLACE_LIMITS,
    WORKPLACE_META,
    WORKPLACE_PLACES,
    WORKPLACE_PLACES_HEADING,
    WORKPLACE_STEPS,
    WORKPLACE_STEPS_HEADING,
    WORKPLACE_URL,
} from '@/components/workplace/constants/workplace-constants';
import { WorkplacePage } from '@/components/workplace/workplace-page';
import { RELATED_SERVICES_TITLE } from '@/components/services/constants/service-page-constants';
import { HOME_SERVICE_SLUGS, homeServiceRoute } from '@/constants/services';

const nameOf = ({ title, accent }: { title: string; accent: string }) => `${title} ${accent}`;
const region = (name: string) => within(screen.getByRole('region', { name }));

beforeEach(() => {
    render(
        <MemoryRouter>
            <WorkplacePage />
        </MemoryRouter>,
    );
});

describe('WorkplacePage: search', () => {
    it('sets its title, description and canonical address, and can be indexed', async () => {
        await waitFor(() => expect(document.title).toBe(WORKPLACE_META.title));
        expect(document.head.querySelector('meta[name="description"]')).toHaveAttribute('content', WORKPLACE_META.description);
        expect(document.head.querySelector('link[rel="canonical"]')).toHaveAttribute('href', WORKPLACE_URL);
        expect(document.head.querySelector('meta[name="robots"]')).not.toBeInTheDocument();
    });

    it('uses the same address in the sitemap', () => {
        expect(sitemap).toContain(`<loc>${WORKPLACE_URL}</loc>`);
    });

    it('describes the service and the visible questions as structured data', () => {
        const schemas = [...document.querySelectorAll('script[type="application/ld+json"]')].map((script) => JSON.parse(script.textContent!));
        const service = schemas.find((schema) => schema['@type'] === 'Service');
        const faq = schemas.find((schema) => schema['@type'] === 'FAQPage');

        expect(schemas).toHaveLength(2);
        expect(service).toMatchObject({ url: WORKPLACE_URL, description: WORKPLACE_META.description, provider: { name: 'Dwellody' } });
        expect(faq.mainEntity.map((item: { name: string; acceptedAnswer: { text: string } }) => ({ q: item.name, a: item.acceptedAnswer.text }))).toEqual(WORKPLACE_FAQS);
    });

    it('has one h1, about workplace organizing', () => {
        const headings = screen.getAllByRole('heading', { level: 1 });
        expect(headings).toHaveLength(1);
        expect(headings[0]).toHaveTextContent(nameOf(WORKPLACE_HERO));
        expect(headings[0]).toHaveTextContent(/workplace organizing/i);
    });
});

describe('WorkplacePage: content', () => {
    it('shows every kind of workplace with its spaces', () => {
        const places = region(nameOf(WORKPLACE_PLACES_HEADING));
        for (const { name, body, spaces } of WORKPLACE_PLACES) {
            const card = within(places.getByRole('heading', { level: 3, name }).closest('li')!);
            expect(card.getByText(body)).toBeInTheDocument();
            expect(card.getAllByRole('listitem').map((item) => item.textContent)).toEqual(spaces);
        }
    });

    it('covers the same workplaces as the homepage', () => {
        expect(WORKPLACE_PLACES.map(({ name }) => name)).toEqual(WORKPLACES.map(({ name }) => name));
    });

    it('shows the steps in order', () => {
        const steps = region(nameOf(WORKPLACE_STEPS_HEADING)).getAllByRole('listitem');
        expect(steps).toHaveLength(WORKPLACE_STEPS.length);
        WORKPLACE_STEPS.forEach(({ title, body }, i) => {
            expect(within(steps[i]).getByRole('heading', { level: 3, name: title })).toBeInTheDocument();
            expect(within(steps[i]).getByText(body)).toBeInTheDocument();
        });
    });

    it('says what is left out', () => {
        const items = region(WORKPLACE_LIMITS.title).getAllByRole('listitem').map((item) => item.textContent);
        expect(items).toEqual(WORKPLACE_LIMITS.items);
    });

    it('opens an answer when its question is clicked', async () => {
        const [{ q, a }] = WORKPLACE_FAQS;
        const faq = region(nameOf(WORKPLACE_FAQ_HEADING));
        const details = faq.getByText(q).closest('details')!;
        expect(details).not.toHaveAttribute('open');

        await userEvent.click(faq.getByText(q));

        expect(details).toHaveAttribute('open');
        expect(within(details).getByText(a)).toBeInTheDocument();
    });
});

describe('WorkplacePage: links', () => {
    it('offers a quote at the top and the bottom', () => {
        for (const name of [nameOf(WORKPLACE_HERO), nameOf(WORKPLACE_CLOSING)]) {
            expect(region(name).getByRole('link', { name: WORKPLACES_CTA.label })).toHaveAttribute('href', '/contact?service=Workplace');
        }
    });

    it('links to the contact page and back to home organizing', () => {
        expect(screen.getByRole('link', { name: WORKPLACES_CONTACT.label })).toHaveAttribute('href', '/contact');
        expect(screen.getByRole('link', { name: WORKPLACE_CLOSING.home.label })).toHaveAttribute('href', '/');
    });
});

describe('WorkplacePage: related services', () => {
    it('links to every home service', () => {
        const related = within(screen.getByRole('navigation', { name: RELATED_SERVICES_TITLE })).getAllByRole('link');
        expect(related.map((link) => link.getAttribute('href'))).toEqual(HOME_SERVICE_SLUGS.map(homeServiceRoute));
    });
});

describe('WorkplacePage: regressions', () => {
    it('never repeats an answer from the homepage', () => {
        const homeAnswers = FAQS.map(({ a }) => a);
        for (const { a } of WORKPLACE_FAQS) expect(homeAnswers).not.toContain(a);
    });

    it('has no duplicate ids', () => {
        const ids = [...document.querySelectorAll('[id]')].map(({ id }) => id);
        expect(new Set(ids).size).toBe(ids.length);
    });

    it('has no links to sections that are not on the page', () => {
        for (const link of screen.getAllByRole('link')) expect(link.getAttribute('href')).toMatch(/^\//);
    });
});
