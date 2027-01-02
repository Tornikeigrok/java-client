import { render, screen, within, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { LandingBody } from '@/components/landing/landing-body';
import {
    FAQS,
    PRICING_EXTRAS,
    REVIEWS,
    REVIEW_AUTOPLAY_MS,
    ROOMS,
    ROOMS_START,
    ROOM_PHASES,
    SERVICES,
    STEPS,
} from '@/components/landing/constants/landing-body-constants';
import { PHRASES_HEADING } from '@/components/landing/constants/landing-phrases-constants';
import { WORKPLACES_HEADING } from '@/components/landing/constants/landing-workplaces-constants';
import { navLinks } from '@/components/landing/constants/landing-header-constants';

const renderBody = () => {
    render(
        <MemoryRouter>
            <LandingBody />
        </MemoryRouter>
    );
};

// Search only inside one section, so repeated text elsewhere doesn't collide.
const section = (id: string) => within(document.getElementById(id)!);

beforeEach(() => {
    renderBody();
});

describe('LandingBody: nav targets', () => {
    it('has a section for every header nav link', () => {
        for (const link of navLinks) {
            expect(document.getElementById(link.href.slice(1))).toBeInTheDocument();
        }
    });
});

describe('LandingBody: services', () => {
    // Two services share a starting price, so check everything inside its own card.
    const card = (name: string) => section('services').getByRole('heading', { name }).closest('li')!;

    it('shows every service with its pitch, inclusions, price and scope', () => {
        for (const service of SERVICES) {
            const c = within(card(service.name));
            expect(c.getByText(service.pitch)).toBeInTheDocument();
            for (const item of service.includes) expect(c.getByText(item)).toBeInTheDocument();
            expect(c.getByText(service.price)).toBeInTheDocument();
            expect(c.getByText(service.scope.label)).toBeInTheDocument();
        }
    });

    it('gives every service a quote link to the contact page, named after the service', () => {
        for (const service of SERVICES) {
            expect(within(card(service.name)).getByRole('link', { name: `Get a quote for ${service.name}` })).toHaveAttribute('href', `/contact?service=${encodeURIComponent(service.contactService)}`);
        }
    });

    it('links every service name to its own page', () => {
        for (const { name, to } of SERVICES) expect(within(card(name)).getByRole('link', { name })).toHaveAttribute('href', to);
        expect(new Set(SERVICES.map(({ to }) => to)).size).toBe(SERVICES.length);
    });

    it('rests on the featured service, follows the hovered one, and returns on leave', async () => {
        const user = userEvent.setup();
        const featured = SERVICES.find((s) => s.featured)!;
        const other = SERVICES.find((s) => !s.featured)!;
        const activeNames = () => SERVICES.filter((s) => card(s.name).dataset.active === 'true').map((s) => s.name);

        expect(activeNames()).toEqual([featured.name]);

        await user.hover(card(other.name));
        expect(activeNames()).toEqual([other.name]);

        // The pointer-leave listener sits on the wrapper around the list.
        await user.unhover(card(other.name).closest('ul')!.parentElement!);
        expect(activeNames()).toEqual([featured.name]);
    });

    it('hides only the dividers that touch the highlighted card', async () => {
        const user = userEvent.setup();
        const visibleDividers = () =>
            SERVICES.map((s) => card(s.name).querySelector('[data-divider]')).flatMap((divider, i) =>
                divider && !divider.classList.contains('opacity-0') ? [i] : [],
            );

        expect(card(SERVICES[0].name).querySelector('[data-divider]')).not.toBeInTheDocument();
        for (const [i, service] of SERVICES.entries()) {
            await user.hover(card(service.name));
            expect(visibleDividers()).toEqual(SERVICES.map((_, d) => d).filter((d) => d > 0 && d !== i && d !== i + 1));
        }
    });

    it('shows starting prices for single spaces and a quote for the whole home', () => {
        const featured = SERVICES.find((s) => s.featured)!;
        for (const service of SERVICES.filter((s) => !s.featured)) expect(service.price).toMatch(/^From \$\d+$/);
        expect(card(featured.name)).not.toHaveTextContent('$');
    });

    it('promises no visit length', () => {
        for (const service of SERVICES) expect(card(service.name)).not.toHaveTextContent(/\d\s*(hrs?|hours?|days?)\b/i);
    });
});

describe('LandingBody: how it works', () => {
    it('shows the steps in order, numbered 01, 02, 03', () => {
        const steps = section('how-it-works').getAllByRole('listitem');
        expect(steps).toHaveLength(STEPS.length);
        STEPS.forEach((step, i) => {
            expect(steps[i]).toHaveTextContent(String(i + 1).padStart(2, '0'));
            expect(within(steps[i]).getByRole('heading', { name: step.title })).toBeInTheDocument();
            // Every step's text is real, visible text (only dimmed before the line reaches it), so crawlers get it all.
            expect(within(steps[i]).getByText(step.body)).toBeInTheDocument();
        });
    });

    it('labels each step with when it happens', () => {
        const steps = section('how-it-works').getAllByRole('listitem');
        STEPS.forEach((step, i) => expect(within(steps[i]).getByText(step.meta)).toBeInTheDocument());
    });

    it('is a region named by its heading, with a booking link', () => {
        const region = within(screen.getByRole('region', { name: /simple by design/i }));
        expect(region.getByRole('link', { name: /plan your visit/i })).toHaveAttribute('href', '/signin');
    });
});

describe('LandingBody: room checklist', () => {
    const tab = (name: string) => screen.getByRole('tab', { name });
    const checklist = () => within(screen.getByRole('region', { name: /to guess/i }));
    const panel = () => checklist().getByRole('tabpanel');
    const items = (room: (typeof ROOMS)[number]) => [...room.edit, ...room.order];

    it('starts on the first room', () => {
        expect(tab(ROOMS[ROOMS_START].name)).toHaveAttribute('aria-selected', 'true');
        for (const item of items(ROOMS[ROOMS_START])) {
            expect(within(panel()).getByText(item)).toBeInTheDocument();
        }
    });

    it('switches the checklist when another room is clicked', async () => {
        const user = userEvent.setup();
        const bathroom = ROOMS[1];

        await user.click(tab(bathroom.name));

        expect(tab(bathroom.name)).toHaveAttribute('aria-selected', 'true');
        expect(tab(ROOMS[ROOMS_START].name)).toHaveAttribute('aria-selected', 'false');
        expect(panel()).toHaveAccessibleName(bathroom.name);
        for (const item of items(bathroom)) {
            expect(within(panel()).getByText(item)).toBeInTheDocument();
        }
    });

    it('has exactly one selected tab at a time', async () => {
        const user = userEvent.setup();
        for (const room of ROOMS) {
            await user.click(tab(room.name));
            const selected = checklist().getAllByRole('tab').filter((t) => t.getAttribute('aria-selected') === 'true');
            expect(selected).toEqual([tab(room.name)]);
        }
    });

    it('splits each checklist into its two phases', () => {
        const room = ROOMS[ROOMS_START];
        for (const phase of ['edit', 'order'] as const) {
            const column = within(within(panel()).getByRole('heading', { name: ROOM_PHASES[phase] }).parentElement!);
            for (const item of room[phase]) expect(column.getByText(item)).toBeInTheDocument();
        }
    });

    it('moves between rooms with the arrow keys, wrapping at the ends', async () => {
        const user = userEvent.setup();
        await user.click(tab(ROOMS[0].name));

        await user.keyboard('{ArrowUp}');
        expect(tab(ROOMS[ROOMS.length - 1].name)).toHaveAttribute('aria-selected', 'true');
        expect(tab(ROOMS[ROOMS.length - 1].name)).toHaveFocus();

        await user.keyboard('{ArrowDown}{ArrowDown}');
        expect(tab(ROOMS[1].name)).toHaveAttribute('aria-selected', 'true');
    });
});

describe('LandingBody: pricing', () => {
    it('sends the Pricing links to the services, where every price is listed', () => {
        const target = section('pricing');
        for (const service of SERVICES) {
            const card = target.getByRole('heading', { name: service.name }).closest('li')!;
            expect(within(card).getByText(service.price)).toBeInTheDocument();
        }
        expect(screen.getByRole('link', { name: /see pricing/i })).toHaveAttribute('href', '#pricing');
    });

    it('lists the prices the services do not cover under them', () => {
        for (const extra of PRICING_EXTRAS) {
            const item = section('services').getByText(extra.label).closest('li')!;
            expect(item).toHaveTextContent(`${extra.label} ${extra.text}`);
        }
    });
});

describe('LandingBody: things you say', () => {
    it('sits between the room checklist and the reviews', () => {
        const phrases = screen.getByRole('region', { name: `${PHRASES_HEADING.title} ${PHRASES_HEADING.accent}` });
        const checklist = screen.getByRole('tablist', { name: 'Rooms' });
        const reviews = document.getElementById('reviews')!;

        expect(checklist.compareDocumentPosition(phrases) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
        expect(phrases.compareDocumentPosition(reviews) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    });
});

describe('LandingBody: reviews', () => {
    const reviews = () => section('reviews');
    const shown = () => reviews().getAllByRole('figure').findIndex((f) => !f.hasAttribute('inert'));
    const counter = (i: number) => `${String(i + 1).padStart(2, '0')} / ${String(REVIEWS.length).padStart(2, '0')}`;

    it('is a region named by its heading', () => {
        expect(screen.getByRole('region', { name: /words from home/i })).toHaveAttribute('id', 'reviews');
    });

    it('keeps every quote on the page, showing only the first', () => {
        const figures = reviews().getAllByRole('figure');
        REVIEWS.forEach((review, i) => expect(figures[i]).toHaveTextContent(review.quote));
        expect(shown()).toBe(0);
        expect(reviews().getByText(counter(0))).toBeInTheDocument();
    });

    it('credits every quote to its customer and year', () => {
        const figures = reviews().getAllByRole('figure');
        REVIEWS.forEach((review, i) => expect(figures[i].querySelector('figcaption')).toHaveTextContent(`${review.name} · ${review.detail}`));
    });

    it('has no placeholders left', () => {
        expect(document.getElementById('reviews')).not.toHaveTextContent(/[[\]]/);
    });

    it('underlines the closing words of each quote', () => {
        for (const review of REVIEWS) expect(reviews().getByText(review.highlight).tagName).toBe('SPAN');
    });

    it('steps with Prev and Next, wrapping at both ends', async () => {
        const user = userEvent.setup();
        await user.click(reviews().getByRole('button', { name: /next/i }));
        expect(shown()).toBe(1);
        expect(reviews().getByText(counter(1))).toBeInTheDocument();

        await user.click(reviews().getByRole('button', { name: /prev/i }));
        await user.click(reviews().getByRole('button', { name: /prev/i }));
        expect(shown()).toBe(REVIEWS.length - 1);
    });

    it('jumps to a review from its segment', async () => {
        const user = userEvent.setup();
        await user.click(reviews().getByRole('button', { name: `Show review ${REVIEWS.length}` }));
        expect(shown()).toBe(REVIEWS.length - 1);
    });

    it('plays the next review when the active segment finishes filling', () => {
        // jsdom runs no CSS animations; in jsdom React listens for the prefixed `webkitAnimationEnd`.
        const fill = () => reviews().getByRole('button', { name: `Show review ${shown() + 1}` }).querySelector('[aria-hidden="true"]')!;
        expect(fill()).toHaveStyle({ animationDuration: `${REVIEW_AUTOPLAY_MS}ms` });
        fireEvent(fill(), new Event('webkitAnimationEnd', { bubbles: true }));
        expect(shown()).toBe(1);
    });
});

describe('LandingBody: FAQ', () => {
    const question = (q: string) => screen.getByText(q).closest('details')!;

    it('shows every question, all collapsed', () => {
        for (const faq of FAQS) {
            expect(question(faq.q)).not.toHaveAttribute('open');
        }
    });

    it('opens an answer when its question is clicked', async () => {
        const user = userEvent.setup();
        const faq = FAQS[0];

        await user.click(screen.getByText(faq.q));

        expect(question(faq.q)).toHaveAttribute('open');
        expect(within(question(faq.q)).getByText(faq.a)).toBeInTheDocument();
    });
});

describe('LandingBody: workplaces', () => {
    it('sits between the room checklist and the things you say', () => {
        const workplaces = screen.getByRole('region', { name: `${WORKPLACES_HEADING.title} ${WORKPLACES_HEADING.accent}` });
        const checklist = screen.getByRole('tablist', { name: 'Rooms' });
        const phrases = screen.getByRole('region', { name: `${PHRASES_HEADING.title} ${PHRASES_HEADING.accent}` });

        expect(checklist.compareDocumentPosition(workplaces) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
        expect(workplaces.compareDocumentPosition(phrases) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    });

    it('answers in the FAQ whether workplaces are organized', () => {
        const faq = FAQS.find(({ q }) => /offices and other workplaces/i.test(q))!;
        expect(section('faq').getByText(faq.a)).toHaveTextContent(/^Yes\..*non-clinical/);
    });
});
