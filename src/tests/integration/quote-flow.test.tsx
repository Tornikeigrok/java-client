import { Suspense } from 'react';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '@/App';
import { QUOTE_FORM_COPY } from '@/admin/constants/quote-review-constants';
import type { Booking } from '@/components/dashboard/hooks/use-book-visit';
import { ACCEPT_COPY, ANSWER_TOAST, DECLINE_COPY, QUOTE_COPY, QUOTE_HEADING, QUOTE_RESULT } from '@/components/quotes/constants/quotes-constants';
import type { Quote, QuoteStatus } from '@/components/quotes/hooks/use-quote';
import { DETAILS_COPY, INDEX_COPY, QUOTE_LINK_LABEL, VISIT_STEPS, VISITS_HEADING } from '@/components/visits/constants/visits-constants';
import { callsTo, stubFetch, type Reply } from '../utils/fetch';
import { renderWithProviders } from '../utils/render';
import { testUser } from '../utils/user';

const BOOKINGS = '/api/bookings';
const QUOTE = '/api/quotes/booking/7';

const booking = (changes: Partial<Booking> = {}): Booking => ({
    id: 7,
    date: '2027-01-19',
    time: '14:00:00',
    status: 'REQUESTED',
    quoteStatus: 'SENT',
    customerNote: null,
    rooms: [{ name: 'Pantry', imageUrls: [] }],
    ...changes,
});
const quote: Quote = {
    id: 5,
    price: 350,
    organizerNote: null,
    status: 'SENT',
    expiresAt: '2027-01-10T23:59:00Z',
    date: '2027-01-19',
    time: '14:00:00',
    rooms: [{ name: 'Pantry', imageUrls: [] }],
};

let routes: Record<string, Reply>;
let fetchMock: ReturnType<typeof stubFetch>;

// The real App, so its routes are tested too. Its pages load on demand, hence the Suspense.
const renderApp = (route: string) => renderWithProviders(<Suspense fallback={null}><App /></Suspense>, { route });
const pageTitle = ({ title, accent }: { title: string; accent: string }) => screen.findByRole('heading', { level: 1, name: `${title} ${accent}` });
const quotePage = (status: QuoteStatus) => pageTitle(QUOTE_HEADING[status]);
const quoteLinks = () => screen.queryAllByRole('link', { name: new RegExp(`^${QUOTE_LINK_LABEL}`) });

// Loaded ahead, so the first test doesn't spend its time on it.
beforeAll(async () => {
    await Promise.all([
        import('@/components/dashboard/components/dashboard-header'),
        import('@/components/visits/visits'),
        import('@/components/quotes/quotes'),
        import('@/admin/quote-review'),
    ]);
}, 30_000);

beforeEach(() => {
    routes = { '/api/auth/validate': [200, testUser], [BOOKINGS]: [200, [booking()]], [QUOTE]: [200, quote] };
    fetchMock = stubFetch(routes);
    vi.stubGlobal('scrollTo', vi.fn());
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 11, 23, 14, 0));
});

afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
});

describe('From a visit to its quote and back', () => {
    it('accepts a quote, and the visit is confirmed everywhere', async () => {
        renderApp('/dashboard/visits');
        await userEvent.click(await screen.findByRole('link', { name: `${QUOTE_LINK_LABEL} for January 19` }));
        await quotePage('SENT');

        routes['/api/quotes/5/accept'] = [204];
        routes[BOOKINGS] = [200, [booking({ status: 'CONFIRMED', quoteStatus: 'ACCEPTED' })]];
        await userEvent.click(screen.getByRole('button', { name: QUOTE_COPY.accept }));
        await userEvent.click(screen.getByRole('button', { name: ACCEPT_COPY.confirm }));

        await quotePage('ACCEPTED');
        expect(await screen.findAllByText(ANSWER_TOAST.ACCEPTED.title)).toHaveLength(1);
        await waitFor(() => expect(screen.getByRole('link', { name: /^Next visit/ })).toHaveTextContent('Confirmed'));

        await userEvent.click(screen.getByRole('link', { name: QUOTE_RESULT.ACCEPTED.link.label }));
        await pageTitle(VISITS_HEADING);
        const progress = screen.getByRole('list', { name: DETAILS_COPY.progress });
        expect(within(progress).getByText(VISIT_STEPS.CONFIRMED.titles[1])).toBeInTheDocument();
        expect(callsTo(fetchMock, '/api/quotes/5/accept')).toHaveLength(1);
    });

    it('declines a quote, and the visit moves to the past ones', async () => {
        renderApp('/dashboard/quotes/booking/7');
        await quotePage('SENT');

        routes['/api/quotes/5/decline'] = [204];
        routes[BOOKINGS] = [200, [booking({ status: 'CANCELLED', quoteStatus: 'DECLINED' })]];
        await userEvent.click(screen.getByRole('button', { name: QUOTE_COPY.decline }));
        await userEvent.click(screen.getByRole('button', { name: DECLINE_COPY.confirm }));

        await quotePage('DECLINED');
        expect(await screen.findAllByText(ANSWER_TOAST.DECLINED.title)).toHaveLength(1);

        await userEvent.click(screen.getByRole('link', { name: 'All visits' }));
        await pageTitle(VISITS_HEADING);
        const past = within(screen.getByRole('region', { name: INDEX_COPY.past.title }));
        expect(await past.findByText('Cancelled')).toBeInTheDocument();
        // They can still look back at what they declined.
        expect(quoteLinks()).toHaveLength(1);
    });

    // Regression: the button was there before there was anything to see.
    it('has no way to a quote until it is sent', async () => {
        routes[BOOKINGS] = [200, [booking({ quoteStatus: null })]];
        renderApp('/dashboard/visits');
        await screen.findByRole('article');

        expect(quoteLinks()).toEqual([]);
    });
});

describe("The owner's side", () => {
    it('opens the booking to price it, outside the customer dashboard', async () => {
        const { quoteStatus: _, ...requested } = booking();
        routes['/api/admin/display-booking/7'] = [200, { ...requested, firstName: 'Jane', lastName: 'Doe', email: 'jane@example.com' }];
        renderApp('/quote-review/7');

        expect(await screen.findByRole('heading', { level: 1, name: 'Jane Doe' })).toBeInTheDocument();
        expect(screen.getByRole('form', { name: QUOTE_FORM_COPY.title })).toBeInTheDocument();
        expect(screen.queryByRole('navigation', { name: 'Dashboard' })).not.toBeInTheDocument();
    });
});
