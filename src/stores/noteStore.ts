import { create } from 'zustand';

interface NoteState {
  activeNoteId: string | null;
  setActiveNoteId: (id: string | null) => void;
  deleteId: string | null;
  setDeleteId: (id: string | null) => void;
}

export const useNoteStore = create<NoteState>((set) => ({
  activeNoteId: null,
  setActiveNoteId: (id) => set({ activeNoteId: id }),
  deleteId: null,
  setDeleteId: (id) => set({ deleteId: id }),
}));