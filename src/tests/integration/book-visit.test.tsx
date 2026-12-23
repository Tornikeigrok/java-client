// From the calendar to the rooms, through the app's real routes, auth guard and shared header. Only fetch and the clock are mocked.
import { Suspense } from 'react';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '@/App';
import { AVAILABILITY_ENDPOINT, CALENDAR_COPY } from '@/components/dashboard/constants/dashboard-calendar-constants';
import { BOOK_VISIT_ROUTE } from '@/components/dashboard/constants/dashboard-header-constants';
import { ROOM_SELECTION_COPY, VISIT_COPY } from '@/components/dashboard/constants/dashboard-room-selection-constants';
import { renderWithProviders } from '../utils/render';
import { stubFetch, type Reply } from '../utils/fetch';
import { testUser } from '../utils/user';

const DAYS = [{ date: '2026-12-28', slots: [{ id: 5, time: '11:00' }, { id: 6, time: '13:00' }] }];
const roomsHeading = { level: 1, name: `${ROOM_SELECTION_COPY.title} ${ROOM_SELECTION_COPY.accent}` };
// Pages are lazy: the first one to load also waits for its files.
const LAZY = { timeout: 5000 };

const renderApp = (route: string, validate: Reply = [200, testUser]) => {
    stubFetch({ '/api/auth/validate': validate, [AVAILABILITY_ENDPOINT]: [200, DAYS] });
    return renderWithProviders(<Suspense fallback={null}><App /></Suspense>, { route });
};

const book = async (time: string) => {
    await userEvent.click(await screen.findByRole('button', { name: time }, LAZY));
    await userEvent.click(screen.getByRole('link', { name: `${CALENDAR_COPY.book} ${time}` }));
    await screen.findByRole('heading', roomsHeading, LAZY);
};

beforeEach(() => {
    // Only the clock is faked: React Query and user-event still need real timers.
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 11, 23, 14, 0));
});

afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
});

describe('Booking a visit: calendar to rooms', () => {
    it('confirms the time picked on the calendar, under the shared header', async () => {
        renderApp('/dashboard');
        await book('1:00 pm');

        expect(screen.getByRole('status')).toHaveTextContent(/Monday,\s*December 28\s*1:00 pm/);
        expect(screen.getByRole('banner')).toBeInTheDocument();
    }, 15_000);

    it('goes back to change the time, and confirms the new one', async () => {
        renderApp('/dashboard');
        await book('1:00 pm');
        await userEvent.click(screen.getByRole('link', { name: VISIT_COPY.change }));
        await book('11:00 am');

        expect(screen.getByRole('status')).toHaveTextContent('11:00 am');
        expect(screen.queryByText('1:00 pm')).not.toBeInTheDocument();
    }, 15_000);

    it('finds the time again when the page is opened or refreshed directly', async () => {
        renderApp(`${BOOK_VISIT_ROUTE}?slot=5`);

        expect(await screen.findByText('11:00 am', {}, LAZY)).toBeInTheDocument();
        expect(screen.getByRole('heading', roomsHeading)).toBeInTheDocument();
    }, 15_000);

    it('sends a signed-out visitor to sign in, without showing the rooms', async () => {
        renderApp(`${BOOK_VISIT_ROUTE}?slot=5`, [401, { message: 'Unauthorized' }]);

        expect(await screen.findAllByLabelText('Email', {}, LAZY)).not.toHaveLength(0);
        expect(screen.queryByRole('heading', roomsHeading)).not.toBeInTheDocument();
    }, 15_000);
});
