import {
    BUSINESS_NAME_MAX_LENGTH,
    MAX_SPACE_COUNT,
    NOTES_MAX_LENGTH,
    OTHER_ROOM,
    ROOM_ERRORS,
    VISIT_ADDRESS_MAX_LENGTH,
    WORKPLACE_ERRORS,
    WORKPLACE_NOTES_MAX_LENGTH,
} from '@/components/dashboard/constants/dashboard-room-selection-constants';
import {
    countField,
    draftFromForm,
    placeOf,
    readDraft,
    requestNote,
    requestRoomName,
    roomNames,
    roomSelectionErrors,
    spaceCount,
} from '@/components/dashboard/utils/dashboard-booking-draft-utils';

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
    ])('accepts the address "%s"', (visitAddress) => {
        expect(roomSelectionErrors({ ...workplace, visitAddress })).toEqual({});
    });

    it.each([
        ['no ZIP code', '40 Oak Ave, New York, NY'],
        ['no street number', 'Oak Ave, New York, NY 10001'],
        ['only a ZIP code', '10001'],
        ['a ZIP code that is too long', '40 Oak Ave, New York, NY 100011'],
    ])('refuses an address with %s', (_, visitAddress) => {
        expect(roomSelectionErrors({ ...workplace, visitAddress })).toEqual({ visitAddress: [WORKPLACE_ERRORS.visitAddress] });
    });

    it('holds only a workplace to the shorter note', () => {
        const customerNote = 'x'.repeat(WORKPLACE_NOTES_MAX_LENGTH + 1);
        expect(roomSelectionErrors({ ...draft, customerNote })).toEqual({});
        expect(roomSelectionErrors({ ...workplace, customerNote })).toEqual({ customerNote: [WORKPLACE_ERRORS.customerNote] });
    });
});

// The API has no fields of its own for these yet, so they travel in the room name and the note.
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

    it('leaves a home note exactly as written', () => {
        expect(requestNote(draft)).toBe('Ring twice');
        expect(requestNote(EMPTY)).toBe('');
    });

    it('puts the business and the address above a workplace note', () => {
        expect(requestNote(workplace)).toBe('Workplace: Maple Dental\nVisit address: 40 Oak Ave, New York, NY 10001\n\nAsk for Sam');
    });

    it('trims the details, and adds no blank lines without a note', () => {
        expect(requestNote({ ...workplace, businessName: ' Maple Dental ', visitAddress: ' 40 Oak Ave 10001 ', customerNote: ' ' }))
            .toBe('Workplace: Maple Dental\nVisit address: 40 Oak Ave 10001');
    });

    it('always fits the note limit of the API, with every field full', () => {
        const longest = requestNote({
            ...workplace,
            businessName: 'b'.repeat(BUSINESS_NAME_MAX_LENGTH),
            visitAddress: 'a'.repeat(VISIT_ADDRESS_MAX_LENGTH),
            customerNote: 'n'.repeat(WORKPLACE_NOTES_MAX_LENGTH),
        });
        expect(longest.length).toBeLessThanOrEqual(NOTES_MAX_LENGTH);
    });
});
