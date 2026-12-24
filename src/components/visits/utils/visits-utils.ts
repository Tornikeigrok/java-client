import type { Booking, BookingRoom } from '@/components/dashboard/hooks/use-book-visit';

const roomList = new Intl.ListFormat('en-US');

export const roomNames = (rooms: BookingRoom[]) => roomList.format(rooms.map(({ name }) => name));

export const photoCount = (count: number) => `${count} ${count === 1 ? 'photo' : 'photos'}`;

export function splitVisits(bookings: Booking[], today: string) {
  const isUpcoming = ({ date, status }: Booking) => date >= today && (status === 'REQUESTED' || status === 'CONFIRMED');
  return {
    upcoming: bookings.filter(isUpcoming).reverse(),
    past: bookings.filter((booking) => !isUpcoming(booking)),
  };
}
