import { z } from 'zod';
import {
  MAX_SPACE_COUNT,
  OTHER_ROOM,
  ROOM_ERRORS,
  WORKPLACE_ERRORS,
  WORKPLACE_NOTE_LABELS,
  WORKPLACE_NOTES_MAX_LENGTH,
  type Place,
} from '../constants/dashboard-room-selection-constants';

// What the rooms page hands to the photos page, kept in the browser's history entry so it survives a refresh.
const bookingDraftSchema = z.object({
  rooms: z.array(z.string()),
  otherRoom: z.string(),
  customerNote: z.string(),
  businessName: z.string().optional(),
  visitAddress: z.string().optional(),
  counts: z.record(z.string(), z.number().int().min(1).max(MAX_SPACE_COUNT)).optional(),
});
export type BookingDraft = z.infer<typeof bookingDraftSchema>;

export const EMPTY_DRAFT: BookingDraft = { rooms: [], otherRoom: '', customerNote: '' };

/** Reads a draft from location.state, which can hold anything. */
export function readDraft(state: unknown): BookingDraft {
  const { success, data } = bookingDraftSchema.safeParse(state);
  return success ? data : EMPTY_DRAFT;
}

export const placeOf = ({ businessName }: BookingDraft): Place => (businessName === undefined ? 'HOME' : 'WORKPLACE');

export const countField = (space: string) => `count:${space}`;

export const draftFromForm = (form: HTMLFormElement) => {
  const data = new FormData(form);
  const rooms = data.getAll('rooms').map(String);
  const home = { rooms, otherRoom: data.get('otherRoom'), customerNote: data.get('customerNote') };
  if (!data.has('businessName')) return readDraft(home);
  return readDraft({
    ...home,
    businessName: data.get('businessName'),
    visitAddress: data.get('visitAddress'),
    counts: Object.fromEntries(rooms.map((room) => [room, Number(data.get(countField(room)) ?? 1)])),
  });
};

const STREET_TO_ZIP = /\d.*\p{L}.*[\s,]\d{5}(-\d{4})?$/u;

const roomSelectionSchema = bookingDraftSchema
  .extend({
    rooms: z.array(z.string()).min(1, ROOM_ERRORS.none),
    businessName: z.string().trim().min(1, WORKPLACE_ERRORS.businessName).optional(),
    visitAddress: z.string().trim().regex(STREET_TO_ZIP, WORKPLACE_ERRORS.visitAddress).optional(),
  })
  .refine(({ rooms, otherRoom }) => !rooms.includes(OTHER_ROOM) || otherRoom.trim().length > 0, { path: ['otherRoom'], error: ROOM_ERRORS.other })
  .refine((draft) => placeOf(draft) === 'HOME' || draft.customerNote.length <= WORKPLACE_NOTES_MAX_LENGTH, { path: ['customerNote'], error: WORKPLACE_ERRORS.customerNote });
export type RoomSelectionErrors = { rooms?: string[]; otherRoom?: string[]; businessName?: string[]; visitAddress?: string[]; customerNote?: string[] };

/** What still has to be filled in before moving on to photos. Empty when nothing is missing. */
export function roomSelectionErrors(draft: BookingDraft): RoomSelectionErrors {
  const { error } = roomSelectionSchema.safeParse(draft);
  return error ? z.flattenError(error).fieldErrors : {};
}

/** Room names to show and send: "Somewhere else" becomes whatever was typed for it. No repeats. */
export const roomNames = ({ rooms, otherRoom }: BookingDraft) => [
  ...new Set(rooms.map((room) => (room === OTHER_ROOM && otherRoom.trim()) || room)),
];

export const spaceCount = ({ counts }: BookingDraft, name: string) => counts?.[name] ?? 1;

export function requestRoomName(draft: BookingDraft, name: string) {
  const count = spaceCount(draft, name);
  return count > 1 ? `${name} × ${count}` : name;
}

export function requestNote({ businessName, visitAddress, customerNote }: BookingDraft) {
  if (businessName === undefined) return customerNote;
  const details = `${WORKPLACE_NOTE_LABELS.businessName}: ${businessName.trim()}\n${WORKPLACE_NOTE_LABELS.visitAddress}: ${visitAddress?.trim() ?? ''}`;
  return customerNote.trim() ? `${details}\n\n${customerNote}` : details;
}
