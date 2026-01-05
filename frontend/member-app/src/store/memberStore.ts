import { create } from 'zustand';
import type { Member } from '../types';

interface MemberState {
  members: Member[];
  loading: boolean;
  error?: string;
  setMembers: (members: Member[]) => void;
  setLoading: (value: boolean) => void;
  setError: (message?: string) => void;
}

export const useMemberStore = create<MemberState>((set) => ({
  members: [],
  loading: false,
  error: undefined,
  setMembers: (members) => set({ members }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error })
}));
