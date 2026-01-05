import axios from 'axios';
import type { Member } from '../types';

export const getMembers = async (baseUrl = 'http://localhost:5001') => {
  const { data } = await axios.get<Member[]>(`${baseUrl}/api/members`);
  return data;
};
