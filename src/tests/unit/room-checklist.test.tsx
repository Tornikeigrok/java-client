import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { ROOMS, ROOMS_HEADING, ROOM_AUTOPLAY_MS } from '@/components/landing/constants/landing-body-constants';
import { RoomChecklist } from '@/components/landing/room-checklist';
import { setMobile } from '../utils/viewport';

const view = vi.hoisted(() => ({ inView: true }));
vi.mock('motion/react', async (importOriginal) => ({
    ...(await importOriginal<typeof import('motion/react')>()),
    useInView: () => view.inView,
}));

const LAST = ROOMS.length - 1;
const tab = (i: number) => screen.getByRole('tab', { name: ROOMS[i].name });
const timer = () => screen.getByRole('tab', { selected: true }).querySelector<HTMLElement>('[style*="animation-duration"]')!;
const finishTimer = () => fireEvent(timer(), new Event('webkitAnimationEnd', { bubbles: true }));

const checklist = () => <MemoryRouter><RoomChecklist /></MemoryRouter>;

let rerender: ReturnType<typeof render>['rerender'];

const setInView = (inView: boolean) => {
    view.inView = inView;
    rerender(checklist());
};

beforeEach(() => {
    view.inView = true;
    ({ rerender } = render(checklist()));
});

describe('RoomChecklist: copy', () => {
    it('is a region named by its heading', () => {
        expect(screen.getByRole('region', { name: `${ROOMS_HEADING.title} ${ROOMS_HEADING.accent}` })).toBeInTheDocument();
    });

    it('ends on Anywhere, after the named rooms', () => {
        expect(ROOMS[LAST].name).toBe('Anywhere');
    });

    it('always says that any other room can be organized, whichever room is open', async () => {
        const user = userEvent.setup();
        for (let i = 0; i <= LAST; i++) {
            await user.click(tab(i));
            expect(screen.getByText(ROOMS_HEADING.more.lead).closest('p')).toHaveTextContent(`${ROOMS_HEADING.more.lead} ${ROOMS_HEADING.more.text}`);
            expect(screen.getByText(ROOMS_HEADING.note)).toBeInTheDocument();
        }
    });

    it('links to the garage and basement page', () => {
        expect(screen.getByRole('link', { name: ROOMS_HEADING.more.link.label })).toHaveAttribute('href', '/garage-basement-organizing');
    });

    it('keeps every checklist in the page, but only the open one reachable', () => {
        const panels = screen.getAllByRole('tabpanel', { hidden: true });
        ROOMS.forEach((room, i) => {
            for (const item of [...room.edit, ...room.order]) expect(within(panels[i]).getByText(item)).toBeInTheDocument();
        });
        expect(screen.getAllByRole('tabpanel')).toEqual([panels[0]]);
        expect(panels.filter((panel) => !panel.hasAttribute('inert'))).toEqual([panels[0]]);
    });

    it('hides the big animated word from screen readers, since the tabs already name the rooms', () => {
        const words = document.querySelectorAll('[data-type]');
        expect([...words].map((word) => word.textContent)).toEqual(ROOMS.map(({ name }) => name));
        for (const word of words) expect(word.closest('[aria-hidden="true"]')).toBeInTheDocument();
    });
});

describe('RoomChecklist: autoplay', () => {
    it('gives each room the set time', () => {
        expect(timer().style.animationDuration).toBe(`${ROOM_AUTOPLAY_MS}ms`);
    });

    it('runs the timer only while the section is on screen', () => {
        expect(timer()).toHaveClass('motion-safe:animate-progress');

        setInView(false);
        expect(timer()).not.toHaveClass('motion-safe:animate-progress');
        expect(timer()).toHaveClass('scale-x-0');

        setInView(true);
        expect(timer()).toHaveClass('motion-safe:animate-progress');
    });

    it('pauses while keyboard focus is inside, but keeps going on hover', () => {
        expect(timer()).toHaveClass('group-focus-within/rooms:[animation-play-state:paused]');
        expect(timer().className).not.toContain('group-hover');

        const group = timer().closest('[class~="group/rooms"]');
        expect(group).toContainElement(screen.getByRole('tablist'));
        expect(group).toContainElement(screen.getByRole('tabpanel'));
    });

    it('goes through the rooms in order and stays on the last one', () => {
        for (let i = 0; i < LAST; i++) {
            expect(tab(i)).toHaveAttribute('aria-selected', 'true');
            finishTimer();
        }
        expect(tab(LAST)).toHaveAttribute('aria-selected', 'true');

        finishTimer();
        expect(tab(LAST)).toHaveAttribute('aria-selected', 'true');
    });

    it('stops for good once a room is clicked', async () => {
        const user = userEvent.setup();
        await user.click(tab(1));
        finishTimer();
        expect(tab(1)).toHaveAttribute('aria-selected', 'true');
    });

    it('stops for good once a room is picked with the arrow keys', async () => {
        const user = userEvent.setup();
        await user.tab();
        await user.tab();
        expect(tab(0)).toHaveFocus();

        await user.keyboard('{ArrowDown}');
        finishTimer();
        expect(tab(1)).toHaveAttribute('aria-selected', 'true');
    });
});

describe('RoomChecklist: keyboard', () => {
    it('also moves with the left and right arrows, as phones show the rooms in a row', async () => {
        const user = userEvent.setup();
        await user.click(tab(0));

        await user.keyboard('{ArrowRight}');
        expect(tab(1)).toHaveFocus();
        expect(screen.getByRole('tabpanel')).toHaveAccessibleName(ROOMS[1].name);

        await user.keyboard('{ArrowLeft}{ArrowLeft}');
        expect(tab(LAST)).toHaveFocus();
    });

    it('announces the direction the rooms are laid out in', () => {
        expect(screen.getByRole('tablist')).toHaveAttribute('aria-orientation', 'vertical');

        act(() => setMobile(true));
        expect(screen.getByRole('tablist')).toHaveAttribute('aria-orientation', 'horizontal');
    });

    it('ignores other keys', async () => {
        const user = userEvent.setup();
        await user.click(tab(1));
        await user.keyboard('a{Home}');
        expect(tab(1)).toHaveAttribute('aria-selected', 'true');
    });

    it.each(['altKey', 'ctrlKey', 'metaKey'])('leaves arrow shortcuts with %s to the browser', (modifier) => {
        const notPrevented = fireEvent.keyDown(tab(0), { key: 'ArrowLeft', [modifier]: true });

        expect(notPrevented).toBe(true);
        expect(tab(0)).toHaveAttribute('aria-selected', 'true');
    });

    it('puts only the open room in the tab order', () => {
        const inOrder = within(screen.getByRole('tablist')).getAllByRole('tab').filter((t) => t.tabIndex === 0);
        expect(inOrder).toEqual([tab(0)]);
    });
});
