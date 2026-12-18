import { screen, render } from "@testing-library/react";
import { LandingHero } from "@/components/landing/landing-hero";
import { MemoryRouter } from "react-router";
import {
    HERO_EYEBROW,
    HERO_IMAGES,
    HERO_NEXT_SLOT,
    HERO_SUBTEXT,
    HERO_TRUST_POINTS,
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

    it('displays the eyebrow', () => {
        expect(screen.getByText(HERO_EYEBROW)).toBeInTheDocument();
    });

    it('displays the main heading', () => {
        // Heading text is split across <br> and <em>, so match with a regex.
        expect(screen.getByRole('heading', { level: 1, name: /come home.*to calm/i })).toBeInTheDocument();
    });

    it('displays the subtext', () => {
        expect(screen.getByText(HERO_SUBTEXT)).toBeInTheDocument();
    });

    it('links "Book a visit" to /book', () => {
        expect(screen.getByRole('link', { name: 'Book a visit' })).toHaveAttribute('href', '/book');
    });

    it('links "Explore services" to the services section', () => {
        expect(screen.getByRole('link', { name: 'Explore services' })).toHaveAttribute('href', '#services');
    });

    it('lists every trust point', () => {
        const items = screen.getAllByRole('listitem');
        expect(items).toHaveLength(HERO_TRUST_POINTS.length);
        for (const point of HERO_TRUST_POINTS) {
            expect(screen.getByText(point)).toBeInTheDocument();
        }
    });

    it('shows the next available slot', () => {
        expect(screen.getByText('Next opening')).toBeInTheDocument();
        expect(screen.getByText(HERO_NEXT_SLOT)).toBeInTheDocument();
    });

    it('renders both photos with alt text', () => {
        expect(screen.getByRole('img', { name: HERO_IMAGES.main.alt })).toHaveAttribute('src', HERO_IMAGES.main.src);
        expect(screen.getByRole('img', { name: HERO_IMAGES.detail.alt })).toHaveAttribute('src', HERO_IMAGES.detail.src);
    });

    it('loads the main photo first and lazy-loads the detail photo', () => {
        // Main photo is above the fold: high priority. Detail photo can wait.
        expect(screen.getByRole('img', { name: HERO_IMAGES.main.alt })).toHaveAttribute('fetchpriority', 'high');
        expect(screen.getByRole('img', { name: HERO_IMAGES.detail.alt })).toHaveAttribute('loading', 'lazy');
    });
});
