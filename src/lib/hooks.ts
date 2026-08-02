import { useLiveQuery } from 'dexie-react-hooks';
import { db, type Note, type Template } from '@/lib/db';

export function useNotes() {
  const notes = useLiveQuery(() => db.notes.orderBy('updatedAt').reverse().toArray());

  const addNote = async (note: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) => {
    const id = crypto.randomUUID();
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
    const id = crypto.randomUUID();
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