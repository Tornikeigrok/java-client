import { act, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { LandingBody } from '@/components/landing/landing-body';
import { PRICING_EXTRAS, SERVICES, SERVICES_HEADING } from '@/components/landing/constants/landing-body-constants';
import { PHONE_WIDTH, setMobile, setWidth, TABLET_WIDTH } from '../utils/viewport';

const services = () => within(document.getElementById('services')!);
const card = (name: string) => services().getByRole('heading', { name }).closest('li')!;
const hasDesktopCards = () => card(SERVICES[0].name).hasAttribute('data-active');

const renderAt = (width: number) => {
    setWidth(width);
    render(
        <MemoryRouter>
            <LandingBody />
        </MemoryRouter>
    );
};

describe('ServicesMobile', () => {
    beforeEach(() => renderAt(PHONE_WIDTH));

    it('keeps the section heading', () => {
        const heading = services().getByRole('heading', { level: 2 });
        expect(heading).toHaveTextContent(SERVICES_HEADING.title);
        expect(heading).toHaveTextContent(SERVICES_HEADING.accent);
        expect(services().getByText(SERVICES_HEADING.aside)).toBeInTheDocument();
    });

    it('shows the services in order', () => {
        expect(services().getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual(SERVICES.map((s) => s.name));
    });

    it.each(SERVICES)('shows everything about $name', (service) => {
        const c = within(card(service.name));
        expect(c.getByText(service.price)).toBeInTheDocument();
        expect(c.getByText(service.pitch)).toBeInTheDocument();
        expect(c.getByText(service.scope.label)).toBeInTheDocument();
        for (const item of service.includes) expect(c.getByText(item)).toBeInTheDocument();
    });

    it.each(SERVICES)('links $name to the contact page for a quote, named after the service', ({ name, contactService }) => {
        expect(within(card(name)).getByRole('link', { name: `Get a quote for ${name}` })).toHaveAttribute('href', `/contact?service=${encodeURIComponent(contactService)}`);
    });

    it.each(SERVICES)('links the name $name to its own page', ({ name, to }) => {
        expect(within(card(name)).getByRole('link', { name })).toHaveAttribute('href', to);
    });

    it.each(SERVICES)('fills one block per space $name covers', ({ name, scope }) => {
        expect(card(name).querySelectorAll('div[aria-hidden="true"] > span > span')).toHaveLength(scope.cells.length);
    });

    it('sends the Pricing links to the cards with the prices', () => {
        const pricing = within(document.getElementById('pricing')!);
        for (const service of SERVICES) expect(pricing.getByText(service.price)).toBeInTheDocument();
    });

    it('lists how pricing works under the cards', () => {
        for (const extra of PRICING_EXTRAS) {
            expect(services().getByText(extra.label).closest('li')).toHaveTextContent(`${extra.label} ${extra.text}`);
        }
    });
});

describe('Services (responsive switch)', () => {
    it('keeps the desktop cards on tablets', () => {
        renderAt(TABLET_WIDTH);
        expect(hasDesktopCards()).toBe(true);
    });

    it('swaps the cards when the viewport crosses the phone breakpoint, never showing both', () => {
        renderAt(PHONE_WIDTH);
        expect(hasDesktopCards()).toBe(false);

        act(() => setMobile(false));
        expect(hasDesktopCards()).toBe(true);
        expect(document.querySelectorAll('#services')).toHaveLength(1);
        expect(screen.getAllByRole('heading', { name: SERVICES[0].name })).toHaveLength(1);
    });
});
