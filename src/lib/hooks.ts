import { useLiveQuery } from 'dexie-react-hooks';
import { db, type Note, type Template } from '@/lib/db';

const generateId = () => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  // Fallback for non-secure contexts (like mobile local IP testing)
  return Date.now().toString(36) + Math.random().toString(36).substring(2);
};

export function useNotes() {
  const notes = useLiveQuery(() => db.notes.orderBy('updatedAt').reverse().toArray());

  const addNote = async (note: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) => {
    const id = generateId();
    const now = Date.now();
    await db.notes.add({ ...note, id, createdAt: now, updatedAt: now });
    return id;
  };

  const updateNote = async (id: string, changes: Partial<Omit<Note, 'id' | 'createdAt'>>) => {
    await db.notes.update(id, { ...changes, updatedAt: Date.now() });
  };

  const deleteNote = async (id: string) => {
    await db.notes.delete(id);
  };

  return { notes, addNote, updateNote, deleteNote };
}

export function useTemplates() {
  const templates = useLiveQuery(() => db.templates.orderBy('updatedAt').reverse().toArray());

  const addTemplate = async (template: Omit<Template, 'id' | 'createdAt' | 'updatedAt'>) => {
    const id = generateId();
    const now = Date.now();
    await db.templates.add({ ...template, id, createdAt: now, updatedAt: now });
    return id;
  };

  const updateTemplate = async (id: string, changes: Partial<Omit<Template, 'id' | 'createdAt'>>) => {
    await db.templates.update(id, { ...changes, updatedAt: Date.now() });
  };

  const deleteTemplate = async (id: string) => {
    await db.templates.delete(id);
  };

  return { templates, addTemplate, updateTemplate, deleteTemplate };
}