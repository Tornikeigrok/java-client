import { Suspense } from 'react';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '@/App';
import { QUOTE_FORM_COPY } from '@/admin/constants/quote-review-constants';
import type { Booking } from '@/components/dashboard/hooks/use-book-visit';
import { ACCEPT_COPY, DECLINE_COPY, DECLINED_TOAST, QUOTE_COPY, QUOTE_HEADING, QUOTE_RESULT } from '@/components/quotes/constants/quotes-constants';
import type { Quote, QuoteStatus } from '@/components/quotes/hooks/use-quote';
import { CANCEL_COPY, DETAILS_COPY, INDEX_COPY, QUOTE_LINK_LABEL, VISIT_STEPS, VISITS_HEADING } from '@/components/visits/constants/visits-constants';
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
    deposit: 70,
    organizerNote: null,
    status: 'SENT',
    expiresAt: '2027-01-10T23:59:00Z',
    date: '2027-01-19',
    time: '14:00:00',
    rooms: [{ name: 'Pantry', imageUrls: [] }],
    bookingStatus: 'REQUESTED',
    balanceStatus: null,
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
    it('goes from a visit to its quote, and on to Stripe to pay the deposit', async () => {
        renderApp('/dashboard/visits');
        await userEvent.click(await screen.findByRole('link', { name: `${QUOTE_LINK_LABEL} for January 19` }));
        await quotePage('SENT');

        vi.stubGlobal('location', new URL('http://localhost:3000/dashboard'));
        routes['/api/quotes/5/checkout'] = [200, { url: 'https://checkout.stripe.test/pay' }];
        await userEvent.click(screen.getByRole('button', { name: QUOTE_COPY.accept }));
        await userEvent.click(screen.getByRole('button', { name: ACCEPT_COPY.confirm }));

        await waitFor(() => expect(window.location.href).toBe('https://checkout.stripe.test/pay'));
        expect(callsTo(fetchMock, '/api/quotes/5/checkout')).toHaveLength(1);
    });

    it('comes back from Stripe, and the visit is confirmed everywhere', async () => {
        routes['/api/quotes/5'] = [200, quote];
        renderApp('/dashboard/quotes/5?payment=success');
        expect(await screen.findByText(QUOTE_COPY.confirmingPayment)).toBeInTheDocument();
        await waitFor(() => expect(screen.getByRole('link', { name: /^Next visit/ })).not.toHaveTextContent('Confirmed'));

        routes['/api/quotes/5'] = [200, { ...quote, status: 'ACCEPTED' }];
        routes[BOOKINGS] = [200, [booking({ status: 'CONFIRMED', quoteStatus: 'ACCEPTED' })]];

        await waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(QUOTE_HEADING.ACCEPTED.title), { timeout: 4000 });
        await waitFor(() => expect(screen.getByRole('link', { name: /^Next visit/ })).toHaveTextContent('Confirmed'));

        await userEvent.click(screen.getByRole('link', { name: QUOTE_RESULT.ACCEPTED.link.label }));
        await pageTitle(VISITS_HEADING);
        const progress = screen.getByRole('list', { name: DETAILS_COPY.progress });
        expect(within(progress).getByText(VISIT_STEPS.CONFIRMED.titles[1])).toBeInTheDocument();
    }, 10_000);

    it('declines a quote, and the visit moves to the past ones', async () => {
        renderApp('/dashboard/quotes/booking/7');
        await quotePage('SENT');

        routes['/api/quotes/5/decline'] = [204];
        routes[BOOKINGS] = [200, [booking({ status: 'CANCELLED', quoteStatus: 'DECLINED' })]];
        await userEvent.click(screen.getByRole('button', { name: QUOTE_COPY.decline }));
        await userEvent.click(screen.getByRole('button', { name: DECLINE_COPY.confirm }));

        await quotePage('DECLINED');
        expect(await screen.findAllByText(DECLINED_TOAST.title)).toHaveLength(1);

        await userEvent.click(screen.getByRole('link', { name: 'All visits' }));
        await pageTitle(VISITS_HEADING);
        const past = within(screen.getByRole('region', { name: INDEX_COPY.past.title }));
        expect(await past.findByText('Cancelled')).toBeInTheDocument();
        // They can still look back at what they declined.
        expect(quoteLinks()).toHaveLength(1);
    });

    it('cancels a booked visit, and its quote stops saying it is booked', async () => {
        routes[QUOTE] = [200, { ...quote, status: 'ACCEPTED', bookingStatus: 'CONFIRMED' }];
        routes[BOOKINGS] = [200, [booking({ status: 'CONFIRMED', quoteStatus: 'ACCEPTED' })]];
        renderApp('/dashboard/quotes/booking/7');
        await quotePage('ACCEPTED');
        await userEvent.click(screen.getByRole('link', { name: QUOTE_RESULT.ACCEPTED.link.label }));
        await userEvent.click(await screen.findByRole('button', { name: CANCEL_COPY.open }));

        routes['/api/bookings/7/cancel'] = [200, { fee: 0, refund: 70 }];
        routes[BOOKINGS] = [200, [booking({ status: 'CANCELLED', quoteStatus: 'ACCEPTED' })]];
        routes[QUOTE] = [200, { ...quote, status: 'ACCEPTED', bookingStatus: 'CANCELLED' }];
        await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: CANCEL_COPY.confirm }));

        const past = within(await screen.findByRole('region', { name: INDEX_COPY.past.title }));
        expect(await past.findByText('Cancelled')).toBeInTheDocument();
        await userEvent.click(screen.getByRole('link', { name: `${QUOTE_LINK_LABEL} for January 19` }));

        expect(await pageTitle(QUOTE_HEADING.CANCELLED)).toBeInTheDocument();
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
