import {
    MAX_SPACE_COUNT,
    OTHER_ROOM,
    ROOM_ERRORS,
    VISIT_ADDRESS_MAX_LENGTH,
    WORKPLACE_ERRORS,
} from '@/components/dashboard/constants/dashboard-room-selection-constants';
import {
    countField,
    draftFromForm,
    placeOf,
    readDraft,
    requestRoomName,
    roomNames,
    roomSelectionErrors,
    spaceCount,
} from '@/components/dashboard/utils/dashboard-booking-draft-utils';
import { PO_BOX_ERROR } from '@/lib/utils/input-validation';

const EMPTY = { rooms: [], otherRoom: '', customerNote: '' };
const draft = { rooms: ['Kitchen'], otherRoom: '', customerNote: 'Ring twice' };

describe('readDraft', () => {
    it('reads back a saved draft', () => {
        expect(readDraft(draft)).toEqual(draft);
    });

    // location.state is null on a direct visit, and can be anything another page put there.
    it.each([
        ['null', null],
        ['undefined', undefined],
        ['text', 'Kitchen'],
        ['another page’s state', { from: '/signin' }],
        ['rooms that are not a list', { ...draft, rooms: 'Kitchen' }],
        ['rooms that are not text', { ...draft, rooms: [1] }],
        ['a missing note', { rooms: ['Kitchen'], otherRoom: '' }],
    ])('gives an empty draft for %s', (_, state) => {
        expect(readDraft(state)).toEqual(EMPTY);
    });
});

describe('draftFromForm', () => {
    it('reads the ticked rooms, the other space and the note', () => {
        const form = document.createElement('form');
        form.innerHTML = `
            <input type="checkbox" name="rooms" value="Kitchen" checked>
            <input type="checkbox" name="rooms" value="Pantry">
            <input type="checkbox" name="rooms" value="${OTHER_ROOM}" checked>
            <input name="otherRoom" value="Attic">
            <textarea name="customerNote">Ring twice</textarea>`;

        expect(draftFromForm(form)).toEqual({ rooms: ['Kitchen', OTHER_ROOM], otherRoom: 'Attic', customerNote: 'Ring twice' });
    });
});

describe('roomNames', () => {
    it.each([
        ['keeps the rooms in order', ['Pantry', 'Kitchen'], '', ['Pantry', 'Kitchen']],
        ['uses the typed name for the other space', ['Kitchen', OTHER_ROOM], '  Attic ', ['Kitchen', 'Attic']],
        ['keeps the generic name when nothing was typed', [OTHER_ROOM], '   ', [OTHER_ROOM]],
        ['ignores a typed name when the other space is not picked', ['Kitchen'], 'Attic', ['Kitchen']],
        // Photos are stored by room name, so a repeat would share them.
        ['drops a typed name that repeats a room', ['Kitchen', OTHER_ROOM], 'Kitchen', ['Kitchen']],
        ['is empty with no rooms', [], 'Attic', []],
    ])('%s', (_, rooms, otherRoom, expected) => {
        expect(roomNames({ rooms, otherRoom, customerNote: '' })).toEqual(expected);
    });
});

const workplace = {
    rooms: ['Private offices', 'Reception'],
    otherRoom: '',
    customerNote: 'Ask for Sam',
    businessName: 'Maple Dental',
    visitAddress: '40 Oak Ave, New York, NY 10001',
    counts: { 'Private offices': 6, Reception: 1 },
};

describe('workplace drafts', () => {
    it('reads back a saved workplace draft', () => {
        expect(readDraft(workplace)).toEqual(workplace);
    });

    it.each([
        ['zero', 0],
        ['too many', MAX_SPACE_COUNT + 1],
        ['a fraction', 1.5],
        ['text', '6'],
    ])('gives an empty draft for a count that is %s', (_, count) => {
        expect(readDraft({ ...workplace, counts: { Reception: count } })).toEqual(EMPTY);
    });

    it('tells a workplace from a home by its business name, even before one is typed', () => {
        expect(placeOf(draft)).toBe('HOME');
        expect(placeOf(workplace)).toBe('WORKPLACE');
        expect(placeOf({ ...workplace, businessName: '' })).toBe('WORKPLACE');
    });

    it('reads the details from the form, and counts only the ticked spaces', () => {
        const form = document.createElement('form');
        form.innerHTML = `
            <input type="checkbox" name="rooms" value="Private offices" checked>
            <input type="hidden" name="${countField('Private offices')}" value="6">
            <input type="checkbox" name="rooms" value="Supply rooms">
            <input type="hidden" name="${countField('Supply rooms')}" value="3">
            <input type="checkbox" name="rooms" value="${OTHER_ROOM}" checked>
            <input name="otherRoom" value="Mail room">
            <input name="businessName" value="Maple Dental">
            <input name="visitAddress" value="40 Oak Ave, New York, NY 10001">
            <textarea name="customerNote">Ask for Sam</textarea>`;

        expect(draftFromForm(form)).toEqual({
            ...workplace,
            rooms: ['Private offices', OTHER_ROOM],
            otherRoom: 'Mail room',
            counts: { 'Private offices': 6, [OTHER_ROOM]: 1 },
        });
    });
});

describe('roomSelectionErrors', () => {
    it.each([
        ['home', draft],
        ['workplace', workplace],
    ])('finds nothing missing in a complete %s draft', (_, complete) => {
        expect(roomSelectionErrors(complete)).toEqual({});
    });

    it('asks a home for rooms only', () => {
        expect(roomSelectionErrors(EMPTY)).toEqual({ rooms: [ROOM_ERRORS.none] });
    });

    it('asks a workplace for everything it lacks at once', () => {
        expect(roomSelectionErrors({ ...workplace, rooms: [], businessName: '  ', visitAddress: '' })).toEqual({
            rooms: [ROOM_ERRORS.none],
            businessName: [WORKPLACE_ERRORS.businessName],
            visitAddress: [WORKPLACE_ERRORS.visitAddress],
        });
    });

    it('asks which space when the other space has no name', () => {
        expect(roomSelectionErrors({ ...workplace, rooms: [OTHER_ROOM], otherRoom: ' ' })).toEqual({ otherRoom: [ROOM_ERRORS.other] });
    });

    it.each([
        '40 Oak Ave, New York, NY 10001',
        '40 Oak Ave, Suite 4, New York, NY 10001-1234',
        '40 Oak Ave, New York, NY,10001',
        '  40 Oak Ave, New York, NY 10001  ',
        '40 Oak Ave,\u00A0New York, NY\u00A010001',
        '40 O’Farrell St, New York, NY 10001',
        '12 PO Boxwood Ln, New York, NY 10001',
        '40 Oak Ave, PO Box 12, New York, NY 10001',
    ])('accepts the address "%s"', (visitAddress) => {
        expect(roomSelectionErrors({ ...workplace, visitAddress })).toEqual({});
    });

    it.each([
        ['no ZIP code', '40 Oak Ave, New York, NY'],
        ['no street number', 'Oak Ave, New York, NY 10001'],
        ['only a ZIP code', '10001'],
        ['a ZIP code that is too long', '40 Oak Ave, New York, NY 100011'],
        ['a ZIP code that does not exist', '40 Oak Ave, New York, NY 00000'],
        ['a ZIP+4 code that does not exist', '40 Oak Ave, New York, NY 00000-1234'],
    ])('refuses an address with %s', (_, visitAddress) => {
        expect(roomSelectionErrors({ ...workplace, visitAddress })).toEqual({ visitAddress: [WORKPLACE_ERRORS.visitAddress] });
    });

    it.each(['PO Box 12, New York, NY 10001', 'p.o. box 12, New York, NY 10001', '  Post  Office Box 12, New York, NY 10001', 'Maple Dental, PO Box 12, New York, NY 10001'])(
        'refuses the PO box "%s", and says why',
        (visitAddress) => expect(roomSelectionErrors({ ...workplace, visitAddress })).toEqual({ visitAddress: [PO_BOX_ERROR] }),
    );

    it('holds the address to the limit of the API', () => {
        const end = ' St, New York, NY 10001';
        const addressOf = (length: number) => `1 ${'a'.repeat(length - end.length - 2)}${end}`;

        expect(roomSelectionErrors({ ...workplace, visitAddress: addressOf(VISIT_ADDRESS_MAX_LENGTH) })).toEqual({});
        expect(roomSelectionErrors({ ...workplace, visitAddress: addressOf(VISIT_ADDRESS_MAX_LENGTH + 1) }))
            .toEqual({ visitAddress: [WORKPLACE_ERRORS.visitAddressLength] });
    });
});

describe('what a request says', () => {
    it('adds how many to a room name only when there is more than one', () => {
        expect(requestRoomName(workplace, 'Private offices')).toBe('Private offices × 6');
        expect(requestRoomName(workplace, 'Reception')).toBe('Reception');
        expect(requestRoomName(draft, 'Kitchen')).toBe('Kitchen');
    });

    it('counts a space as one when nothing was said', () => {
        expect(spaceCount(draft, 'Kitchen')).toBe(1);
        expect(spaceCount(workplace, 'Mail room')).toBe(1);
    });
});
