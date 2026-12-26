import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { LandingHeader } from '@/components/landing/landing-header';
import { BRAND_NAME, navLinks } from '@/components/landing/constants/landing-header-constants';
import { setMobile } from '../utils/viewport';

const renderHeader = () => {
    render(
        <MemoryRouter>
            <LandingHeader />
        </MemoryRouter>
    );
};

// Grab the trigger before opening: while the menu is open, Radix hides the rest of the page
// from screen readers (aria-hidden), so getByRole can't find the button anymore.
const openMenu = async () => {
    const user = userEvent.setup();
    const trigger = screen.getByRole('button', { name: 'Menu' });
    await user.click(trigger);
    return { user, trigger, menu: within(screen.getByRole('menu')) };
};

describe('LandingHeader (mobile)', () => {
    beforeEach(() => {
        setMobile(true);
        renderHeader();
    });

    it('shows the brand link home', () => {
        expect(screen.getByRole('link', { name: `${BRAND_NAME} home` })).toHaveAttribute('href', '/');
    });

    it('sends the Book link to sign in', () => {
        expect(screen.getByRole('link', { name: 'Book' })).toHaveAttribute('href', '/signin');
    });

    it('hides the desktop nav', () => {
        expect(screen.queryByRole('navigation', { name: 'Main' })).not.toBeInTheDocument();
    });

    it('starts with the menu closed', () => {
        expect(screen.getByRole('button', { name: 'Menu' })).toHaveAttribute('aria-expanded', 'false');
        expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    });

    it('opens the menu with every nav link', async () => {
        const { trigger, menu } = await openMenu();

        expect(trigger).toHaveAttribute('aria-expanded', 'true');
        for (const link of navLinks) {
            // Each item's name includes its description, so match on the label at the start.
            expect(menu.getByRole('menuitem', { name: new RegExp(`^${link.label}`) })).toHaveAttribute('href', link.href);
        }
    });

    it('has Log in and Book a visit in the menu', async () => {
        const { menu } = await openMenu();

        expect(menu.getByRole('menuitem', { name: 'Log in' })).toHaveAttribute('href', '/signin');
        expect(menu.getByRole('menuitem', { name: 'Book a visit' })).toHaveAttribute('href', '/signin');
    });

    it('closes the menu on Escape', async () => {
        const { user } = await openMenu();

        await user.keyboard('{Escape}');

        expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    });

    it('closes the menu after picking a link', async () => {
        const { user, menu } = await openMenu();

        await user.click(menu.getByRole('menuitem', { name: new RegExp(`^${navLinks[0].label}`) }));

        expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    });
});

describe('LandingHeader (responsive switch)', () => {
    it('swaps desktop and mobile headers when the viewport crosses the breakpoint', () => {
        renderHeader();
        expect(screen.getByRole('navigation', { name: 'Main' })).toBeInTheDocument();

        act(() => setMobile(true));
        expect(screen.queryByRole('navigation', { name: 'Main' })).not.toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Menu' })).toBeInTheDocument();

        act(() => setMobile(false));
        expect(screen.getByRole('navigation', { name: 'Main' })).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Menu' })).not.toBeInTheDocument();
    });
});
