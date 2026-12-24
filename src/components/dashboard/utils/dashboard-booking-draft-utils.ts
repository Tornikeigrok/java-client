import { z } from 'zod';
import { OTHER_ROOM } from '../constants/dashboard-room-selection-constants';

// What the rooms page hands to the photos page, kept in the browser's history entry so it survives a refresh.
const bookingDraftSchema = z.object({
  rooms: z.array(z.string()),
  otherRoom: z.string(),
  customerNote: z.string(),
});
export type BookingDraft = z.infer<typeof bookingDraftSchema>;

const EMPTY_DRAFT: BookingDraft = { rooms: [], otherRoom: '', customerNote: '' };

/** Reads a draft from location.state, which can hold anything. */
export function readDraft(state: unknown): BookingDraft {
  const { success, data } = bookingDraftSchema.safeParse(state);
  return success ? data : EMPTY_DRAFT;
}

export const draftFromForm = (form: HTMLFormElement) => {
  const data = new FormData(form);
  return readDraft({ rooms: data.getAll('rooms'), otherRoom: data.get('otherRoom'), customerNote: data.get('customerNote') });
};

/** Room names to show and send: "Somewhere else" becomes whatever was typed for it. No repeats. */
export const roomNames = ({ rooms, otherRoom }: BookingDraft) => [
  ...new Set(rooms.map((room) => (room === OTHER_ROOM && otherRoom.trim()) || room)),
];
