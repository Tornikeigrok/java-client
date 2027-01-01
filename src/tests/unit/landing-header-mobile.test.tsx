import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { LandingHeader } from '@/components/landing/landing-header';
import { CONTACT_ROUTE } from '@/components/dashboard/constants/dashboard-header-constants';
import { BRAND_NAME, CONTACT_LABEL, navLinks } from '@/components/landing/constants/landing-header-constants';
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

    it('shows the brand name with no dot after it', () => {
        const logo = screen.getByRole('link', { name: `${BRAND_NAME} home` });
        expect(logo).toHaveTextContent(new RegExp(`^${BRAND_NAME}$`));
        expect(logo.querySelector('.rounded-full')).not.toBeInTheDocument();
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
            expect(menu.getByRole('menuitem', { name: link.label })).toHaveAttribute('href', link.href);
        }
    });

    it('links to the contact page, and no longer to the reviews', async () => {
        const { menu } = await openMenu();

        expect(menu.getByRole('menuitem', { name: CONTACT_LABEL })).toHaveAttribute('href', CONTACT_ROUTE);
        expect(menu.queryByRole('menuitem', { name: 'Reviews' })).not.toBeInTheDocument();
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

        await user.click(menu.getByRole('menuitem', { name: navLinks[0].label }));

        expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    });

    it('dims the page only while the menu is open', async () => {
        const dim = document.querySelector('.fixed.inset-0')!;
        expect(dim).toHaveClass('opacity-0');

        const { user } = await openMenu();
        expect(dim).not.toHaveClass('opacity-0');

        await user.keyboard('{Escape}');
        expect(dim).toHaveClass('opacity-0');
    });
});

describe('LandingHeader (mobile): going to a section', () => {
    const scrollIntoView = vi.fn();
    let targets: HTMLElement[] = [];

    beforeEach(() => {
        setMobile(true);
        Element.prototype.scrollIntoView = scrollIntoView;
        targets = navLinks.map((link) => {
            const target = document.createElement('section');
            target.id = link.href.slice(1);
            return document.body.appendChild(target);
        });
        renderHeader();
    });

    afterEach(() => {
        targets.forEach((target) => target.remove());
        scrollIntoView.mockReset();
        Reflect.deleteProperty(Element.prototype, 'scrollIntoView');
        window.history.replaceState(null, '', '/');
    });

    it.each(navLinks.map((link, i) => [link.label, link.href, i] as const))('scrolls to %s and puts it in the address', async (label, href, i) => {
        const { user, menu } = await openMenu();

        await user.click(menu.getByRole('menuitem', { name: label }));

        await waitFor(() => expect(scrollIntoView).toHaveBeenCalledTimes(1));
        expect(scrollIntoView.mock.contexts).toEqual([targets[i]]);
        expect(window.location.hash).toBe(href);
    });

    it('adds one step to the history, so Back returns to where the visitor was', async () => {
        const before = window.history.length;

        for (let pick = 0; pick < 2; pick++) {
            const { user, menu } = await openMenu();
            await user.click(menu.getByRole('menuitem', { name: navLinks[0].label }));
            await waitFor(() => expect(scrollIntoView).toHaveBeenCalledTimes(pick + 1));
            expect(window.history.length).toBe(before + 1);
        }
    });

    it('moves focus to the section without scrolling, so Tab continues from there', async () => {
        const focusTarget = vi.spyOn(targets[1], 'focus');
        const { user, menu } = await openMenu();

        await user.click(menu.getByRole('menuitem', { name: navLinks[1].label }));

        await waitFor(() => expect(targets[1]).toHaveFocus());
        expect(focusTarget).toHaveBeenCalledWith({ preventScroll: true });
    });

    it('waits for the menu to close, and does not focus the menu button, which cancels the scroll on iPhones', async () => {
        const { user, trigger, menu } = await openMenu();
        const focusTrigger = vi.spyOn(trigger, 'focus');
        let menuWasOpen = true;
        scrollIntoView.mockImplementation(() => {
            menuWasOpen = document.querySelector('[role="menu"]') !== null;
        });

        await user.click(menu.getByRole('menuitem', { name: navLinks[0].label }));

        await waitFor(() => expect(scrollIntoView).toHaveBeenCalled());
        expect(menuWasOpen).toBe(false);
        expect(focusTrigger).not.toHaveBeenCalled();
    });

    it('returns to the menu button without scrolling when closed with no pick', async () => {
        const { user, trigger } = await openMenu();

        await user.keyboard('{Escape}');

        await waitFor(() => expect(trigger).toHaveFocus());
        expect(scrollIntoView).not.toHaveBeenCalled();
        expect(window.location.hash).toBe('');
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
