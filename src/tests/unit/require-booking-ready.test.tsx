import { act, screen, waitFor } from '@testing-library/react';
import { Route, Routes, useLocation } from 'react-router';
import { ME_QUERY_KEY, type SignInResponse } from '@/components/auth/hooks/use-login';
import { RequireBookingReady } from '@/components/dashboard/components/require-booking-ready';
import { BOOK_VISIT_ROUTE, CALENDAR_ID, DASHBOARD_HOME_ROUTE, PHOTOS_ROUTE } from '@/components/dashboard/constants/dashboard-header-constants';
import type { Booking } from '@/components/dashboard/hooks/use-book-visit';
import { MAX_OPEN_REQUESTS } from '@/constants/open-requests';
import { noAddress, testAddress } from '../utils/address';
import { stubFetch } from '../utils/fetch';
import { createTestClient, renderWithProviders } from '../utils/render';
import { testUser } from '../utils/user';

function Dashboard() {
    return <p>Dashboard{useLocation().hash}</p>;
}

const BOOKINGS = '/api/bookings';
const ready = { ...testUser, ...testAddress };
const requests = (count: number): Booking[] =>
    Array.from({ length: count }, (_, id) => ({ id, date: '2099-01-19', time: '09:00:00', status: 'REQUESTED', customerNote: null, rooms: [] }));

const visit = (route: string, user: SignInResponse, bookings: Booking[] = []) => {
    stubFetch({ '/api/auth/validate': [200, user], [BOOKINGS]: [200, bookings] });
    const client = createTestClient();
    client.setQueryData(ME_QUERY_KEY, user);
    renderWithProviders(
        <Routes>
            <Route path={DASHBOARD_HOME_ROUTE} element={<Dashboard />} />
            <Route element={<RequireBookingReady />}>
                <Route path={BOOK_VISIT_ROUTE} element={<p>Booking page</p>} />
                <Route path={PHOTOS_ROUTE} element={<p>Booking page</p>} />
            </Route>
        </Routes>,
        { route, client },
    );
    return client;
};

afterEach(() => vi.unstubAllGlobals());

describe.each([BOOK_VISIT_ROUTE, PHOTOS_ROUTE])('RequireBookingReady on %s', (route) => {
    it('lets a customer who is ready through', () => {
        visit(`${route}?slot=5`, { ...testUser, ...testAddress });
        expect(screen.getByText('Booking page')).toBeInTheDocument();
    });

    it.each([
        ['their address', { ...testUser, ...noAddress }],
        ['their email', { ...testUser, ...testAddress, verified: false }],
        ['both', { ...testUser, ...noAddress, verified: false }],
    ])('sends a customer who still owes %s back to the calendar', (_, user) => {
        visit(`${route}?slot=5`, user);
        expect(screen.getByText(`Dashboard#${CALENDAR_ID}`)).toBeInTheDocument();
        expect(screen.queryByText('Booking page')).not.toBeInTheDocument();
    });

    it('sends a customer with too many requests back to the calendar', async () => {
        visit(`${route}?slot=5`, ready, requests(MAX_OPEN_REQUESTS));
        expect(await screen.findByText(`Dashboard#${CALENDAR_ID}`)).toBeInTheDocument();
    });

    it('lets a customer with room for one more request through', async () => {
        const client = visit(`${route}?slot=5`, ready, requests(MAX_OPEN_REQUESTS - 1));
        await waitFor(() => expect(client.getQueryData([BOOKINGS])).toHaveLength(MAX_OPEN_REQUESTS - 1));
        expect(screen.getByText('Booking page')).toBeInTheDocument();
    });

    it('does not throw them out when the request they just sent reaches the limit', async () => {
        const client = visit(`${route}?slot=5`, ready, requests(MAX_OPEN_REQUESTS - 1));
        await waitFor(() => expect(client.isFetching()).toBe(0));
        await act(async () => {
            client.setQueryData([BOOKINGS], requests(MAX_OPEN_REQUESTS));
            await new Promise((resolve) => setTimeout(resolve, 0));
        });

        expect(screen.getByText('Booking page')).toBeInTheDocument();
    });
});
