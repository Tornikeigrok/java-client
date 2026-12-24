import { act, screen, waitFor, within } from '@testing-library/react';
import { useLocation } from 'react-router';
import userEvent from '@testing-library/user-event';
import { DashboardRoomSelection } from '@/components/dashboard/components/dashboard-room-selection';
import { AVAILABILITY_ENDPOINT } from '@/components/dashboard/constants/dashboard-calendar-constants';
import { BOOK_VISIT_ROUTE, DASHBOARD_HOME_ROUTE, PHOTOS_ROUTE } from '@/components/dashboard/constants/dashboard-header-constants';
import {
    BOOKING_STEPS,
    NOTES_MAX_LENGTH,
    OTHER_ROOM,
    OTHER_ROOM_MAX_LENGTH,
    ROOMS,
    ROOM_SELECTION_COPY as COPY,
    ROOM_SELECTION_META,
    VISIT_COPY,
} from '@/components/dashboard/constants/dashboard-room-selection-constants';
import type { DayAvailability } from '@/components/dashboard/hooks/use-availability';
import { createTestClient, renderWithProviders } from '../utils/render';
import { callsTo, stubFetch, type Reply } from '../utils/fetch';

// Two times on one day and one on another, so finding the wrong slot or pairing it with the wrong day shows up.
const MONDAY: DayAvailability = { date: '2026-12-28', slots: [{ id: 5, time: '11:00' }, { id: 6, time: '13:30' }] };
const FRIDAY: DayAvailability = { date: '2027-01-08', slots: [{ id: 7, time: '08:00' }] };
const DAYS = [MONDAY, FRIDAY];

let routes: Record<string, Reply>;
let fetchMock: ReturnType<typeof stubFetch>;

const renderPage = (search = '?slot=5', availability: Reply = [200, DAYS], client = createTestClient()) => {
    routes[AVAILABILITY_ENDPOINT] = availability;
    return renderWithProviders(<DashboardRoomSelection />, { route: `${BOOK_VISIT_ROUTE}${search}`, client });
};

// Renders and waits for the chosen time to be found.
const renderLoaded = async () => {
    const view = renderPage();
    await screen.findByText('11:00 am');
    return view;
};

const refetch = ({ client }: ReturnType<typeof renderPage>) =>
    act(() => client.invalidateQueries({ queryKey: [AVAILABILITY_ENDPOINT] }));

const room = (name: string) => screen.getByRole('checkbox', { name: new RegExp(`^${name}`) });
const otherField = () => screen.getByLabelText<HTMLInputElement>(COPY.other.label);
const notesField = () => screen.getByLabelText<HTMLTextAreaElement>(COPY.notes.title);
const continueButton = () => screen.getByRole<HTMLButtonElement>('button', { name: COPY.next });
const step = (number: number) => screen.getAllByRole('listitem')[number - 1];
const formData = () => new FormData(continueButton().form!);

beforeEach(() => {
    routes = {};
    fetchMock = stubFetch(routes);
});

afterEach(() => vi.unstubAllGlobals());

describe('Room selection: the chosen time', () => {
    it.each([
        ['5', /Monday,\s*December 28/, '11:00 am'],
        ['6', /Monday,\s*December 28/, '1:30 pm'],
        ['7', /Friday,\s*January 8/, '8:00 am'],
    ])('confirms the day and time of slot %s', async (id, day, time) => {
        renderPage(`?slot=${id}`);

        expect(await screen.findByText(time)).toBeInTheDocument();
        expect(screen.getByRole('status')).toHaveTextContent(day);
        expect(screen.getByRole('link', { name: VISIT_COPY.change })).toHaveAttribute('href', DASHBOARD_HOME_ROUTE);
    });

    it('asks the availability endpoint once', async () => {
        await renderLoaded();
        expect(callsTo(fetchMock, AVAILABILITY_ENDPOINT)).toEqual([['GET', undefined]]);
    });

    it('shows a time already in the cache at once, without a loading message', () => {
        const client = createTestClient();
        client.setQueryData([AVAILABILITY_ENDPOINT], DAYS);
        renderPage('?slot=5', 'never', client);

        expect(screen.getByText('11:00 am')).toBeInTheDocument();
        expect(screen.queryByText(VISIT_COPY.loading)).not.toBeInTheDocument();
    });

    it('says it is looking while the times load, and does not call the slot taken', () => {
        renderPage('?slot=5', 'never');

        expect(screen.getByRole('status')).toHaveTextContent(VISIT_COPY.loading);
        expect(screen.queryByText(VISIT_COPY.taken.title)).not.toBeInTheDocument();
        expect(screen.getByRole('link', { name: VISIT_COPY.change })).toBeInTheDocument();
    });
});

describe('Room selection: no usable time', () => {
    it.each([
        ['no slot in the URL', ''],
        ['an empty slot', '?slot='],
    ])('asks for a time first with %s, even while times are still loading', (_, search) => {
        renderPage(search, 'never');

        expect(screen.getByText(VISIT_COPY.none.title)).toBeInTheDocument();
        expect(screen.queryByText(VISIT_COPY.loading)).not.toBeInTheDocument();
        expect(screen.getByRole('link', { name: VISIT_COPY.choose })).toHaveAttribute('href', DASHBOARD_HOME_ROUTE);
    });

    it.each([
        ['a slot that is gone', '?slot=999', DAYS],
        ['a slot that is not a number', '?slot=5abc', DAYS],
        ['nothing open at all', '?slot=5', []],
    ])('says the time is no longer open: %s', async (_, search, days) => {
        renderPage(search, [200, days]);

        expect(await screen.findByText(VISIT_COPY.taken.title)).toBeInTheDocument();
        expect(screen.getByRole('link', { name: VISIT_COPY.choose })).toHaveAttribute('href', DASHBOARD_HOME_ROUTE);
    });

    it('tells a failed request apart from a taken time', async () => {
        renderPage('?slot=5', [500, {}]);

        expect(await screen.findByText(VISIT_COPY.error.title)).toBeInTheDocument();
        expect(screen.queryByText(VISIT_COPY.taken.title)).not.toBeInTheDocument();
        expect(screen.getByRole('link', { name: VISIT_COPY.choose })).toBeInTheDocument();
    });

    it('still lets rooms be picked while the time is missing', async () => {
        renderPage('');
        await userEvent.click(room('Kitchen'));
        expect(room('Kitchen')).toBeChecked();
    });
});

describe('Room selection: booking steps', () => {
    it('shows three steps in order, with this page as the current one', async () => {
        await renderLoaded();

        expect(screen.getAllByRole('listitem')).toHaveLength(3);
        expect(step(1)).toHaveTextContent(BOOKING_STEPS.time.label);
        expect(step(2)).toHaveTextContent(BOOKING_STEPS.rooms.label);
        expect(step(3)).toHaveTextContent(BOOKING_STEPS.photos.label);
        expect(screen.getAllByRole('listitem', { current: 'step' })).toEqual([step(2)]);
        expect(screen.getByText(BOOKING_STEPS.progress)).toBeInTheDocument();
    });

    it('marks the time as done only once it is found, for screen readers too', async () => {
        renderPage();
        expect(step(1)).not.toHaveTextContent('(done)');

        await screen.findByText('11:00 am');
        expect(step(1)).toHaveTextContent('(done)');
        expect(step(2)).not.toHaveTextContent('(done)');
        expect(step(3)).not.toHaveTextContent('(done)');
    });

    it('never marks the time as done when the slot is gone', async () => {
        renderPage('?slot=999');
        await screen.findByText(VISIT_COPY.taken.title);
        expect(step(1)).not.toHaveTextContent('(done)');
    });
});

describe('Room selection: picking rooms', () => {
    it('offers every room, in order, with nothing picked', async () => {
        await renderLoaded();
        const boxes = within(screen.getByRole('group', { name: COPY.rooms })).getAllByRole<HTMLInputElement>('checkbox');

        expect(boxes.map((box) => box.value)).toEqual(ROOMS.map(({ name }) => name));
        boxes.forEach((box) => expect(box).not.toBeChecked());
        ROOMS.forEach(({ covers }) => expect(screen.getByText(covers)).toBeInTheDocument());
    });

    it('picks several rooms and lets one go without touching the others', async () => {
        await renderLoaded();
        await userEvent.click(room('Kitchen'));
        await userEvent.click(room('Garage'));
        await userEvent.click(room('Closet'));
        await userEvent.click(room('Garage'));

        expect(room('Kitchen')).toBeChecked();
        expect(room('Closet')).toBeChecked();
        expect(room('Garage')).not.toBeChecked();
    });

    it('picks a room from anywhere on its row', async () => {
        await renderLoaded();
        await userEvent.click(screen.getByText('Shelves, dry goods, back-stock'));
        expect(room('Pantry')).toBeChecked();
    });

    it('works from the keyboard', async () => {
        await renderLoaded();
        const user = userEvent.setup();

        act(() => room('Kitchen').focus());
        await user.keyboard(' ');
        expect(room('Kitchen')).toBeChecked();

        await user.tab();
        expect(room('Pantry')).toHaveFocus();
    });

    // The name is drawn twice, bold and serif, for the roll-over on picking.
    it('reads each room name once to screen readers', async () => {
        await renderLoaded();
        ROOMS.forEach(({ name, covers }) => expect(screen.getByRole('checkbox', { name: `${name} ${covers}` })).toBeInTheDocument());
    });
});

describe('Room selection: another space and notes', () => {
    it('takes the name of another space, up to its limit', async () => {
        await renderLoaded();
        await userEvent.click(room(OTHER_ROOM));
        await userEvent.type(otherField(), 'Attic');

        expect(otherField()).toHaveValue('Attic');
        expect(otherField()).toHaveAttribute('maxlength', String(OTHER_ROOM_MAX_LENGTH));
    });

    it('takes a note over several lines, described by its hint and capped at the limit of the API', async () => {
        await renderLoaded();
        await userEvent.type(notesField(), 'Start with the pantry.{Enter}Mind the cat.');

        expect(notesField()).toHaveValue('Start with the pantry.\nMind the cat.');
        expect(notesField()).toHaveAccessibleDescription(COPY.notes.hint);
        expect(notesField()).toHaveAttribute('maxlength', String(NOTES_MAX_LENGTH));
        // ScheduleBookingDto rejects anything longer.
        expect(NOTES_MAX_LENGTH).toBe(1000);
    });
});

// The names here are what the submit handler reads.
describe('Room selection: form data', () => {
    it('is empty until something is chosen', async () => {
        await renderLoaded();

        expect(formData().getAll('rooms')).toEqual([]);
        expect(formData().get('otherRoom')).toBe('');
        expect(formData().get('customerNote')).toBe('');
    });

    it('carries the picked rooms in page order, the other space and the note', async () => {
        await renderLoaded();
        await userEvent.click(room(OTHER_ROOM));
        await userEvent.click(room('Bathroom'));
        await userEvent.click(room('Kitchen'));
        await userEvent.type(otherField(), 'Attic');
        await userEvent.type(notesField(), 'Ring twice');

        expect(formData().getAll('rooms')).toEqual(['Kitchen', 'Bathroom', OTHER_ROOM]);
        expect(formData().get('otherRoom')).toBe('Attic');
        expect(formData().get('customerNote')).toBe('Ring twice');
    });
});

// Shows where the router is, and what was handed over.
function LocationProbe() {
    const { pathname, search, state } = useLocation();
    return <p data-testid='location'>{JSON.stringify({ to: pathname + search, state })}</p>;
}
const currentLocation = () => JSON.parse(screen.getByTestId('location').textContent!);

const renderWithState = (state: unknown, search = '?slot=5') => {
    routes[AVAILABILITY_ENDPOINT] = [200, DAYS];
    return renderWithProviders(<><DashboardRoomSelection /><LocationProbe /></>, { route: { pathname: BOOK_VISIT_ROUTE, search, state } });
};

describe('Room selection: on to photos', () => {
    it('hands over the rooms, the other space and the note, and keeps the chosen time', async () => {
        renderWithState(null);
        await userEvent.click(room('Kitchen'));
        await userEvent.click(room(OTHER_ROOM));
        await userEvent.type(otherField(), 'Attic');
        await userEvent.type(notesField(), 'Ring twice');
        await userEvent.click(continueButton());

        expect(currentLocation()).toEqual({
            to: `${PHOTOS_ROUTE}?slot=5`,
            state: { rooms: ['Kitchen', OTHER_ROOM], otherRoom: 'Attic', customerNote: 'Ring twice' },
        });
    });

    it('brings back what was chosen before', () => {
        renderWithState({ rooms: ['Kitchen', OTHER_ROOM], otherRoom: 'Attic', customerNote: 'Ring twice' });

        const picked = screen.getAllByRole<HTMLInputElement>('checkbox').filter((box) => box.checked);
        expect(picked.map(({ value }) => value)).toEqual(['Kitchen', OTHER_ROOM]);
        expect(otherField()).toHaveValue('Attic');
        expect(notesField()).toHaveValue('Ring twice');
    });

    it('starts empty when the saved state is not a draft', () => {
        renderWithState({ rooms: 'Kitchen' });

        screen.getAllByRole('checkbox').forEach((box) => expect(box).not.toBeChecked());
        expect(notesField()).toHaveValue('');
    });
});

describe('Room selection: regressions', () => {
    // A native submit reloads the page as ?rooms=..., which drops the chosen slot from the URL.
    it.each([
        ['the button is clicked', async () => userEvent.click(continueButton())],
        ['Enter is pressed in the other space field', async () => userEvent.type(otherField(), 'Attic{Enter}')],
    ])('never reloads the page when %s', async (_, submit) => {
        await renderLoaded();
        const prevented = vi.fn();
        const onSubmit = (event: Event) => prevented(event.defaultPrevented);
        // On window, so it runs after React has handled the event.
        window.addEventListener('submit', onSubmit);
        try {
            await submit();
        } finally {
            window.removeEventListener('submit', onSubmit);
        }

        expect(prevented.mock.calls).toEqual([[true]]);
    });

    it('keeps the picks and the note when the time is taken in the meantime', async () => {
        const view = await renderLoaded();
        await userEvent.click(room('Kitchen'));
        await userEvent.type(notesField(), 'Ring twice');

        routes[AVAILABILITY_ENDPOINT] = [200, [FRIDAY]];
        await refetch(view);

        expect(await screen.findByText(VISIT_COPY.taken.title)).toBeInTheDocument();
        expect(room('Kitchen')).toBeChecked();
        expect(notesField()).toHaveValue('Ring twice');
    });

    it('keeps the chosen time on screen when a later refresh fails', async () => {
        const view = await renderLoaded();
        routes[AVAILABILITY_ENDPOINT] = [500, {}];
        await refetch(view);

        await waitFor(() => expect(view.client.getQueryState([AVAILABILITY_ENDPOINT])?.status).toBe('error'));
        expect(screen.getByText('11:00 am')).toBeInTheDocument();
        expect(screen.queryByText(VISIT_COPY.error.title)).not.toBeInTheDocument();
    });

    // CSS counters only count boxes that come earlier in the page: move the count above the list and it always reads 0.
    it('writes the "selected" count after the rooms it counts', async () => {
        await renderLoaded();
        const position = room(OTHER_ROOM).compareDocumentPosition(screen.getByText(COPY.pickAny));
        expect(position & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    });

    // The CSS that opens the "which space" field looks for this marker.
    it('marks only the last row as the one that opens the other space field', async () => {
        await renderLoaded();
        expect(screen.getAllByRole('checkbox').filter((box) => box.hasAttribute('data-other'))).toEqual([room(OTHER_ROOM)]);
    });
});

describe('Room selection: structure', () => {
    it('is a main landmark named by the only h1', async () => {
        await renderLoaded();
        const name = `${COPY.title} ${COPY.accent}`;

        expect(screen.getByRole('main', { name })).toBeInTheDocument();
        expect(screen.getAllByRole('heading', { level: 1 })).toEqual([screen.getByRole('heading', { level: 1, name })]);
        expect(screen.getByRole('region', { name: BOOKING_STEPS.title })).toBeInTheDocument();
    });

    it('sets the page title and description, and stays out of search results', async () => {
        await renderLoaded();

        await waitFor(() => expect(document.title).toBe(ROOM_SELECTION_META.title));
        expect(document.head.querySelector('meta[name="description"]')).toHaveAttribute('content', ROOM_SELECTION_META.description);
        expect(document.head.querySelector('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
    });
});

describe('Room list data', () => {
    it('has unique names, and ends with the catch-all', () => {
        const names = ROOMS.map(({ name }) => name);

        expect(new Set(names).size).toBe(names.length);
        expect(names.indexOf(OTHER_ROOM)).toBe(names.length - 1);
    });
});
