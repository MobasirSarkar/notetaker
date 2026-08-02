import { create } from 'zustand';

interface TemplateState {
  selectedTag: string | null;
  setSelectedTag: (tag: string | null) => void;
  isDialogOpen: boolean;
  setDialogOpen: (open: boolean) => void;
  editingId: string | null;
  content: string;
  tagsInput: string;
  deleteId: string | null;
  setDeleteId: (id: string | null) => void;
  
  // Actions
  openNewDialog: () => void;
  openEditDialog: (id: string, content: string, tags: string[]) => void;
  setForm: (content: string, tagsInput: string) => void;
  closeDialog: () => void;
}

export const useTemplateStore = create<TemplateState>((set) => ({
  selectedTag: null,
  setSelectedTag: (tag) => set({ selectedTag: tag }),
  isDialogOpen: false,
  setDialogOpen: (open) => set({ isDialogOpen: open }),
  editingId: null,
  content: '',
  tagsInput: '',
  deleteId: null,
  setDeleteId: (id) => set({ deleteId: id }),

  openNewDialog: () => set({ editingId: null, content: '', tagsInput: '', isDialogOpen: true }),
  openEditDialog: (id, content, tags) => set({ 
    editingId: id, 
    content, 
    tagsInput: tags.join(', '), 
    isDialogOpen: true 
  }),
  setForm: (content, tagsInput) => set({ content, tagsInput }),
  closeDialog: () => set({ isDialogOpen: false }),
}));