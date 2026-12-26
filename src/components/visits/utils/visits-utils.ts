import type { Booking, BookingRoom } from '@/components/dashboard/hooks/use-book-visit';

const roomList = new Intl.ListFormat('en-US');

export const roomNames = (rooms: BookingRoom[]) => roomList.format(rooms.map(({ name }) => name));

export const photoCount = (count: number) => `${count} ${count === 1 ? 'photo' : 'photos'}`;

export const isUpcoming = ({ date, status }: Booking, today: string) => date >= today && (status === 'REQUESTED' || status === 'CONFIRMED');

export const splitVisits = (bookings: Booking[], today: string) => ({
  upcoming: bookings.filter((booking) => isUpcoming(booking, today)).reverse(),
  past: bookings.filter((booking) => !isUpcoming(booking, today)),
});
