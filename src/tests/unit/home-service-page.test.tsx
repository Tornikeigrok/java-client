import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import sitemap from '../../../public/sitemap.xml?raw';
import { ROOMS as BOOKING_ROOMS } from '@/components/dashboard/constants/dashboard-room-selection-constants';
import { FAQS, SERVICES } from '@/components/landing/constants/landing-body-constants';
import { HOME_SERVICES } from '@/components/services/constants/home-services-constants';
import { RELATED_SERVICES_TITLE } from '@/components/services/constants/service-page-constants';
import { HomeServicePage } from '@/components/services/home-service-page';
import { WORKPLACE_FAQS, WORKPLACE_HERO } from '@/components/workplace/constants/workplace-constants';
import { PAGE_META } from '@/constants/page-meta';
import { SERVICE_AREA } from '@/constants/service-area';
import { HOME_SERVICE_SLUGS, SERVICE_LINKS, type HomeServiceSlug } from '@/constants/services';

const nameOf = ({ title, accent }: { title: string; accent: string }) => `${title} ${accent}`;
const region = (name: string) => within(screen.getByRole('region', { name }));
const pageOf = (slug: HomeServiceSlug) => (
    <MemoryRouter>
        <HomeServicePage slug={slug} />
    </MemoryRouter>
);

const CONTACT_SERVICE: Record<HomeServiceSlug, string> = {
    'closet-organizing': 'Closet',
    'kitchen-pantry-organizing': 'Kitchen & pantry',
    'garage-basement-organizing': 'Garage & basement',
    'whole-home-organizing': 'Whole home',
};

const H1_TOPICS: Record<HomeServiceSlug, RegExp> = {
    'closet-organizing': /closet organizing/i,
    'kitchen-pantry-organizing': /kitchen & pantry organizing/i,
    'garage-basement-organizing': /garage & basement organizing/i,
    'whole-home-organizing': /decluttering & whole home organizing/i,
};

describe.each(HOME_SERVICE_SLUGS)('HomeServicePage: %s', (slug) => {
    const content = HOME_SERVICES[slug];
    const url = `https://dwellody.com/${slug}`;

    beforeEach(() => {
        render(pageOf(slug));
    });

    it('sets its title, description and canonical address, and can be indexed', async () => {
        await waitFor(() => expect(document.title).toBe(PAGE_META[slug].title));
        expect(document.head.querySelector('meta[name="description"]')).toHaveAttribute('content', PAGE_META[slug].description);
        expect(document.head.querySelector('link[rel="canonical"]')).toHaveAttribute('href', url);
        expect(document.head.querySelector('meta[name="robots"]')).not.toBeInTheDocument();
    });

    it('is in the sitemap once, at the same address', () => {
        expect(sitemap.split(`<loc>${url}</loc>`)).toHaveLength(2);
    });

    it('describes the service and the visible questions as structured data', () => {
        const schemas = [...document.querySelectorAll('script[type="application/ld+json"]')].map((script) => JSON.parse(script.textContent!));
        const service = schemas.find((schema) => schema['@type'] === 'Service');
        const faq = schemas.find((schema) => schema['@type'] === 'FAQPage');

        expect(schemas).toHaveLength(2);
        expect(service).toMatchObject({ name: content.name, url, description: PAGE_META[slug].description, provider: { name: 'Dwellody' } });
        expect(service.areaServed.map(({ name }: { name: string }) => name)).toEqual(['North Bethesda, MD', 'Bethesda, MD', 'Rockville, MD', 'Chevy Chase, MD']);
        expect(faq.mainEntity.map((item: { name: string; acceptedAnswer: { text: string } }) => ({ q: item.name, a: item.acceptedAnswer.text }))).toEqual(content.faqs);
    });

    it('has one h1 that names the service, and says where it is offered', () => {
        const headings = screen.getAllByRole('heading', { level: 1 });
        expect(headings).toHaveLength(1);
        expect(headings[0]).toHaveTextContent(nameOf(content.hero));
        expect(headings[0]).toHaveTextContent(H1_TOPICS[slug]);
        expect(region(nameOf(content.hero)).getByText(content.hero.body)).toHaveTextContent(SERVICE_AREA);
    });

    it('shows every space with what it covers', () => {
        const places = region(nameOf(content.placesHeading));
        expect(places.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)).toEqual(content.places.map(({ name }) => name));
        for (const { name, body, spaces } of content.places) {
            const card = within(places.getByRole('heading', { level: 3, name }).closest('li')!);
            expect(card.getByText(body)).toBeInTheDocument();
            expect(card.getAllByRole('listitem').map((item) => item.textContent)).toEqual(spaces);
        }
    });

    it('shows the steps in order', () => {
        const steps = region(nameOf(content.stepsHeading)).getAllByRole('listitem');
        expect(steps).toHaveLength(content.steps.length);
        content.steps.forEach(({ title, body }, i) => {
            expect(within(steps[i]).getByRole('heading', { level: 3, name: title })).toBeInTheDocument();
            expect(within(steps[i]).getByText(body)).toBeInTheDocument();
        });
    });

    it('says what is not included', () => {
        const items = region(content.limits.title).getAllByRole('listitem').map((item) => item.textContent);
        expect(items).toEqual(content.limits.items);
    });

    it('opens an answer when its question is clicked', async () => {
        const [{ q, a }] = content.faqs;
        const faq = region(nameOf(content.faqHeading));
        const details = faq.getByText(q).closest('details')!;
        expect(details).not.toHaveAttribute('open');

        await userEvent.click(faq.getByText(q));

        expect(details).toHaveAttribute('open');
        expect(within(details).getByText(a)).toBeInTheDocument();
    });

    it('offers a quote at the top and the bottom, and links to contact and home', () => {
        for (const heading of [content.hero, content.closing]) {
            expect(region(nameOf(heading)).getByRole('link', { name: content.cta.label })).toHaveAttribute('href', `/contact?service=${encodeURIComponent(CONTACT_SERVICE[slug])}`);
        }
        expect(screen.getByRole('link', { name: content.contact.label })).toHaveAttribute('href', '/contact');
        expect(screen.getByRole('link', { name: content.closing.home.label })).toHaveAttribute('href', '/');
    });

    it('links to every other service, but not to itself', () => {
        const related = within(screen.getByRole('navigation', { name: RELATED_SERVICES_TITLE })).getAllByRole('link');
        const others = SERVICE_LINKS.filter(({ href }) => href !== `/${slug}`);

        expect(others).toHaveLength(SERVICE_LINKS.length - 1);
        expect(related.map((link) => ({ label: link.textContent, href: link.getAttribute('href') }))).toEqual(others);
    });

    it('has no duplicate ids and no links to sections that are not on the page', () => {
        const ids = [...document.querySelectorAll('[id]')].map(({ id }) => id);
        expect(new Set(ids).size).toBe(ids.length);
        for (const link of screen.getAllByRole('link')) expect(link.getAttribute('href')).toMatch(/^\//);
    });
});

describe('Home services: regressions', () => {
    const contents = Object.values(HOME_SERVICES);

    it('keeps the published addresses, which search engines already know', () => {
        expect(HOME_SERVICE_SLUGS).toEqual(['closet-organizing', 'kitchen-pantry-organizing', 'garage-basement-organizing', 'whole-home-organizing']);
        for (const slug of HOME_SERVICE_SLUGS) expect(HOME_SERVICES[slug].route).toBe(`/${slug}`);
    });

    it('never repeats a question or an answer, on these pages, the homepage or the workplace page', () => {
        const faqs = contents.flatMap(({ faqs }) => faqs);
        const existing = [...FAQS, ...WORKPLACE_FAQS];
        const questions = [...faqs, ...existing.filter(({ q }) => !/which areas/i.test(q))].map(({ q }) => q);
        const answers = [...faqs, ...existing].map(({ a }) => a);

        expect(new Set(questions).size).toBe(questions.length);
        expect(new Set(answers).size).toBe(answers.length);
    });

    it('gives every page its own headline and introduction', () => {
        expect(new Set(contents.map(({ hero }) => nameOf(hero))).size).toBe(contents.length);
        expect(new Set(contents.map(({ hero }) => hero.body)).size).toBe(contents.length);
    });

    it('says "organizing services" in every introduction, as people search for it', () => {
        for (const { body } of [...contents.map(({ hero }) => hero), WORKPLACE_HERO]) expect(body).toMatch(/organizing services/);
    });

    it.each(SERVICES)('shows the same price for $name as the homepage', ({ to, price }) => {
        const content = contents.find(({ route }) => route === to)!;
        const prices = JSON.stringify(content).match(/\$\d+/g) ?? [];
        const homepagePrice = price.match(/\$\d+/)?.[0];

        if (homepagePrice) expect(new Set(prices)).toEqual(new Set([homepagePrice]));
        else expect(prices).toEqual([]);
    });

    it('quotes no price for garages and basements, which the homepage does not list', () => {
        expect(JSON.stringify(HOME_SERVICES['garage-basement-organizing'])).not.toMatch(/\$\d/);
    });

    it('only names rooms that can be chosen when booking', () => {
        const rooms = BOOKING_ROOMS.map(({ name }) => name);
        const named: Record<HomeServiceSlug, string[]> = {
            'closet-organizing': ['Closet'],
            'kitchen-pantry-organizing': ['Kitchen', 'Pantry'],
            'garage-basement-organizing': ['Garage', 'Somewhere else'],
            'whole-home-organizing': [],
        };
        for (const slug of HOME_SERVICE_SLUGS) {
            for (const room of named[slug]) {
                expect(rooms).toContain(room);
                expect(HOME_SERVICES[slug].steps[0].body).toContain(room);
            }
        }
    });

    it('asks for room counts in the note, as home bookings have no quantity field', () => {
        const closets = HOME_SERVICES['closet-organizing'].faqs.find(({ q }) => /more than one closet/i.test(q))!.a;
        const wholeHome = HOME_SERVICES['whole-home-organizing'].steps[0].body;

        for (const text of [closets, wholeHome]) expect(text).toMatch(/in the note/);
        expect(JSON.stringify(HOME_SERVICES)).not.toMatch(/set the number|photos of each (one|room|closet)/i);
    });

    it('never offers junk hauling, installation or hazardous materials', () => {
        const { limits } = HOME_SERVICES['garage-basement-organizing'];
        expect(JSON.stringify(limits)).toMatch(/hauling.*hazardous.*mounting/i);
        for (const { faqs } of contents) {
            for (const { a } of faqs.filter(({ q }) => /haul|install|chemicals/i.test(q))) expect(a).toMatch(/^No[.,]/);
        }
    });

    it('says a whole home takes more than one visit, without promising how many', () => {
        const { hero, steps, faqs } = HOME_SERVICES['whole-home-organizing'];
        const answer = faqs.find(({ q }) => /how many visits/i.test(q))!.a;

        expect(answer).toMatch(/^More than one\./);
        for (const text of [hero.body, steps[2].body, SERVICES.find(({ featured }) => featured)!.includes.join()]) expect(text).toMatch(/more than one visit/);
        expect(JSON.stringify(HOME_SERVICES['whole-home-organizing'])).not.toMatch(/\b(\d+|two|three|four|five)( to \w+)? (visits|days)\b/i);
    });

    it('starts fresh when going from one service to another', async () => {
        const [first, second] = HOME_SERVICE_SLUGS;
        const { rerender } = render(pageOf(first));
        await userEvent.click(screen.getByText(HOME_SERVICES[first].faqs[0].q));

        rerender(pageOf(second));

        expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(nameOf(HOME_SERVICES[second].hero));
        await waitFor(() => expect(document.title).toBe(PAGE_META[second].title));
        expect(document.head.querySelectorAll('link[rel="canonical"]')).toHaveLength(1);
        expect(document.querySelectorAll('details[open]')).toHaveLength(0);
    });
});
