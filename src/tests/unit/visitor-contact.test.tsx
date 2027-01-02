import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Contact } from '@/components/contact/contact';
import {
    CONTACT_ENDPOINT,
    CONTACT_ERRORS,
    CONTACT_META,
    CONTACT_SENT_COPY as SENT,
    MAX_VISITOR_MESSAGE_LENGTH,
    OTHER_SERVICE,
    VISITOR_BOOKING as BOOKING,
    VISITOR_COPY as COPY,
    VISITOR_SERVICES,
} from '@/components/contact/constants/contact-constants';
import { visitorMessage } from '@/components/contact/utils/contact-utils';
import { CONTACT_ROUTE, quoteRoute } from '@/components/dashboard/constants/dashboard-header-constants';
import { BRAND_NAME } from '@/components/landing/constants/landing-header-constants';
import { LEGAL_COPY } from '@/components/legal/constants/legal-constants';
import { callsTo, stubFetch, type Reply } from '../utils/fetch';
import { returnToTab } from '../utils/focus';
import { renderWithProviders } from '../utils/render';

const SERVER_MESSAGE_LIMIT = 2000;
const PHONE = `${COPY.phone} ${COPY.optional}`;
const REQUIRED_ERRORS = [
    [COPY.name, 'Please enter your name.'],
    [COPY.email, 'Please enter a valid email address.'],
    [COPY.zip, 'Please enter a 5-digit ZIP code.'],
    [COPY.message, 'Please write a message.'],
];
const scrollIntoView = vi.fn();

let routes: Record<string, Reply>;
let fetchMock: ReturnType<typeof stubFetch>;

const field = (name: string) => screen.getByRole('textbox', { name });
const service = (name: string) => screen.getByRole('radio', { name });
const submit = () => userEvent.click(screen.getByRole('button', { name: COPY.submit }));
const sentHeading = { level: 1, name: `${SENT.title} ${SENT.accent}` };
const sentMessages = () => callsTo(fetchMock, CONTACT_ENDPOINT);
const other = () => screen.queryByRole('textbox', { name: COPY.other });
const check = (name: string) => field(name).parentElement!.querySelector('span[aria-hidden="true"]');

const renderVisitor = async (route = CONTACT_ROUTE) => {
    renderWithProviders(<Contact />, { route });
    await screen.findByRole('heading', { level: 1, name: `${COPY.title} ${COPY.accent}` });
};

const fillIn = async (message = 'The pantry is full') => {
    await userEvent.type(field(COPY.name), 'Sam Lee');
    await userEvent.type(field(COPY.email), 'sam@example.com');
    await userEvent.type(field(COPY.zip), '20852');
    await userEvent.type(field(COPY.message), message);
};

beforeEach(() => {
    routes = { [CONTACT_ENDPOINT]: [204] };
    fetchMock = stubFetch(routes);
    Element.prototype.scrollIntoView = scrollIntoView;
});

afterEach(() => {
    vi.unstubAllGlobals();
    scrollIntoView.mockReset();
    Reflect.deleteProperty(Element.prototype, 'scrollIntoView');
});

describe('Contact for visitors: arriving from a quote button', () => {
    const picked = () => screen.getAllByRole<HTMLInputElement>('radio').filter(({ checked }) => checked).map(({ value }) => value);

    it.each(VISITOR_SERVICES)('starts with "$label" picked', async ({ label }) => {
        await renderVisitor(quoteRoute(label));
        expect(picked()).toEqual([label]);
    });

    it('sends the service it started with', async () => {
        await renderVisitor(quoteRoute('Kitchen & pantry'));
        await fillIn();
        await submit();

        await screen.findByRole('heading', sentHeading);
        expect(sentMessages()).toEqual([['POST', expect.objectContaining({ message: expect.stringContaining(`${COPY.service}: Kitchen & pantry`) })]]);
    });

    it('lets the visitor pick another service', async () => {
        await renderVisitor(quoteRoute('Closet'));
        await userEvent.click(service('Workplace'));
        expect(picked()).toEqual(['Workplace']);
    });

    it.each(['?service=blah', '?service=closet', '?service=', '?utm_source=google'])('picks nothing for %s', async (query) => {
        await renderVisitor(`${CONTACT_ROUTE}${query}`);
        expect(picked()).toEqual([]);
    });

    it('never sends a made-up service from the address', async () => {
        await renderVisitor(`${CONTACT_ROUTE}?service=blah`);
        await fillIn();
        await submit();

        await screen.findByRole('heading', sentHeading);
        expect(JSON.stringify(sentMessages())).not.toContain('blah');
    });
});

describe('Contact for visitors: the page', () => {
    it('opens with the public header and empty fields', async () => {
        await renderVisitor();

        expect(screen.getByRole('link', { name: `${BRAND_NAME} home` })).toHaveAttribute('href', '/');
        expect(screen.queryByRole('navigation', { name: 'Dashboard' })).not.toBeInTheDocument();
        for (const name of [COPY.name, COPY.email, COPY.zip, PHONE, COPY.message]) expect(field(name)).toHaveValue('');
        for (const { label } of VISITOR_SERVICES) expect(service(label)).not.toBeChecked();
    });

    it('has its own title and description, and can appear in search results', async () => {
        await renderVisitor();

        await waitFor(() => expect(document.title).toBe(CONTACT_META.title));
        expect(document.head.querySelector('meta[name="description"]')).toHaveAttribute('content', CONTACT_META.description);
        expect(document.head.querySelector('meta[name="robots"]')).not.toBeInTheDocument();
    });

    it('offers booking as the way to skip the back and forth', async () => {
        await renderVisitor();
        const booking = within(screen.getByRole('region', { name: BOOKING.title }));

        expect(booking.getByText(/back and forth/i)).toBeInTheDocument();
        expect(booking.getByRole('link', { name: LEGAL_COPY.book })).toHaveAttribute('href', LEGAL_COPY.bookTo);
    });

    it('asks for the details first and the message last', async () => {
        await renderVisitor();
        const order = screen.getAllByRole('textbox');

        expect(order).toEqual([COPY.name, COPY.email, COPY.zip, PHONE, COPY.message].map(field));
    });

    it('shows no example values that look filled in', async () => {
        await renderVisitor();
        for (const name of [COPY.name, COPY.email, COPY.zip, PHONE]) expect(field(name).getAttribute('placeholder')?.trim()).toBe('');
    });
});

describe('Contact for visitors: checking the form', () => {
    it('shows an error at every required field and sends nothing', async () => {
        await renderVisitor();
        await submit();

        expect(await screen.findAllByRole('alert')).toHaveLength(REQUIRED_ERRORS.length);
        for (const [name, problem] of REQUIRED_ERRORS) {
            expect(field(name)).toBeInvalid();
            expect(field(name)).toHaveAccessibleDescription(problem);
        }
        expect(field(PHONE)).toBeValid();
        expect(sentMessages()).toEqual([]);
    });

    it('clears an error once the field is corrected, and keeps the others', async () => {
        await renderVisitor();
        await submit();
        await screen.findAllByRole('alert');
        await userEvent.type(field(COPY.name), 'Sam');

        await waitFor(() => expect(field(COPY.name)).toBeValid());
        expect(screen.getAllByRole('alert')).toHaveLength(REQUIRED_ERRORS.length - 1);
    });

    it('refuses a phone number that cannot be one', async () => {
        await renderVisitor();
        await fillIn();
        await userEvent.type(field(PHONE), '12');
        await submit();

        expect(await screen.findByRole('alert')).toHaveTextContent('Please enter a valid phone number.');
        expect(sentMessages()).toEqual([]);
    });

    it('checks off each detail once it is valid', async () => {
        await renderVisitor();
        await userEvent.click(service(OTHER_SERVICE));
        for (const [name, start, rest] of [
            [COPY.name, ' ', 'Sam'],
            [COPY.email, 'sam@', 'example.com'],
            [COPY.zip, '2085', '2'],
            [PHONE, '301555', '0100'],
            [COPY.other, ' ', 'Attic'],
        ]) {
            await userEvent.type(field(name), start);
            expect(check(name)).toHaveClass('opacity-0');
            await userEvent.type(field(name), rest);
            expect(check(name)).not.toHaveClass('opacity-0');
        }
    });

    it('stops typing at the longest message it accepts', async () => {
        await renderVisitor();
        expect(field(COPY.message)).toHaveAttribute('maxlength', String(MAX_VISITOR_MESSAGE_LENGTH));
    });
});

describe('Contact for visitors: choosing a service', () => {
    it('keeps one choice at a time', async () => {
        await renderVisitor();
        await userEvent.click(service('Closet'));
        expect(service('Closet')).toBeChecked();

        await userEvent.click(service('Workplace'));
        expect(service('Workplace')).toBeChecked();
        expect(service('Closet')).not.toBeChecked();
    });

    it('asks what they need only when something else is picked', async () => {
        await renderVisitor();
        expect(other()).not.toBeInTheDocument();

        await userEvent.click(service(OTHER_SERVICE));
        expect(other()).toHaveValue('');
        expect(other()).toHaveAttribute('maxlength', '80');

        await userEvent.click(service('Closet'));
        expect(other()).not.toBeInTheDocument();
    });

    it('remembers what they typed if they come back to something else', async () => {
        await renderVisitor();
        await userEvent.click(service(OTHER_SERVICE));
        await userEvent.type(field(COPY.other), 'Attic');
        await userEvent.click(service('Closet'));
        await userEvent.click(service(OTHER_SERVICE));

        expect(other()).toHaveValue('Attic');
    });
});

describe('Contact for visitors: no session needed', () => {
    it('shows the form straight away', () => {
        renderWithProviders(<Contact />, { route: CONTACT_ROUTE });

        expect(field(COPY.name)).toBeInTheDocument();
        expect(screen.queryByRole('status')).not.toBeInTheDocument();
    });

    it('never calls the server before sending, and keeps what they typed when they come back to the tab', async () => {
        await renderVisitor();
        await userEvent.type(field(COPY.name), 'Sam Lee');
        await returnToTab();

        expect(field(COPY.name)).toHaveValue('Sam Lee');
        expect(fetchMock).not.toHaveBeenCalled();
    });
});

describe('Contact for visitors: sending', () => {
    it('sends the required details above the message, and leaves out what was skipped', async () => {
        await renderVisitor();
        await fillIn('  The pantry is full  ');
        await submit();

        await screen.findByRole('heading', sentHeading);
        expect(sentMessages()).toEqual([
            ['POST', { from: 'sam@example.com', message: 'Full name: Sam Lee\nZIP code: 20852\n\nThe pantry is full' }],
        ]);
    });

    it('sends without a service when they tab past the choices', async () => {
        await renderVisitor();
        act(() => service(VISITOR_SERVICES[0].label).focus());
        await userEvent.tab();
        expect(field(COPY.name)).toHaveFocus();

        await fillIn();
        await submit();

        await screen.findByRole('heading', sentHeading);
        expect(sentMessages()).toEqual([
            ['POST', { from: 'sam@example.com', message: 'Full name: Sam Lee\nZIP code: 20852\n\nThe pantry is full' }],
        ]);
    });

    it('adds the phone number and the service when given', async () => {
        await renderVisitor();
        await fillIn();
        await userEvent.type(field(PHONE), '(301) 555-0100');
        await userEvent.click(service('Kitchen & pantry'));
        await submit();

        await screen.findByRole('heading', sentHeading);
        expect(sentMessages()).toEqual([
            ['POST', {
                from: 'sam@example.com',
                message: 'Full name: Sam Lee\nPhone: (301) 555-0100\nZIP code: 20852\nHelp with: Kitchen & pantry\n\nThe pantry is full',
            }],
        ]);
    });

    it.each([
        ['what they need, when typed', 'Attic shelves', OTHER_SERVICE, `${OTHER_SERVICE}: Attic shelves`],
        ['something else alone, when left blank', '', OTHER_SERVICE, OTHER_SERVICE],
        ['only the final choice, when they change their mind', 'Attic shelves', 'Closet', 'Closet'],
    ])('sends %s', async (_, typed, finalChoice, sent) => {
        await renderVisitor();
        await fillIn();
        await userEvent.click(service(OTHER_SERVICE));
        if (typed) await userEvent.type(field(COPY.other), typed);
        await userEvent.click(service(finalChoice));
        await submit();

        await screen.findByRole('heading', sentHeading);
        expect(sentMessages()).toEqual([
            ['POST', { from: 'sam@example.com', message: `Full name: Sam Lee\nZIP code: 20852\nHelp with: ${sent}\n\nThe pantry is full` }],
        ]);
    });

    it.each(VISITOR_SERVICES)('stays within the limit of the API with every field full and $label picked', ({ label }) => {
        const message = visitorMessage({
            name: 'a'.repeat(80),
            from: 'sam@example.com',
            phone: '1'.repeat(25),
            zip: '20852-1234',
            service: label,
            other: 'a'.repeat(80),
            message: 'a'.repeat(MAX_VISITOR_MESSAGE_LENGTH),
        });
        expect(message.length).toBeLessThanOrEqual(SERVER_MESSAGE_LIMIT);
    });

    it('says it is sending, and ignores a second click', async () => {
        routes[CONTACT_ENDPOINT] = 'never';
        await renderVisitor();
        await fillIn();
        await submit();

        const button = await screen.findByRole('button', { name: COPY.sending });
        await userEvent.click(button);

        expect(button).toHaveAttribute('aria-busy', 'true');
        expect(field(COPY.message)).toHaveAttribute('readonly');
        expect(sentMessages()).toHaveLength(1);
    });

    it.each<[string, Reply | undefined, string]>([
        ['too many messages', [429, { detail: 'raw server text' }], CONTACT_ERRORS.tooMany],
        ['a broken server', [500, { detail: 'raw server text' }], CONTACT_ERRORS.generic],
        ['a lost connection', undefined, CONTACT_ERRORS.network],
    ])('explains %s and keeps what they wrote', async (_, reply, problem) => {
        if (reply) routes[CONTACT_ENDPOINT] = reply;
        else delete routes[CONTACT_ENDPOINT];
        await renderVisitor();
        await fillIn();
        await submit();

        expect(await screen.findByRole('alert')).toHaveTextContent(problem);
        expect(field(COPY.name)).toHaveValue('Sam Lee');
        expect(field(COPY.message)).toHaveValue('The pantry is full');
        expect(screen.queryByText('raw server text')).not.toBeInTheDocument();
        expect(screen.queryByRole('heading', sentHeading)).not.toBeInTheDocument();
    });
});

describe('Contact for visitors: after sending', () => {
    it('replaces the title and the form with a thank-you, and says where the reply goes', async () => {
        await renderVisitor();
        await fillIn();
        await submit();

        const heading = await screen.findByRole('heading', sentHeading);
        expect(heading).toHaveFocus();
        expect(screen.getAllByRole('heading', { level: 1 })).toEqual([heading]);
        expect(screen.getByRole('main', { name: `${SENT.title} ${SENT.accent}` })).toBeInTheDocument();
        expect(scrollIntoView.mock.contexts).toEqual([heading]);
        expect(screen.getByText('sam@example.com')).toBeInTheDocument();
        expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
        expect(screen.getByRole('region', { name: BOOKING.title })).toBeInTheDocument();
    });

    it('starts an empty message to write another, keeping the details', async () => {
        await renderVisitor();
        await fillIn('First');
        await submit();
        await userEvent.click(await screen.findByRole('button', { name: SENT.again }));

        expect(screen.getByRole('heading', { level: 1, name: `${COPY.title} ${COPY.accent}` })).toBeInTheDocument();
        expect(field(COPY.message)).toHaveValue('');
        expect(field(COPY.message)).toHaveFocus();
        expect(field(COPY.name)).toHaveValue('Sam Lee');
        expect(field(COPY.email)).toHaveValue('sam@example.com');
        expect(field(COPY.zip)).toHaveValue('20852');
        expect(screen.queryByRole('alert')).not.toBeInTheDocument();

        await userEvent.type(field(COPY.message), 'Second');
        await submit();
        await screen.findByRole('heading', sentHeading);
        expect(sentMessages()).toHaveLength(2);
    });
});
