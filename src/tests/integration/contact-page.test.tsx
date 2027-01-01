import { Suspense } from 'react';
import { act, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '@/App';
import { CONTACT_COPY, CONTACT_ENDPOINT, CONTACT_SENT_COPY, VISITOR_BOOKING, VISITOR_COPY } from '@/components/contact/constants/contact-constants';
import type { Booking } from '@/components/dashboard/hooks/use-book-visit';
import { CONTACT_LABEL } from '@/components/landing/constants/landing-header-constants';
import { LEGAL_COPY } from '@/components/legal/constants/legal-constants';
import { DECLINE_COPY, DECLINE_REASONS, QUOTE_COPY } from '@/components/quotes/constants/quotes-constants';
import type { Quote } from '@/components/quotes/hooks/use-quote';
import { RESCHEDULE_COPY } from '@/components/visits/constants/visits-constants';
import { callsTo, stubFetch, type Reply } from '../utils/fetch';
import { renderWithProviders } from '../utils/render';
import { testUser } from '../utils/user';
import { setMobile } from '../utils/viewport';

const VALIDATE = '/api/auth/validate';
const BOOKINGS = '/api/bookings';
const QUOTE = '/api/quotes/5';

const visit: Booking = {
    id: 7,
    date: '2027-01-19',
    time: '14:00:00',
    status: 'CONFIRMED',
    quoteStatus: 'ACCEPTED',
    customerNote: null,
    reschedulesLeft: 0,
    rooms: [{ name: 'Pantry', imageUrls: [] }],
};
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

const renderApp = (route: string) => renderWithProviders(<Suspense fallback={null}><App /></Suspense>, { route });
const contactPage = () => screen.findByRole('heading', { level: 1, name: `${CONTACT_COPY.title} ${CONTACT_COPY.accent}` });
const visitorPage = () => screen.findByRole('heading', { level: 1, name: `${VISITOR_COPY.title} ${VISITOR_COPY.accent}` });
const signOut = () => { routes[VALIDATE] = [401, {}]; };

const sendsAbout = async (about: string) => {
    await contactPage();
    expect(screen.getByText(about)).toBeInTheDocument();
    await userEvent.type(screen.getByRole('textbox', { name: CONTACT_COPY.message }), 'Please help');
    await userEvent.click(screen.getByRole('button', { name: CONTACT_COPY.submit }));

    await screen.findByRole('button', { name: CONTACT_SENT_COPY.again });
    expect(callsTo(fetchMock, CONTACT_ENDPOINT)).toEqual([['POST', { from: testUser.email, message: `${about}\n\nPlease help` }]]);
};

beforeAll(async () => {
    await Promise.all([
        import('@/components/contact/contact'),
        import('@/components/contact/dashboard-contact'),
        import('@/components/dashboard/components/dashboard-header'),
        import('@/components/visits/visits'),
        import('@/components/quotes/quotes'),
        import('@/components/auth/login'),
        import('@/pages/terms-page'),
        import('@/pages/privacy-page'),
    ]);
}, 30_000);

beforeEach(() => {
    routes = { [VALIDATE]: [200, testUser], [BOOKINGS]: [200, [visit]], [QUOTE]: [200, quote], [CONTACT_ENDPOINT]: [204] };
    fetchMock = stubFetch(routes);
    vi.stubGlobal('scrollTo', vi.fn());
    Element.prototype.scrollIntoView = vi.fn();
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 11, 23, 14, 0));
});

afterEach(() => {
    vi.useRealTimers();
    Reflect.deleteProperty(Element.prototype, 'scrollIntoView');
    vi.unstubAllGlobals();
});

describe('Contact page for visitors', () => {
    it('opens without signing in or calling the server', async () => {
        signOut();
        renderApp('/contact');

        expect(await visitorPage()).toBeInTheDocument();
        expect(fetchMock).not.toHaveBeenCalled();
    });

    it('is the same page for someone signed in, without checking who they are', async () => {
        renderApp('/contact');

        expect(await visitorPage()).toBeInTheDocument();
        expect(screen.getByRole('textbox', { name: VISITOR_COPY.email })).toHaveValue('');
        expect(screen.queryByRole('navigation', { name: 'Dashboard' })).not.toBeInTheDocument();
        expect(fetchMock).not.toHaveBeenCalled();
    });

    it('opens from the landing footer', async () => {
        signOut();
        renderApp('/');
        await userEvent.click(within(await screen.findByRole('contentinfo')).getByRole('link', { name: CONTACT_LABEL }));

        expect(await visitorPage()).toBeInTheDocument();
    });

    it.each(['/terms', '/privacy'])('opens from %s', async (route) => {
        signOut();
        renderApp(route);
        await userEvent.click(await screen.findByRole('link', { name: LEGAL_COPY.contact }));

        expect(await visitorPage()).toBeInTheDocument();
    });

    it('opens from the landing header', async () => {
        signOut();
        renderApp('/');
        await userEvent.click(within(await screen.findByRole('navigation', { name: 'Main' })).getByRole('link', { name: CONTACT_LABEL }));

        expect(await visitorPage()).toBeInTheDocument();
    });

    it('opens from the landing menu on a phone', async () => {
        signOut();
        act(() => setMobile(true));
        renderApp('/');
        await userEvent.click(await screen.findByRole('button', { name: 'Menu' }));
        await userEvent.click(screen.getByRole('menuitem', { name: CONTACT_LABEL }));

        expect(await visitorPage()).toBeInTheDocument();
    });

    it('sends the details and the message together, without an account', async () => {
        signOut();
        renderApp('/contact');
        await visitorPage();
        await userEvent.type(screen.getByRole('textbox', { name: VISITOR_COPY.name }), 'Sam Lee');
        await userEvent.type(screen.getByRole('textbox', { name: VISITOR_COPY.email }), 'sam@example.com');
        await userEvent.type(screen.getByRole('textbox', { name: VISITOR_COPY.zip }), '20852');
        await userEvent.click(screen.getByRole('radio', { name: 'Closet' }));
        await userEvent.type(screen.getByRole('textbox', { name: VISITOR_COPY.message }), 'Too many coats');
        await userEvent.click(screen.getByRole('button', { name: VISITOR_COPY.submit }));

        await screen.findByRole('button', { name: CONTACT_SENT_COPY.again });
        expect(callsTo(fetchMock, CONTACT_ENDPOINT)).toEqual([
            ['POST', { from: 'sam@example.com', message: 'Full name: Sam Lee\nZIP code: 20852\nHelp with: Closet\n\nToo many coats' }],
        ]);
    });

    it('takes a visitor who would rather book to sign in', async () => {
        signOut();
        renderApp('/contact');
        await visitorPage();
        const booking = within(screen.getByRole('region', { name: VISITOR_BOOKING.title }));
        await userEvent.click(booking.getByRole('link', { name: LEGAL_COPY.book }));

        expect(await screen.findByRole('heading', { level: 1, name: /^sign in\.?$/i })).toBeInTheDocument();
    });
});

describe('Contact page for customers', () => {
    it('opens directly in the dashboard, with their email filled in', async () => {
        renderApp('/dashboard/contact');

        await contactPage();
        expect(screen.getByRole('textbox', { name: `${CONTACT_COPY.from} ${CONTACT_COPY.fromLabel}` })).toHaveValue(testUser.email);
        expect(screen.getAllByRole('navigation', { name: 'Dashboard' })).toHaveLength(1);
        expect(screen.getAllByRole('main')).toHaveLength(1);
    });

    it('asks a signed-out visitor to sign in first', async () => {
        signOut();
        renderApp('/dashboard/contact');

        expect(await screen.findByRole('heading', { level: 1, name: /^sign in\.?$/i })).toBeInTheDocument();
        expect(screen.queryByRole('textbox', { name: CONTACT_COPY.message })).not.toBeInTheDocument();
    });

    it('opens from the menu, without a subject', async () => {
        renderApp('/dashboard/visits');
        const menu = within(await screen.findByRole('navigation', { name: 'Dashboard' }));
        await userEvent.click(menu.getByRole('link', { name: 'Contact' }));

        await contactPage();
        expect(screen.queryByText(CONTACT_COPY.about)).not.toBeInTheDocument();
        expect(within(screen.getByRole('navigation', { name: 'Dashboard' })).getByRole('link', { name: 'Contact' })).toHaveAttribute('aria-current', 'page');
    });

    it('knows which quote the question is about', async () => {
        renderApp('/dashboard/quotes/5');
        await userEvent.click(await screen.findByRole('link', { name: QUOTE_COPY.contactUs }));

        await sendsAbout(QUOTE_COPY.contactAbout(5));
    });

    it('knows which quote is too expensive, without declining it', async () => {
        renderApp('/dashboard/quotes/5');
        await userEvent.click(await screen.findByRole('button', { name: QUOTE_COPY.decline }));
        await userEvent.click(screen.getByRole('radio', { name: DECLINE_REASONS[0].label }));
        await userEvent.click(screen.getByRole('link', { name: DECLINE_COPY.tooExpensiveLink }));

        await sendsAbout(QUOTE_COPY.contactAbout(5));
        expect(callsTo(fetchMock, `${QUOTE}/decline`)).toEqual([]);
    });

    it('knows which visit they can no longer move themselves', async () => {
        renderApp('/dashboard/visits');
        await userEvent.click(await screen.findByRole('button', { name: RESCHEDULE_COPY.open }));
        await userEvent.click(within(screen.getByRole('dialog')).getByRole('link', { name: RESCHEDULE_COPY.contact }));

        await sendsAbout(RESCHEDULE_COPY.contactAbout('Tuesday, January 19 at 2:00 pm'));
    });

    it('still goes to sign in after logging out here', async () => {
        routes['/api/auth/logout'] = [204];
        renderApp('/dashboard/contact');
        await contactPage();
        await userEvent.click(screen.getByRole('button', { name: 'Account menu' }));
        signOut();
        await userEvent.click(await screen.findByRole('menuitem', { name: 'Log out' }));

        expect(await screen.findByRole('heading', { level: 1, name: /^sign in\.?$/i })).toBeInTheDocument();
    });
});
