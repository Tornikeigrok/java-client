import { screen, render, fireEvent } from "@testing-library/react";
import { LandingHero } from "@/components/landing/landing-hero";
import { MemoryRouter } from "react-router";
import {
    HERO_CALLOUTS,
    HERO_CTA,
    HERO_HOTSPOTS,
    HERO_HOUSE,
    HERO_SERVICES,
    HERO_SUBTEXT,
    HERO_TAGLINE,
} from "@/components/landing/constants/landing-hero-constants";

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

    it('displays the subtext and tagline', () => {
        expect(screen.getByText(HERO_SUBTEXT)).toBeInTheDocument();
        // getByText matches an element's own text only; the accent lives in a nested <em>, so check the whole line.
        expect(screen.getByText(HERO_TAGLINE.title)).toHaveTextContent(`${HERO_TAGLINE.title} ${HERO_TAGLINE.accent}`);
    });

    it('links "Explore our services" to the services section', () => {
        expect(screen.getByRole('link', { name: /explore our services/i })).toHaveAttribute('href', '#services');
    });

    it('lists every service with its price', () => {
        for (const service of HERO_SERVICES) {
            const row = screen.getByRole('link', { name: new RegExp(service.name) });
            expect(row).toHaveAttribute('href', '#services');
            expect(row).toHaveTextContent(service.price);
        }
    });

    it('links the tagline CTA to booking', () => {
        expect(screen.getByRole('link', { name: HERO_CTA.label })).toHaveAttribute('href', HERO_CTA.to);
    });

    it('renders the house as one labelled image built from every layer', () => {
        const house = screen.getByRole('img', { name: HERO_HOUSE.alt });
        HERO_HOUSE.layers.forEach((layer) => {
            // The real image plus its night copy. Same file on purpose: a different one would be an extra download.
            const images = house.querySelectorAll(`[data-layer="${layer.name}"] img`);
            expect(images).toHaveLength(2);
            images.forEach((img) => {
                expect(img).toHaveAttribute('src', `/hero/${layer.name}-${layer.widths[1]}.webp`);
                // Decorative pieces of the one labelled image; above the fold, so never lazy.
                expect(img).toHaveAttribute('alt', '');
                expect(img).toHaveAttribute('fetchpriority', 'high');
                expect(img).not.toHaveAttribute('loading', 'lazy');
            });
            // With reduced motion the lights never animate, so the night copy must stay hidden or the house stays dark.
            expect(images[0]).not.toHaveClass('hidden');
            expect(images[1]).toHaveClass('hidden', 'motion-safe:block');
        });
    });

    describe('house hover', () => {
        const house = () => screen.getByRole('img', { name: HERO_HOUSE.alt });
        const hover = (name: string) => fireEvent.pointerEnter(house().querySelector(`[data-hit="${name}"]`)!);
        const activeLayers = () =>
            [...house().querySelectorAll('[data-layer][data-active="true"]')].map((el) => el.getAttribute('data-layer'));
        const activeHotspots = () =>
            [...house().querySelectorAll('[data-hotspots][data-active="true"]')].map((el) => el.getAttribute('data-hotspots'));

        it('starts with every floor in place', () => {
            expect(activeLayers()).toEqual([]);
            expect(activeHotspots()).toEqual([]);
        });

        it('has one hover zone per layer', () => {
            for (const layer of HERO_HOUSE.layers) {
                expect(house().querySelector(`[data-hit="${layer.name}"]`)).toBeInTheDocument();
            }
        });

        it.each(['floor-1', 'floor-2'])('slides out only %s and shows only its hotspots', (name) => {
            hover(name);
            expect(activeLayers()).toEqual([name]);
            expect(activeHotspots()).toEqual([name]);
        });

        // Regression: the roof used to stay put and end up behind the top floor as it slid out.
        it('lifts the roof together with the top floor', () => {
            hover('floor-3');
            expect(activeLayers()).toEqual(['floor-3', 'roof']);
            expect(activeHotspots()).toEqual(['floor-3']);
        });

        it('lifts only the roof when the roof is hovered', () => {
            hover('roof');
            expect(activeLayers()).toEqual(['roof']);
        });

        it('moves straight to the next floor when hovering across floors', () => {
            hover('floor-1');
            hover('floor-2');
            expect(activeLayers()).toEqual(['floor-2']);
        });

        it('puts every floor back when the pointer leaves the house', () => {
            hover('floor-2');
            fireEvent.pointerLeave(house());
            expect(activeLayers()).toEqual([]);
            expect(activeHotspots()).toEqual([]);
        });

        it('renders every hotspot card with its title and text', () => {
            for (const spot of HERO_HOTSPOTS) {
                expect(screen.getByText(spot.title)).toBeInTheDocument();
                expect(screen.getByText(spot.text)).toBeInTheDocument();
            }
        });
    });

    // Data guards: hotspots and callouts must point at a real layer and sit inside the house box.
    describe('house data', () => {
        const names = HERO_HOUSE.layers.map((l) => l.name);

        it.each([...HERO_HOTSPOTS, ...HERO_CALLOUTS].map((p) => [p.layer, p.x, p.y] as const))(
            '%s point (%d, %d) is on a real layer, inside the box',
            (layer, x, y) => {
                expect(names).toContain(layer);
                for (const v of [x, y]) {
                    expect(v).toBeGreaterThanOrEqual(0);
                    expect(v).toBeLessThanOrEqual(100);
                }
            },
        );

        it('gives every layer a hover zone inside the box, and the zones tile it top to bottom', () => {
            const zones = HERO_HOUSE.layers.map((l) => l.hit).sort((a, b) => a[0] - b[0]);
            expect(zones[0][0]).toBe(0);
            expect(zones.at(-1)![1]).toBe(100);
            zones.slice(1).forEach(([top], i) => expect(top).toBe(zones[i][1]));
        });
    });
});
