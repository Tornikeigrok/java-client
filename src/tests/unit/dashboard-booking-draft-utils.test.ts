import { OTHER_ROOM } from '@/components/dashboard/constants/dashboard-room-selection-constants';
import { draftFromForm, readDraft, roomNames } from '@/components/dashboard/utils/dashboard-booking-draft-utils';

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
