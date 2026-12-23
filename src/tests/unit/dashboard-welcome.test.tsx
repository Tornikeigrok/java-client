import { act, screen, waitFor, within } from '@testing-library/react';
import type { QueryClient } from '@tanstack/react-query';
import type { ReactElement } from 'react';
import { Dashboard } from '@/components/dashboard/dashboard';
import { DashboardWelcome } from '@/components/dashboard/components/dashboard-welcome';
import { DAILY_NOTES } from '@/components/dashboard/constants/dashboard-welcome-constants';
import { ME_QUERY_KEY, type SignInResponse } from '@/components/auth/hooks/use-login';
import { createTestClient, renderWithProviders } from '../utils/render';
import { stubFetch, type Reply } from '../utils/fetch';
import { testUser } from '../utils/user';

let routes: Record<string, Reply>;

// Local time, like the component. Months count from 0: 11 is December.
const setNow = (day: number, hour = 9, minute = 0, month = 11, year = 2026) =>
    vi.setSystemTime(new Date(year, month, day, hour, minute));

// RequireAuth has already cached the user by the time the dashboard renders.
const renderWelcome = ({ user = testUser, ui = <DashboardWelcome /> }: { user?: SignInResponse; ui?: ReactElement } = {}) => {
    routes['/api/auth/validate'] = [200, user];
    const client = createTestClient();
    client.setQueryData(ME_QUERY_KEY, user);
    return renderWithProviders(ui, { route: '/dashboard', client });
};

const heading = () => screen.getByRole('heading', { level: 1 });

// The one daily note on screen. Fails if there are none or several.
const shownNote = () => screen.getByText((text) => DAILY_NOTES.includes(text)).textContent!;

// Renders the welcome at the current fake time, reads its note and cleans up.
const readNote = () => {
    const { unmount } = renderWelcome();
    const note = shownNote();
    unmount();
    return note;
};

// Changes the name on the server and refetches. Writing to the cache instead would race the refetch useMe starts on mount.
const renameUser = async (client: QueryClient, firstName: string) => {
    routes['/api/auth/validate'] = [200, { ...testUser, firstName }];
    await act(() => client.invalidateQueries({ queryKey: ME_QUERY_KEY }));
};

beforeEach(() => {
    routes = {};
    stubFetch(routes);
    // Only the clock is faked: React Query and Testing Library still need real timers.
    vi.useFakeTimers({ toFake: ['Date'] });
    setNow(23);
});

afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
});

describe('DashboardWelcome: loading', () => {
    it('renders nothing until the user is known', () => {
        routes['/api/auth/validate'] = 'never';
        const { container } = renderWithProviders(<DashboardWelcome />);

        expect(container).toBeEmptyDOMElement();
    });

    it('greets the user once they load', async () => {
        routes['/api/auth/validate'] = [200, testUser];
        renderWithProviders(<DashboardWelcome />);

        expect(await screen.findByRole('heading', { level: 1, name: 'Good morning, Jane.' })).toBeInTheDocument();
    });

    it('renders nothing when the user cannot be loaded', async () => {
        routes['/api/auth/validate'] = [401, { message: 'Unauthorized' }];
        const { container, client } = renderWithProviders(<DashboardWelcome />);

        await waitFor(() => expect(client.getQueryState(ME_QUERY_KEY)?.status).toBe('error'));
        expect(container).toBeEmptyDOMElement();
    });
});

describe('DashboardWelcome: greeting', () => {
    it.each([
        [4, 59, 'Good evening, Jane.'],
        [5, 0, 'Good morning, Jane.'],
        [11, 59, 'Good morning, Jane.'],
        [12, 0, 'Good afternoon, Jane.'],
        [17, 59, 'Good afternoon, Jane.'],
        [18, 0, 'Good evening, Jane.'],
    ])('at %i:%i says %j', (hour, minute, greeting) => {
        setNow(23, hour, minute);
        renderWelcome();

        expect(heading()).toHaveAccessibleName(greeting);
    });

    it('uses the first name only', () => {
        renderWelcome();
        const welcome = screen.getByRole('region');

        expect(welcome).not.toHaveTextContent(testUser.lastName);
        expect(welcome).not.toHaveTextContent(testUser.email);
    });

    it('lets a very long name wrap instead of running off a phone screen', () => {
        const firstName = 'Maximiliana'.repeat(5);
        renderWelcome({ user: { ...testUser, firstName } });

        expect(screen.getByText(`${firstName}.`)).toHaveClass('wrap-anywhere');
    });

    it('follows a name change without a reload', async () => {
        const { client } = renderWelcome();
        await renameUser(client, 'Janet');

        await waitFor(() => expect(heading()).toHaveAccessibleName('Good morning, Janet.'));
    });
});

describe('DashboardWelcome: date', () => {
    it('shows the weekday, month and day', () => {
        renderWelcome();
        expect(screen.getByText('Wednesday, December 23')).toBeInTheDocument();
    });

    it.each([
        [0, 1],
        [23, 59],
    ])("shows the customer's own date at %i:%i, not the UTC one", (hour, minute) => {
        setNow(23, hour, minute);
        renderWelcome();

        expect(screen.getByText('Wednesday, December 23')).toBeInTheDocument();
    });
});

describe('DashboardWelcome: daily note', () => {
    it('shows one note', () => {
        renderWelcome();
        expect(DAILY_NOTES).toContain(shownNote());
    });

    // Around midnight the UTC date differs from the local one, so counting UTC days would split the day in two.
    it('keeps the same note from the first minute of the day to the last', () => {
        const notes = Array.from({ length: 24 }, (_, hour) => {
            setNow(23, hour, hour === 23 ? 59 : 0);
            return readNote();
        });

        expect(new Set(notes).size).toBe(1);
    });

    it('changes at local midnight', () => {
        setNow(23, 23, 59);
        const before = readNote();
        setNow(24, 0, 0);

        expect(readNote()).not.toBe(before);
    });

    it('goes through every note in order before repeating, across the new year', () => {
        const start = DAILY_NOTES.indexOf(readNote());

        for (let i = 1; i <= DAILY_NOTES.length; i++) {
            setNow(23 + i);   // Date rolls December 32 over to January 1
            expect(readNote()).toBe(DAILY_NOTES[(start + i) % DAILY_NOTES.length]);
        }
    });

    // Days are 23 or 25 hours long when clocks change; the note must still move exactly one step a day.
    it.each([
        ['spring', 2],
        ['autumn', 9],
    ])('moves one note a day through the %s clock change', (_, month) => {
        setNow(1, 0, 30, month);
        let previous = DAILY_NOTES.indexOf(readNote());

        for (let day = 2; day <= 40; day++) {
            setNow(day, 0, 30, month);
            const current = DAILY_NOTES.indexOf(readNote());
            expect(current).toBe((previous + 1) % DAILY_NOTES.length);
            previous = current;
        }
    });

    it('does not swap the text under a reader when midnight passes', async () => {
        setNow(23, 23, 59);
        const { client } = renderWelcome();
        const note = shownNote();

        setNow(24, 5, 0);
        await renameUser(client, 'Janet');

        await waitFor(() => expect(heading()).toHaveAccessibleName('Good evening, Janet.'));
        expect(shownNote()).toBe(note);
        expect(screen.getByText('Wednesday, December 23')).toBeInTheDocument();
    });
});

describe('DashboardWelcome: stays plain text', () => {
    it('has nothing to click, no pictures and no background artwork', () => {
        renderWelcome();
        const welcome = screen.getByRole('region');

        expect(welcome.querySelector('button, a, input, img, svg, picture')).toBeNull();
        expect(welcome.outerHTML).not.toMatch(/\bbg-|background/);
    });

    it('reads date, greeting, note, and nothing else', () => {
        renderWelcome();
        expect(Array.from(screen.getByRole('region').children, (el) => el.textContent)).toEqual([
            'Wednesday, December 23',
            'Good morning, Jane.',
            shownNote(),
        ]);
    });

    it('only animates for people who have not asked for reduced motion', () => {
        renderWelcome();
        const classes = Array.from(screen.getByRole('region').querySelectorAll('*'), (el) => [...el.classList]).flat();
        const animated = classes.filter((c) => c.includes('animate-'));

        expect(animated.length).toBeGreaterThan(0);
        animated.forEach((c) => expect(c).toMatch(/^motion-safe:/));
    });
});

describe('Dashboard page', () => {
    it('shows the welcome inside the main landmark, with a single h1 that names its section', () => {
        renderWelcome({ ui: <Dashboard /> });
        const main = within(screen.getByRole('main'));

        expect(main.getByRole('region', { name: 'Good morning, Jane.' })).toBeInTheDocument();
        expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    });
});

describe('DAILY_NOTES', () => {
    it('has no duplicates', () => {
        expect(new Set(DAILY_NOTES).size).toBe(DAILY_NOTES.length);
    });

    it.each(DAILY_NOTES)('is a short, finished sentence: %s', (note) => {
        expect(note).toBe(note.trim());
        expect(note).toMatch(/^[A-Z].*\.$/);
        expect(note.length).toBeLessThanOrEqual(120);
    });
});
