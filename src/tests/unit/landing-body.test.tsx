import { render, screen, within, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { LandingBody } from '@/components/landing/landing-body';
import {
    BEFORE_AFTER,
    BEFORE_AFTER_START,
    BEFORE_AFTER_STATS,
    BEFORE_AFTER_VISIT,
    FAQS,
    PRICING_PLANS,
    PROOF_STATS,
    RECURRING_DISCOUNT_LABEL,
    REVIEWS,
    REVIEW_AUTOPLAY_MS,
    ROOMS,
    ROOMS_START,
    ROOM_PHASES,
    SERVICES,
    STEPS,
} from '@/components/landing/constants/landing-body-constants';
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

describe('LandingBody: proof strip', () => {
    it('shows every stat with its label', () => {
        const strip = within(screen.getByRole('region', { name: 'At a glance' }));
        for (const stat of PROOF_STATS) {
            expect(strip.getByText(stat.label)).toBeInTheDocument();
            expect(strip.getByText(stat.value)).toBeInTheDocument();
        }
    });
});

describe('LandingBody: services', () => {
    // Two services share a starting price, so check everything inside its own card.
    const card = (name: string) => section('services').getByRole('heading', { name }).closest('li')!;

    it('shows every service with its pitch, inclusions, price, duration and scope', () => {
        for (const service of SERVICES) {
            const c = within(card(service.name));
            expect(c.getByText(service.pitch)).toBeInTheDocument();
            for (const item of service.includes) expect(c.getByText(item)).toBeInTheDocument();
            expect(c.getByText(service.price)).toBeInTheDocument();
            expect(c.getByText(service.duration)).toBeInTheDocument();
            expect(c.getByText(service.scope.label)).toBeInTheDocument();
        }
    });

    it('gives every service a booking link to /book named after the service', () => {
        for (const service of SERVICES) {
            expect(within(card(service.name)).getByRole('link', { name: `Book a visit for ${service.name}` })).toHaveAttribute('href', '/book');
        }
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
});

describe('LandingBody: before / after slider', () => {
    const slider = () => screen.getByRole('slider', { name: 'Compare before and after' });
    // The "after" photo sits in a wrapper whose clip-path reveals it up to the slider position (the handle wipes left to right).
    const afterClip = () => screen.getByRole('img', { name: BEFORE_AFTER.after.alt }).parentElement!;
    // Each readout is <dt>label</dt><dd>number</dd>; CSS only moves the number above the label.
    const readout = (label: string) => screen.getByText(label).nextElementSibling!;
    // Motion writes these on the next animation frame. When the whole suite runs in parallel, jsdom's frame timer
    // can lag past waitFor's 1s default, so give frame-driven updates more headroom.
    const FRAME = { timeout: 3000 };

    it('starts at the middle', () => {
        expect(slider()).toHaveValue(String(BEFORE_AFTER_START));
    });

    it('reveals more or less of the "after" photo as the slider moves', async () => {
        // Motion writes the style on its next animation frame, not instantly, so wait for it.
        fireEvent.input(slider(), { target: { value: '30' } });
        await waitFor(() => expect(afterClip().style.clipPath).toBe('inset(0 70% 0 0)'), FRAME);

        fireEvent.input(slider(), { target: { value: '80' } });
        await waitFor(() => expect(afterClip().style.clipPath).toBe('inset(0 20% 0 0)'), FRAME);
    });

    it('runs the visit clock from arrival to done', async () => {
        const { startMinutes, durationMinutes } = BEFORE_AFTER_VISIT;
        const hour = (m: number) => `${((Math.floor(m / 60) + 11) % 12) + 1}:00`;

        fireEvent.input(slider(), { target: { value: '0' } });
        await waitFor(() => expect(readout('Visit clock')).toHaveTextContent(hour(startMinutes)), FRAME);

        fireEvent.input(slider(), { target: { value: '100' } });
        await waitFor(() => expect(readout('Visit clock')).toHaveTextContent(hour(startMinutes + durationMinutes)), FRAME);
    });

    it('counts every readout from its before value to its after value', async () => {
        fireEvent.input(slider(), { target: { value: '0' } });
        for (const stat of BEFORE_AFTER_STATS) {
            await waitFor(() => expect(readout(stat.label)).toHaveTextContent(String(stat.before)), FRAME);
        }

        fireEvent.input(slider(), { target: { value: '100' } });
        for (const stat of BEFORE_AFTER_STATS) {
            await waitFor(() => expect(readout(stat.label)).toHaveTextContent(String(stat.after)), FRAME);
        }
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
        expect(region.getByRole('link', { name: /plan your visit/i })).toHaveAttribute('href', '/book');
    });
});

describe('LandingBody: room checklist', () => {
    const tab = (name: string) => screen.getByRole('tab', { name });
    const panel = () => screen.getByRole('tabpanel');
    const items = (room: (typeof ROOMS)[number]) => [...room.edit, ...room.order];

    it('starts on the featured room', () => {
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
            const selected = screen.getAllByRole('tab').filter((t) => t.getAttribute('aria-selected') === 'true');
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
    const pricing = () => section('pricing');
    const card = (name: string) => within(pricing().getByRole('heading', { name }).closest('li')!);

    it('defaults to recurring billing with its discount badge', () => {
        const recurring = pricing().getByRole('radio', { name: /^Recurring/ });
        expect(recurring).toHaveAttribute('aria-checked', 'true');
        expect(recurring).toHaveTextContent(RECURRING_DISCOUNT_LABEL);
        expect(pricing().getByRole('radio', { name: 'One-time' })).toHaveAttribute('aria-checked', 'false');
    });

    it('shows recurring prices, falling back to one-time for plans without one', () => {
        for (const plan of PRICING_PLANS) {
            expect(card(plan.name).getByText(plan.recurring ?? plan.oneTime)).toBeInTheDocument();
            expect(card(plan.name).getByText(plan.recurring ? '/ visit' : 'one visit')).toBeInTheDocument();
        }
    });

    it('switches every plan to one-time prices', async () => {
        const user = userEvent.setup();
        await user.click(pricing().getByRole('radio', { name: 'One-time' }));

        expect(pricing().getByRole('radio', { name: 'One-time' })).toHaveAttribute('aria-checked', 'true');
        for (const plan of PRICING_PLANS) {
            // Old price animates out first (AnimatePresence mode='wait'), so wait for the new one.
            expect(await card(plan.name).findByText(plan.oneTime)).toBeInTheDocument();
            expect(card(plan.name).getByText('one visit')).toBeInTheDocument();
        }
    });

    it('lists every feature of every plan', () => {
        for (const plan of PRICING_PLANS) {
            for (const feature of plan.features) {
                expect(card(plan.name).getByText(feature)).toBeInTheDocument();
            }
        }
    });

    it('strikes through the one-time price under a recurring price, and drops it for one-time billing', async () => {
        const user = userEvent.setup();
        const strike = (name: string) => card(name).queryByText((_, el) => el?.tagName === 'S');

        for (const plan of PRICING_PLANS) {
            if (plan.recurring) expect(strike(plan.name)).toHaveTextContent(plan.oneTime);
            else expect(strike(plan.name)).not.toBeInTheDocument();
        }

        await user.click(pricing().getByRole('radio', { name: 'One-time' }));
        for (const plan of PRICING_PLANS) expect(strike(plan.name)).not.toBeInTheDocument();
    });

    it('marks only the featured plan as most booked', () => {
        for (const plan of PRICING_PLANS) {
            const badge = card(plan.name).queryByText('Most booked');
            if (plan.featured) expect(badge).toBeInTheDocument();
            else expect(badge).not.toBeInTheDocument();
        }
    });

    it('gives every plan a booking link to /book', () => {
        for (const plan of PRICING_PLANS) {
            expect(card(plan.name).getByRole('link', { name: `Book ${plan.name}` })).toHaveAttribute('href', '/book');
        }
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
