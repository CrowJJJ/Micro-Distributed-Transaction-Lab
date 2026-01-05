import { defineStore } from 'pinia';

export interface Booking {
  id: string;
  memberId: string;
  serviceType: string;
  date: string;
  status: string;
}

interface State {
  bookings: Booking[];
  loading: boolean;
}

export const useBookingStore = defineStore('booking', {
  state: (): State => ({
    bookings: [],
    loading: false
  }),
  actions: {
    setBookings(bookings: Booking[]) {
      this.bookings = bookings;
    },
    setLoading(value: boolean) {
      this.loading = value;
    }
  }
});
