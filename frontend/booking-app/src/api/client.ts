import axios from 'axios';
import type { Booking } from '../stores/booking';

const FALLBACK = 'http://localhost:5002';

export const listBookings = async (baseUrl = FALLBACK) => {
  const { data } = await axios.get<Booking[]>(`${baseUrl}/api/bookings`);
  return data;
};
