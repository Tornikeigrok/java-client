import { createEvent, fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useLocation } from 'react-router';
import { DashboardPhotosUpload } from '@/components/dashboard/components/dashboard-photos-upload';
import { AVAILABILITY_ENDPOINT } from '@/components/dashboard/constants/dashboard-calendar-constants';
import { BOOK_VISIT_ROUTE, DASHBOARD_HOME_ROUTE, PHOTOS_ROUTE } from '@/components/dashboard/constants/dashboard-header-constants';
import {
    MAX_PHOTO_MB,
    NO_ROOMS,
    PHOTO_ERRORS,
    PHOTO_SLOTS,
    PHOTOS_COPY as COPY,
    PHOTOS_META,
    SEND_ERRORS,
} from '@/components/dashboard/constants/dashboard-photos-constants';
import { BOOKING_STEPS, OTHER_ROOM, VISIT_COPY } from '@/components/dashboard/constants/dashboard-room-selection-constants';
import { callsTo, stubFetch, type Reply } from '../utils/fetch';
import { photoFile, stubPhotoApis } from '../utils/photos';
import { renderWithProviders } from '../utils/render';

const SCHEDULE = '/api/bookings/schedule';
const DAYS = [{ date: '2026-12-28', slots: [{ id: 5, time: '11:00' }, { id: 6, time: '13:30' }] }];
const DRAFT = { rooms: ['Kitchen', OTHER_ROOM], otherRoom: 'Attic', customerNote: 'Ring twice' };

let routes: Record<string, Reply>;
let fetchMock: ReturnType<typeof stubFetch>;
let apis: ReturnType<typeof stubPhotoApis>;

// Shows where the router is.
function LocationProbe() {
    const { pathname, search } = useLocation();
    return <p data-testid='location'>{pathname + search}</p>;
}
const currentPath = () => screen.getByTestId('location').textContent;

const renderPage = (state: unknown = DRAFT, search = '?slot=5') =>
    renderWithProviders(<><DashboardPhotosUpload /><LocationProbe /></>, { route: { pathname: PHOTOS_ROUTE, search, state } });

// Renders and waits for the chosen time to be found.
const renderLoaded = async (state?: unknown) => {
    const view = renderPage(state);
    await screen.findByText('11:00 am');
    return view;
};

const input = (room: string) => screen.getByLabelText<HTMLInputElement>(COPY.inputLabel(room));
const roomItem = (room: string) => screen.getByRole('heading', { level: 3, name: room }).closest('li')!;
const roomStatus = (room: string) => within(roomItem(room)).getByRole('status');
const previews = (room: string) => within(roomItem(room)).queryAllByRole<HTMLImageElement>('img').map(({ alt }) => alt);
// The message tied to a room's picker, exactly as written: some hold a non-breaking space, which getByText turns into a plain one.
const errorOf = (room: string) => document.getElementById(input(room).getAttribute('aria-describedby') ?? '')?.textContent;
const removeButton = (file: string, room: string) => screen.getByRole('button', { name: COPY.remove(file, room) });
const send = () => userEvent.click(screen.getByRole('button', { name: COPY.next }));
const requests = () => callsTo(fetchMock, SCHEDULE) as [string, FormData][];

// Adds photos and waits until each one has its preview.
const addPhotos = async (room: string, ...names: string[]) => {
    await userEvent.upload(input(room), names.map((name) => photoFile(name)));
    await waitFor(() => expect(previews(room)).toEqual(expect.arrayContaining(names)));
};
const fillEveryRoom = async () => {
    await addPhotos('Kitchen', 'k1.jpg', 'k2.jpg');
    await addPhotos('Attic', 'a1.jpg');
};

beforeEach(() => {
    routes = { [AVAILABILITY_ENDPOINT]: [200, DAYS], [SCHEDULE]: [201] };
    fetchMock = stubFetch(routes);
    apis = stubPhotoApis();
});

afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
});

describe('Photos: the chosen rooms', () => {
    it('shows each room once, in order, with the typed name for the other space', async () => {
        await renderLoaded();
        const list = screen.getByRole('main').querySelector('form')!;

        expect(within(list).getAllByRole('heading', { level: 3 }).map((heading) => heading.querySelector('span span')?.textContent)).toEqual(['Kitchen', 'Attic']);
        expect(screen.queryByText(OTHER_ROOM)).not.toBeInTheDocument();
        expect(screen.getByText(COPY.ready(0, 2))).toBeInTheDocument();
    });

    it('gives each room its own picker and both slots', async () => {
        await renderLoaded();
        ['Kitchen', 'Attic'].forEach((room) => {
            expect(input(room)).toHaveAttribute('accept', 'image/jpeg,image/png,image/webp');
            expect(input(room).multiple).toBe(true);
            PHOTO_SLOTS.forEach(({ title }) => {
                expect(within(roomItem(room)).getByText(title).closest('label')).toHaveAttribute('for', input(room).id);
            });
            expect(roomStatus(room)).toHaveTextContent(COPY.required);
        });
    });

    it.each([
        ['opened directly', null],
        ['with no rooms picked', { ...DRAFT, rooms: [] }],
        ['with broken state', { rooms: 'Kitchen' }],
    ])('sends the customer to pick rooms first, keeping their time: %s', async (_, state) => {
        await renderLoaded(state);

        expect(screen.getByRole('heading', { name: NO_ROOMS.title })).toBeInTheDocument();
        expect(screen.getByRole('link', { name: NO_ROOMS.link })).toHaveAttribute('href', `${BOOK_VISIT_ROUTE}?slot=5`);
        expect(screen.queryByRole('button', { name: COPY.next })).not.toBeInTheDocument();
    });
});

describe('Photos: adding and removing', () => {
    it('puts photos in the room they were added to, and counts it as ready', async () => {
        await renderLoaded();
        await addPhotos('Kitchen', 'k1.jpg');

        expect(roomStatus('Kitchen')).toHaveTextContent(COPY.count(1));
        expect(roomStatus('Attic')).toHaveTextContent(COPY.required);
        expect(previews('Attic')).toEqual([]);
        expect(screen.getByText(COPY.ready(1, 2))).toBeInTheDocument();
    });

    it('uses up a slot per photo', async () => {
        await renderLoaded();
        const [first, second] = PHOTO_SLOTS;
        const kitchen = within(roomItem('Kitchen'));

        await addPhotos('Kitchen', 'k1.jpg');
        expect(kitchen.queryByText(first.title)).not.toBeInTheDocument();
        expect(kitchen.getByText(second.title)).toBeInTheDocument();

        await addPhotos('Kitchen', 'k2.jpg');
        expect(kitchen.queryByText(second.title)).not.toBeInTheDocument();
        expect(roomStatus('Kitchen')).toHaveTextContent(COPY.count(2));
    });

    it('keeps two and explains when more are picked', async () => {
        await renderLoaded();
        await userEvent.upload(input('Kitchen'), ['k1.jpg', 'k2.jpg', 'k3.jpg'].map((name) => photoFile(name)));

        await waitFor(() => expect(previews('Kitchen')).toEqual(['k1.jpg', 'k2.jpg']));
        expect(input('Kitchen')).toHaveAccessibleDescription(PHOTO_ERRORS.tooMany);
    });

    it.each([
        ['the wrong type', photoFile('plan.pdf', { type: 'application/pdf' }), PHOTO_ERRORS.type],
        ['too big a file', photoFile('huge.jpg', { mb: MAX_PHOTO_MB + 1 }), PHOTO_ERRORS.size],
        ['a file that is not really a photo', photoFile('broken.jpg'), PHOTO_ERRORS.unreadable],
    ])('refuses %s, in that room only', async (_, file, message) => {
        await renderLoaded();
        // Skips the picker's own filter, which dropped files never go through.
        await userEvent.setup({ applyAccept: false }).upload(input('Kitchen'), file);

        await waitFor(() => expect(errorOf('Kitchen')).toBe(message));
        expect(input('Kitchen')).toBeInvalid();
        expect(input('Attic')).toBeValid();
        expect(roomStatus('Kitchen')).toHaveTextContent(COPY.required);
    });

    it('clears the message once a good photo is added', async () => {
        await renderLoaded();
        await userEvent.upload(input('Kitchen'), photoFile('huge.jpg', { mb: MAX_PHOTO_MB + 1 }));
        expect(errorOf('Kitchen')).toBe(PHOTO_ERRORS.size);

        await addPhotos('Kitchen', 'k1.jpg');
        expect(errorOf('Kitchen')).toBeUndefined();
        expect(input('Kitchen')).toBeValid();
    });

    it('removes one photo, leaves the rest, and hands focus to the picker', async () => {
        await renderLoaded();
        await fillEveryRoom();
        await userEvent.click(removeButton('k1.jpg', 'Kitchen'));

        await waitFor(() => expect(previews('Kitchen')).toEqual(['k2.jpg']));
        expect(previews('Attic')).toEqual(['a1.jpg']);
        expect(input('Kitchen')).toHaveFocus();
    });

    // The input has to be emptied after each pick, or the browser sees no change.
    it('takes a photo again after it was removed', async () => {
        await renderLoaded();
        await addPhotos('Kitchen', 'k1.jpg');
        await userEvent.click(removeButton('k1.jpg', 'Kitchen'));
        await waitFor(() => expect(previews('Kitchen')).toEqual([]));

        await addPhotos('Kitchen', 'k1.jpg');
        expect(previews('Kitchen')).toEqual(['k1.jpg']);
    });

    it('takes the same photo for two rooms', async () => {
        await renderLoaded();
        await addPhotos('Kitchen', 'both.jpg');
        await addPhotos('Attic', 'both.jpg');
        expect(screen.getByText(COPY.ready(2, 2))).toBeInTheDocument();
    });

    it('is skipped by Tab only while the room is full', async () => {
        await renderLoaded();
        await addPhotos('Kitchen', 'k1.jpg');
        expect(input('Kitchen')).not.toHaveAttribute('tabindex');

        await addPhotos('Kitchen', 'k2.jpg');
        expect(input('Kitchen')).toHaveAttribute('tabindex', '-1');
    });
});

describe('Photos: drag and drop', () => {
    const files = (...list: File[]) => ({ dataTransfer: { types: ['Files'], files: list } });

    it('adds dropped photos to the room under the pointer', async () => {
        await renderLoaded();
        fireEvent.dragOver(roomItem('Attic'), files());
        expect(roomItem('Attic')).toHaveAttribute('data-dragging');
        expect(roomItem('Kitchen')).not.toHaveAttribute('data-dragging');

        fireEvent.drop(roomItem('Attic'), files(photoFile('a1.jpg')));
        await waitFor(() => expect(previews('Attic')).toEqual(['a1.jpg']));
        expect(roomItem('Attic')).not.toHaveAttribute('data-dragging');
        expect(previews('Kitchen')).toEqual([]);
    });

    it('stays lit while the pointer moves inside the room, and goes out when it leaves', async () => {
        await renderLoaded();
        const kitchen = roomItem('Kitchen');
        const leaveTo = (target: Element) => {
            const event = createEvent.dragLeave(kitchen);
            Object.defineProperty(event, 'relatedTarget', { value: target });
            fireEvent(kitchen, event);
        };
        fireEvent.dragOver(kitchen, files());

        leaveTo(input('Kitchen'));
        expect(kitchen).toHaveAttribute('data-dragging');
        leaveTo(input('Attic'));
        expect(kitchen).not.toHaveAttribute('data-dragging');
    });

    // Left alone, the browser opens the file in place of the page. fireEvent gives false when that's prevented.
    it('never lets a file dropped beside the rooms replace the page', async () => {
        await renderLoaded();
        const main = screen.getByRole('main');

        expect(fireEvent.dragOver(main, files())).toBe(false);
        expect(fireEvent.drop(main, files(photoFile('a.jpg')))).toBe(false);
        expect(screen.getByText(COPY.ready(0, 2))).toBeInTheDocument();
    });

    it('leaves dragged text alone', async () => {
        await renderLoaded();
        const text = { dataTransfer: { types: ['text/plain'], files: [] } };

        expect(fireEvent.dragOver(roomItem('Kitchen'), text)).toBe(true);
        expect(roomItem('Kitchen')).not.toHaveAttribute('data-dragging');
    });
});

describe('Photos: sending', () => {
    it('sends the time, rooms, photos and note, then goes to the dashboard', async () => {
        await renderLoaded();
        await fillEveryRoom();
        await send();

        await waitFor(() => expect(currentPath()).toBe(DASHBOARD_HOME_ROUTE));
        expect(requests()).toHaveLength(1);
        const [[method, form]] = requests();
        const photoNames = (key: string) => form.getAll(key).map((file) => (file as File).name);

        expect(method).toBe('POST');
        expect(form.get('date')).toBe('2026-12-28');
        expect(form.get('time')).toBe('11:00');
        expect(form.get('customerNote')).toBe('Ring twice');
        expect(form.get('rooms[0].name')).toBe('Kitchen');
        expect(photoNames('rooms[0].images')).toEqual(['k1.jpg', 'k2.jpg']);
        expect(form.get('rooms[1].name')).toBe('Attic');
        expect(photoNames('rooms[1].images')).toEqual(['a1.jpg']);
    });

    it('says nothing about missing photos until the first try', async () => {
        await renderLoaded();
        expect(screen.queryByText(PHOTO_ERRORS.missing)).not.toBeInTheDocument();
        expect(input('Kitchen')).toBeValid();
    });

    it('sends nothing with a room missing, and takes the customer to that room', async () => {
        await renderLoaded();
        await addPhotos('Kitchen', 'k1.jpg');
        await send();

        expect(requests()).toEqual([]);
        expect(input('Attic')).toHaveAccessibleDescription(PHOTO_ERRORS.missing);
        expect(input('Attic')).toHaveFocus();
        expect(apis.scrollIntoView.mock.contexts).toEqual([roomItem('Attic')]);
        expect(input('Kitchen')).toBeValid();
    });

    it('starts at the first of several missing rooms, and clears each as it gets a photo', async () => {
        await renderLoaded();
        await send();
        expect(screen.getAllByText(PHOTO_ERRORS.missing)).toHaveLength(2);
        expect(input('Kitchen')).toHaveFocus();

        await addPhotos('Kitchen', 'k1.jpg');
        expect(input('Kitchen')).toBeValid();
        expect(screen.getAllByText(PHOTO_ERRORS.missing)).toHaveLength(1);
    });

    it('stops a request the API would refuse as too large', async () => {
        const rooms = ['Kitchen', 'Pantry', 'Closet', 'Bedroom', 'Garage'];
        await renderLoaded({ ...DRAFT, rooms });
        for (const room of rooms) {
            await userEvent.upload(input(room), ['1.jpg', '2.jpg'].map((name) => photoFile(name, { mb: MAX_PHOTO_MB })));
            await waitFor(() => expect(previews(room)).toHaveLength(2));
        }
        await send();

        expect(screen.getAllByRole('alert').map(({ textContent }) => textContent).filter(Boolean)).toEqual([PHOTO_ERRORS.total]);
        expect(requests()).toEqual([]);
    });

    it('sends once, however often the button is clicked', async () => {
        routes[SCHEDULE] = 'never';
        await renderLoaded();
        await fillEveryRoom();
        await send();
        // React Query tells the page it's sending on the next tick.
        await userEvent.click(await screen.findByRole('button', { name: COPY.sending }));

        expect(requests()).toHaveLength(1);
    });

    it.each([
        ['the time was taken', [409, { message: 'Time already taken' }]],
        ['the server fails', [500, {}]],
    ] as [string, Reply][])('stays put and keeps the photos when %s', async (_, reply) => {
        routes[SCHEDULE] = reply;
        const { client } = await renderLoaded();
        await fillEveryRoom();
        await send();

        await waitFor(() => expect(client.getMutationCache().getAll()[0]?.state.status).toBe('error'));
        expect(currentPath()).toBe(`${PHOTOS_ROUTE}?slot=5`);
        expect(previews('Kitchen')).toEqual(['k1.jpg', 'k2.jpg']);
        expect(previews('Attic')).toEqual(['a1.jpg']);
    });

    it('asks for an address when the API says there is none, and keeps the photos', async () => {
        routes[SCHEDULE] = [403, { code: 'ADDRESS_REQUIRED' }];
        await renderLoaded();
        await fillEveryRoom();
        await send();

        const { text, link } = SEND_ERRORS.noAddress;
        expect(await screen.findByText(text)).toBeInTheDocument();
        expect(screen.getByRole('link', { name: link.label })).toHaveAttribute('href', link.to);
        expect(previews('Kitchen')).toEqual(['k1.jpg', 'k2.jpg']);
    });

    it('sends nothing without an open time', async () => {
        renderPage(DRAFT, '?slot=999');
        await screen.findByText(VISIT_COPY.taken.title);
        await fillEveryRoom();
        await send();

        expect(requests()).toEqual([]);
        expect(currentPath()).toBe(`${PHOTOS_ROUTE}?slot=999`);
    });
});

describe('Photos: shrinking before sending', () => {
    const bigPhoto = (name: string) => photoFile(name, { mb: MAX_PHOTO_MB });
    const sentPhotos = () => [...requests()[0][1].values()].filter((value) => value instanceof File);

    it('sends the smaller copies, not the originals', async () => {
        apis = stubPhotoApis({ copy: 'copy' });
        await renderLoaded({ ...DRAFT, rooms: ['Kitchen'] });
        await userEvent.upload(input('Kitchen'), [bigPhoto('k1.jpg'), bigPhoto('k2.jpg')]);
        await waitFor(() => expect(previews('Kitchen')).toEqual(['k1.jpg', 'k2.jpg']));
        await send();

        await waitFor(() => expect(requests()).toHaveLength(1));
        expect(sentPhotos().map(({ name, type, size }) => [name, type, size])).toEqual([
            ['k1.jpg', 'image/jpeg', 'copy'.length],
            ['k2.jpg', 'image/jpeg', 'copy'.length],
        ]);
    });

    it('counts the smaller copies towards the total, so photos that were too much together now fit', async () => {
        apis = stubPhotoApis({ copy: 'copy' });
        const rooms = ['Kitchen', 'Pantry', 'Closet', 'Bedroom', 'Garage'];
        await renderLoaded({ ...DRAFT, rooms });
        for (const room of rooms) {
            await userEvent.upload(input(room), [bigPhoto('1.jpg'), bigPhoto('2.jpg')]);
            await waitFor(() => expect(previews(room)).toHaveLength(2));
        }
        await send();

        await waitFor(() => expect(requests()).toHaveLength(1));
        expect(sentPhotos()).toHaveLength(10);
    });

    it('still knows a photo it has already shrunk', async () => {
        apis = stubPhotoApis({ copy: 'copy' });
        await renderLoaded();
        for (let i = 0; i < 2; i++) {
            await userEvent.upload(input('Kitchen'), bigPhoto('k1.jpg'));
            await waitFor(() => expect(previews('Kitchen')).toEqual(['k1.jpg']));
        }
        expect(roomStatus('Kitchen')).toHaveTextContent(COPY.count(1));
    });

    it('sends the original when the customer is quicker than the shrinking', async () => {
        vi.stubGlobal('createImageBitmap', () => new Promise(() => {}));
        await renderLoaded({ ...DRAFT, rooms: ['Kitchen'] });
        const original = photoFile('k1.png', { type: 'image/png' });
        await userEvent.upload(input('Kitchen'), original);
        await waitFor(() => expect(roomStatus('Kitchen')).toHaveTextContent(COPY.count(1)));
        await send();

        await waitFor(() => expect(requests()).toHaveLength(1));
        expect(sentPhotos().map(({ name, type }) => [name, type])).toEqual([['k1.png', 'image/png']]);
    });
});

describe('Photos: booking steps', () => {
    const steps = () => within(screen.getByRole('region', { name: BOOKING_STEPS.title })).getAllByRole('listitem');

    it('shows the time and rooms as done, and this page as the current step', async () => {
        await renderLoaded();

        expect(steps()).toHaveLength(3);
        expect(steps()[0]).toHaveTextContent('(done)');
        expect(steps()[1]).toHaveTextContent('(done)');
        expect(steps()[2]).toHaveAttribute('aria-current', 'step');
        expect(screen.getByText(COPY.progress)).toBeInTheDocument();
    });

    it('does not call the rooms done when there are none', async () => {
        await renderLoaded(null);
        expect(steps()[1]).not.toHaveTextContent('(done)');
    });

    it('links back to the rooms with the same time', async () => {
        await renderLoaded();
        expect(screen.getByRole('link', { name: BOOKING_STEPS.rooms.change })).toHaveAttribute('href', `${BOOK_VISIT_ROUTE}?slot=5`);
    });
});

describe('Photos: page', () => {
    // It used to open at the bottom, where the rooms page was left.
    it('opens at the top, once', async () => {
        await renderLoaded();
        await addPhotos('Kitchen', 'k1.jpg');
        expect(apis.scrollTo.mock.calls).toEqual([[{ top: 0, behavior: 'instant' }]]);
    });

    // scrollTo returns a promise in newer Chrome. Handed back to React as a clean-up, it crashed the page.
    it('leaves without crashing when scrollTo returns a promise', async () => {
        const { unmount } = await renderLoaded();
        expect(() => unmount()).not.toThrow();
    });

    it('is a main landmark named by the only h1', async () => {
        await renderLoaded();
        const name = `${COPY.title} ${COPY.accent}`;

        expect(screen.getByRole('main', { name })).toBeInTheDocument();
        expect(screen.getAllByRole('heading', { level: 1 })).toEqual([screen.getByRole('heading', { level: 1, name })]);
    });

    it('sets the page title and description, and stays out of search results', async () => {
        await renderLoaded();

        await waitFor(() => expect(document.title).toBe(PHOTOS_META.title));
        expect(document.head.querySelector('meta[name="description"]')).toHaveAttribute('content', PHOTOS_META.description);
        expect(document.head.querySelector('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
    });
});

describe('Photos: a workplace', () => {
    const WORKPLACE = {
        rooms: ['Private offices', 'Reception'],
        otherRoom: '',
        customerNote: 'Ask for Sam',
        businessName: 'Maple Dental',
        visitAddress: '40 Oak Ave, New York, NY 10001',
        counts: { 'Private offices': 6, Reception: 1 },
    };

    it('asks to keep people and private papers out of the photos', async () => {
        await renderLoaded(WORKPLACE);
        expect(screen.getByText(COPY.workplacePrivacy)).toBeInTheDocument();
    });

    it('does not say so for a home', async () => {
        await renderLoaded();
        expect(screen.queryByText(COPY.workplacePrivacy)).not.toBeInTheDocument();
    });

    it('asks for a typical one of several, and describes a single space as usual', async () => {
        await renderLoaded(WORKPLACE);
        expect(within(roomItem('Private offices')).getByText(COPY.typical(6))).toBeInTheDocument();
        expect(within(roomItem('Reception')).getByText('Front desk, waiting area')).toBeInTheDocument();
    });

    it('sends how many in the room name, and the workplace in fields of its own', async () => {
        await renderLoaded(WORKPLACE);
        await addPhotos('Private offices', 'p1.jpg');
        await addPhotos('Reception', 'r1.jpg');
        await send();

        await waitFor(() => expect(requests()).toHaveLength(1));
        const [[, form]] = requests();
        expect(form.get('rooms[0].name')).toBe('Private offices × 6');
        expect((form.get('rooms[0].images') as File).name).toBe('p1.jpg');
        expect(form.get('rooms[1].name')).toBe('Reception');
        expect(form.get('place')).toBe('WORKPLACE');
        expect(form.get('businessName')).toBe('Maple Dental');
        expect(form.get('visitAddress')).toBe('40 Oak Ave, New York, NY 10001');
        expect(form.get('customerNote')).toBe('Ask for Sam');
    });
});
