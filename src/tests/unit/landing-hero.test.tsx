import { act, screen, render, fireEvent, within } from "@testing-library/react";
import { LandingHero } from "@/components/landing/landing-hero";
import { MemoryRouter } from "react-router";
import { queries, setMobile } from "../utils/viewport";
import {
    HERO_CALLOUTS,
    HERO_CLOSING_IN_MS,
    HERO_CLOSING_LIGHT,
    HERO_CTA,
    HERO_EYEBROW,
    HERO_FLOOR_CLOSINGS,
    HERO_FLOOR_NOTES,
    HERO_FRAME,
    HERO_HOUSE,
    HERO_IN_VIEW,
    HERO_LAMPS,
    HERO_LAND_AFTER_MS,
    HERO_MARK_IN_MS,
    HERO_MARK_LEADER_X,
    HERO_MARK_NOTE_AFTER_MS,
    HERO_MARK_STAGGER_MS,
    HERO_PERKS,
    HERO_PERKS_LABEL,
    HERO_SCOPE,
    HERO_SCOPE_MOBILE,
    HERO_STARTLED_BIRDS,
    HERO_SUBTEXT,
    HERO_TAGLINE,
    HERO_TOUR,
    HERO_TOUR_IN_MS,
    HERO_TOUR_MEDIA,
    HERO_TOUR_STEP_MS,
} from "@/components/landing/constants/landing-hero-constants";

const notesOn = (name: string) => HERO_FLOOR_NOTES.filter(({ layer }) => layer === name);

const renderHero = () => {
    render(
        <MemoryRouter>
            <LandingHero />
        </MemoryRouter>
    )
}

describe('LandingHero', () => {
    beforeEach(() => {
        renderHero();
    });

    it('displays the main heading', () => {
        expect(screen.getByRole('heading', { level: 1, name: /make room.*for living/i })).toBeInTheDocument();
    });

    it('names the home base in the only main heading', () => {
        expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
        expect(screen.getByRole('heading', { level: 1 })).toHaveAccessibleName(new RegExp(`^${HERO_EYEBROW} make room\\s*for living\\.$`, 'i'));
    });

    it('displays the subtext and tagline', () => {
        expect(screen.getByText(HERO_SUBTEXT.lead)).toHaveTextContent(`${HERO_SUBTEXT.lead} ${HERO_SUBTEXT.places}`);
        // getByText matches an element's own text only; the accent lives in a nested <em>, so check the whole line.
        expect(screen.getByText(HERO_TAGLINE.title)).toHaveTextContent(`${HERO_TAGLINE.title} ${HERO_TAGLINE.accent}`);
    });

    it('links "Explore our services" to the services section', () => {
        expect(screen.getByRole('link', { name: /explore our services/i })).toHaveAttribute('href', '#services');
    });

    it('says the service covers the whole home', () => {
        expect(screen.getByText(HERO_SCOPE)).toBeInTheDocument();
        expect(screen.getByText(HERO_SCOPE_MOBILE.title)).toBeInTheDocument();
        expect(screen.getByText(HERO_SCOPE_MOBILE.text)).toBeInTheDocument();
    });

    it('lists every account perk with its text, in order', () => {
        const perks = within(screen.getByRole('list', { name: HERO_PERKS_LABEL })).getAllByRole('listitem');
        expect(perks.map((perk) => perk.textContent)).toEqual(HERO_PERKS.map(({ title, text }) => `${title} ${text}`));
    });

    it('links the tagline CTA to booking', () => {
        expect(screen.getByRole('link', { name: HERO_CTA.label })).toHaveAttribute('href', HERO_CTA.to);
    });

    it('renders the house as one labelled image built from every layer', () => {
        const house = screen.getByRole('img', { name: HERO_HOUSE.alt });
        HERO_HOUSE.layers.forEach((layer) => {
            const images = house.querySelectorAll(`[data-layer="${layer.name}"] img`);
            expect(images).toHaveLength(layer.name === 'roof' ? 1 : notesOn(layer.name).length + 2);
            images.forEach((img) => {
                expect(img).toHaveAttribute('src', `/hero/${layer.name}-${layer.widths[1]}.webp`);
                // Decorative pieces of the one labelled image; above the fold, so never lazy.
                expect(img).toHaveAttribute('alt', '');
                expect(img).toHaveAttribute('fetchpriority', 'high');
                expect(img).not.toHaveAttribute('loading', 'lazy');
            });
        });
    });

    describe('house hover', () => {
        const house = () => screen.getByRole('img', { name: HERO_HOUSE.alt });
        const hover = (name: string) => fireEvent.pointerEnter(house().querySelector(`[data-hit="${name}"]`)!);
        const activeLayers = () =>
            [...house().querySelectorAll('[data-layer][data-active="true"]')].map((el) => el.getAttribute('data-layer'));
        const activeNotes = () =>
            [...house().querySelectorAll('[data-note][data-active="true"]')].map((el) => el.getAttribute('data-note'));

        it('starts with every floor in place', () => {
            expect(activeLayers()).toEqual([]);
            expect(activeNotes()).toEqual([]);
        });

        it('has one hover zone per layer', () => {
            for (const layer of HERO_HOUSE.layers) {
                expect(house().querySelector(`[data-hit="${layer.name}"]`)).toBeInTheDocument();
            }
        });

        it.each(['floor-1', 'floor-2'])('slides out only %s and shows only its note', (name) => {
            hover(name);
            expect(activeLayers()).toEqual([name]);
            expect(activeNotes()).toEqual([name]);
        });

        // Regression: the roof used to stay put and end up behind the top floor as it slid out.
        it('lifts the roof together with the top floor', () => {
            hover('floor-3');
            expect(activeLayers()).toEqual(['floor-3', 'roof']);
            expect(activeNotes()).toEqual(['floor-3']);
        });

        it('lifts only the roof when the roof is hovered', () => {
            hover('roof');
            expect(activeLayers()).toEqual(['roof']);
            expect(activeNotes()).toEqual([]);
        });

        it('moves straight to the next floor when hovering across floors', () => {
            hover('floor-1');
            hover('floor-2');
            expect(activeLayers()).toEqual(['floor-2']);
            expect(activeNotes()).toEqual(['floor-2']);
        });

        it('leaves the hover zones out on phones, where a tap would slide a floor out with no note', () => {
            house().querySelectorAll('[data-hit]').forEach((zone) => expect(zone).toHaveClass('hidden', 'lg:block'));
        });

        it('puts every floor back when the pointer leaves the house', () => {
            hover('floor-2');
            fireEvent.pointerLeave(house());
            expect(activeLayers()).toEqual([]);
            expect(activeNotes()).toEqual([]);
        });

        it('draws one line for every note, on its own floor', () => {
            for (const name of ['floor-1', 'floor-2', 'floor-3']) {
                const marks = house().querySelector<HTMLElement>(`[data-note="${name}"]`)!;
                const lines = [...marks.querySelectorAll('path')];
                expect(lines).toHaveLength(notesOn(name).length);
                lines.forEach((line) => expect(line.getAttribute('d')).toMatch(/^M[\d. L-]+$/));
                notesOn(name).forEach(({ title }) => expect(within(marks).getByText(title)).toBeInTheDocument());
            }
        });

        it('brings light back to the whole hovered floor, and only that floor', () => {
            const roomLight = (name: string) => house().querySelectorAll<HTMLElement>(`[data-layer="${name}"] img`)[1].closest('div')!.style.opacity;
            expect(roomLight('floor-2')).toBe('0');

            hover('floor-2');
            expect(roomLight('floor-2')).toBe(String(HERO_CLOSING_LIGHT));
            expect(roomLight('floor-1')).toBe('0');
            expect(roomLight('floor-3')).toBe('0');

            fireEvent.pointerLeave(house());
            expect(roomLight('floor-2')).toBe('0');
        });

        it('hides every room label while a floor is out, and brings them back after', () => {
            const labels = () => HERO_CALLOUTS.map(({ label }) => screen.getByText(label).parentElement!);
            labels().forEach((label) => expect(label).not.toHaveClass('opacity-0'));

            hover('floor-1');
            labels().forEach((label) => expect(label).toHaveClass('opacity-0'));

            fireEvent.pointerLeave(house());
            labels().forEach((label) => expect(label).not.toHaveClass('opacity-0'));
        });

        it('keeps the notes away from the pointer and out of screen readers', () => {
            house().querySelectorAll('[data-note]').forEach((marks) => {
                expect(marks).toHaveClass('pointer-events-none');
                expect(marks).toHaveAttribute('aria-hidden', 'true');
            });
        });

        it('renders every floor note and closing line with its title and text', () => {
            for (const note of [...HERO_FLOOR_NOTES, ...HERO_FLOOR_CLOSINGS]) {
                expect(screen.getByText(note.title)).toBeInTheDocument();
                expect(screen.getByText(note.text)).toBeInTheDocument();
            }
        });
    });

    describe('landing effects', () => {
        const house = () => screen.getByRole('img', { name: HERO_HOUSE.alt });
        const layerOf = (el: Element) => el.closest('[data-layer]')?.getAttribute('data-layer');
        const landsAt = (name: string) => `${HERO_HOUSE.layers.find((l) => l.name === name)!.delay + HERO_LAND_AFTER_MS}ms`;
        const all = (selector: string) => [...house().querySelectorAll<HTMLElement>(selector)];

        it('knocks the picture crooked on its own floor as the roof lands, in step with its lit copy', () => {
            const pictures = all('.animate-frame-knock');
            expect(pictures).toHaveLength(2);
            pictures.forEach((picture) => {
                expect(layerOf(picture)).toBe(HERO_FRAME.layer);
                expect(picture.style.animationDelay).toBe(landsAt('roof'));
            });
        });

        it('sways every lamp on its own floor, the first as the top floor lands', () => {
            const lamps = all('.animate-lamp-sway');
            const count = HERO_LAMPS.swings.length;
            expect(lamps).toHaveLength(count * 2);
            lamps.forEach((lamp) => expect(layerOf(lamp)).toBe(HERO_LAMPS.layer));
            expect(lamps[0].style.animationDelay).toBe(landsAt('floor-3'));
            lamps.slice(0, count).forEach((lamp, i) => expect(lamps[count + i].style.animationDelay).toBe(lamp.style.animationDelay));
        });

        // Regression: the light came back over a still picture and lamps, so both showed double while they moved.
        it.each([
            [HERO_FRAME.layer, '.animate-frame-shown'],
            [HERO_LAMPS.layer, '.animate-lamps-shown'],
        ])('puts the moving pieces on every full copy of %s', (name, moving) => {
            const copies = all(`[data-layer="${name}"] img`).filter((img) => !img.style.clipPath);
            expect(copies).toHaveLength(2);
            copies.forEach((img) => expect(img.closest('div')!.querySelectorAll(moving)).toHaveLength(1));
        });

        it('covers the still picture and lamps only while their copies move', () => {
            const covers = all('.animate-frame-shown, .animate-lamps-shown');
            expect(covers).toHaveLength(4);
            covers.forEach((cover) => expect(cover).toHaveClass('invisible'));
        });

        it('startles the birds off the roof', () => {
            expect(all('.animate-bird-startle')).toHaveLength(HERO_STARTLED_BIRDS.length);
        });

        it('hides every effect from screen readers and for reduced motion', () => {
            all('.animate-frame-knock, .animate-lamp-sway, .animate-bird-startle, .animate-leaf-fall, .animate-dust').forEach((effect) => {
                expect(effect.closest('[aria-hidden="true"]')).toHaveClass('motion-reduce:hidden');
            });
        });
    });

    // Data guards: notes and callouts must point at a real layer and sit inside the house box.
    describe('house data', () => {
        const names = HERO_HOUSE.layers.map((l) => l.name);

        it.each([...[...HERO_FLOOR_NOTES, ...HERO_FLOOR_CLOSINGS].map((n) => ({ ...n, x: 100 })), ...HERO_CALLOUTS].map((p) => [p.layer, p.x, p.y] as const))(
            '%s point (%d, %d) is on a real layer, inside the box',
            (layer, x, y) => {
                expect(names).toContain(layer);
                for (const v of [x, y]) {
                    expect(v).toBeGreaterThanOrEqual(0);
                    expect(v).toBeLessThanOrEqual(100);
                }
            },
        );

        it('has notes and one closing line for every floor, and none for the roof', () => {
            const floors = names.filter((name) => name !== 'roof').sort();
            expect([...new Set(HERO_FLOOR_NOTES.map((n) => n.layer))].sort()).toEqual(floors);
            expect(HERO_FLOOR_CLOSINGS.map((n) => n.layer).sort()).toEqual(floors);
        });

        it.each(HERO_FLOOR_NOTES)('outlines "$title" inside its floor image', ({ layer, outline }) => {
            const { pxWidth, pxHeight } = HERO_HOUSE.layers.find(({ name }) => name === layer)!;
            expect(outline.length).toBeGreaterThanOrEqual(3);
            for (const [x, y] of outline) {
                expect(x).toBeGreaterThanOrEqual(0);
                expect(x).toBeLessThanOrEqual(pxWidth);
                expect(y).toBeGreaterThanOrEqual(0);
                expect(y).toBeLessThanOrEqual(pxHeight);
            }
        });

        it('says "everything else" only after the last note has started to appear', () => {
            const most = Math.max(...names.map((name) => notesOn(name).length));
            const lastNote = HERO_MARK_IN_MS + (most - 1) * HERO_MARK_STAGGER_MS + HERO_MARK_NOTE_AFTER_MS;
            expect(HERO_CLOSING_IN_MS).toBeGreaterThanOrEqual(lastNote);
        });

        it('gives every layer a hover zone inside the box, and the zones tile it top to bottom', () => {
            const zones = HERO_HOUSE.layers.map((l) => l.hit).sort((a, b) => a[0] - b[0]);
            expect(zones[0][0]).toBe(0);
            expect(zones.at(-1)![1]).toBe(100);
            zones.slice(1).forEach(([top], i) => expect(top).toBe(zones[i][1]));
        });
    });
});

describe('LandingHero tour on phones', () => {
    const original = globalThis.IntersectionObserver;
    const house = () => screen.getByRole('img', { name: HERO_HOUSE.alt });
    const out = () => [...house().querySelectorAll('[data-layer][data-active="true"]')].map((el) => el.getAttribute('data-layer'));
    const captions = () =>
        [...document.querySelectorAll('[data-caption]:not(.opacity-0)')].map((el) => el.getAttribute('data-caption'));
    const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms));

    beforeEach(() => {
        vi.useFakeTimers();
        Reflect.deleteProperty(globalThis, 'IntersectionObserver');
        setMobile(true);
    });

    afterEach(() => {
        vi.useRealTimers();
        globalThis.IntersectionObserver = original;
        setMobile(false);
    });

    it('slides out each floor once, top to bottom, with its own caption, then settles', () => {
        renderHero();
        expect(out()).toEqual([]);
        expect(captions()).toEqual(['all']);

        wait(HERO_TOUR_IN_MS);
        expect(out()).toEqual(['floor-3', 'roof']);
        expect(captions()).toEqual(['floor-3']);

        wait(HERO_TOUR_STEP_MS);
        expect(out()).toEqual(['floor-2']);
        expect(captions()).toEqual(['floor-2']);

        wait(HERO_TOUR_STEP_MS);
        expect(out()).toEqual(['floor-1']);
        expect(captions()).toEqual(['floor-1']);

        wait(HERO_TOUR_STEP_MS);
        expect(out()).toEqual([]);
        expect(captions()).toEqual(['all']);

        wait(HERO_TOUR_STEP_MS * 5);
        expect(out()).toEqual([]);
    });

    it('shows every note and its line, and leaves the closing line to the caption', () => {
        renderHero();
        for (const { title, text, mobile } of HERO_FLOOR_NOTES) {
            const note = within(house()).getByText(title).parentElement!;
            expect(note).toHaveTextContent(text);
            expect(note.style.top).toBe(`${mobile.y}%`);
        }
        for (const { title } of HERO_FLOOR_CLOSINGS) expect(screen.queryByText(title)).not.toBeInTheDocument();
        for (const { layer } of HERO_TOUR) expect(house().querySelectorAll(`[data-note="${layer}"] path`)).toHaveLength(notesOn(layer).length);
    });

    it('ends every line under its note, on the right', () => {
        renderHero();
        const ends = [...house().querySelectorAll('[data-note] path')].map((line) => line.getAttribute('d')!.split('L').at(-1)!.split(' ').map(Number));
        expect(ends).toHaveLength(HERO_FLOOR_NOTES.length);
        for (const [x] of ends) expect(x).toBe(HERO_MARK_LEADER_X.mobile);
        expect(ends.map(([, y]) => y)).toEqual([...HERO_TOUR].reverse().flatMap(({ layer }) => notesOn(layer)).map(({ mobile }) => Number(((mobile.y / 100) * HERO_HOUSE.height).toFixed(1))));
    });

    it.each(HERO_TOUR)('keeps the notes on $layer apart', ({ layer }) => {
        const tops = notesOn(layer).map(({ mobile }) => mobile.y).sort((a, b) => a - b);
        tops.slice(1).forEach((top, i) => expect(top - tops[i]).toBeGreaterThanOrEqual(13));
    });

    it.each(HERO_FLOOR_NOTES)('starts the line of "$title" on its outline', ({ outline, mobile }) => {
        expect(outline[mobile.from]).toBeDefined();
    });

    it('stays on each floor until its whole room has started to light up', () => {
        expect(HERO_TOUR_STEP_MS).toBeGreaterThan(HERO_CLOSING_IN_MS);
    });

    it('carries on when a thumb leaves the house while scrolling', () => {
        renderHero();
        wait(HERO_TOUR_IN_MS);
        fireEvent.pointerLeave(house());
        expect(out()).toEqual(['floor-3', 'roof']);
    });

    it('never plays on desktop', () => {
        setMobile(false);
        renderHero();
        wait(HERO_TOUR_IN_MS + HERO_TOUR_STEP_MS);
        expect(out()).toEqual([]);
    });

    it('asks for no reduced motion before playing', () => {
        renderHero();
        expect(HERO_TOUR_MEDIA).toContain('prefers-reduced-motion: no-preference');
        expect(queries).toContain(HERO_TOUR_MEDIA);
    });

    it('reads only the full list to screen readers', () => {
        renderHero();
        for (const { title } of HERO_TOUR) expect(screen.getByText(title).parentElement).toHaveAttribute('aria-hidden', 'true');
        expect(screen.getByText(HERO_SCOPE_MOBILE.title).parentElement).toHaveAttribute('aria-hidden', 'false');
    });

    it('visits every floor, from the top down', () => {
        const floors = HERO_HOUSE.layers.map(({ name }) => name).filter((name) => name !== 'roof');
        expect(HERO_TOUR.map(({ layer }) => layer)).toEqual(floors.reverse());
    });
});

describe('LandingHero entrance', () => {
    const original = globalThis.IntersectionObserver;
    const house = () => screen.getByRole('img', { name: HERO_HOUSE.alt });
    const disconnect = vi.fn();
    let options: IntersectionObserverInit | undefined;
    let observed: Element[] = [];
    let report: (isIntersecting: boolean) => void;

    beforeEach(() => {
        observed = [];
        disconnect.mockClear();
        globalThis.IntersectionObserver = class {
            constructor(callback: IntersectionObserverCallback, init?: IntersectionObserverInit) {
                options = init;
                report = (isIntersecting) =>
                    act(() => callback([{ isIntersecting } as IntersectionObserverEntry], this as unknown as IntersectionObserver));
            }
            observe(element: Element) { observed.push(element); }
            disconnect = disconnect;
        } as unknown as typeof IntersectionObserver;
    });

    afterEach(() => {
        globalThis.IntersectionObserver = original;
    });

    it('waits until enough of the house is on screen', () => {
        renderHero();
        expect(observed).toEqual([house()]);
        expect(options?.threshold).toBe(HERO_IN_VIEW);
        expect(house()).toHaveAttribute('data-waiting', 'true');

        report(false);
        expect(house()).toHaveAttribute('data-waiting', 'true');
    });

    it('starts once the house is on screen, and stops watching', () => {
        renderHero();
        report(true);
        expect(house()).toHaveAttribute('data-waiting', 'false');
        expect(disconnect).toHaveBeenCalled();
    });

    it('starts right away in a browser that cannot tell what is on screen', () => {
        Reflect.deleteProperty(globalThis, 'IntersectionObserver');
        renderHero();
        expect(house()).toHaveAttribute('data-waiting', 'false');
    });
});
