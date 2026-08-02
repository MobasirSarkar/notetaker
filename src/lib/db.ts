import Dexie, { type EntityTable } from 'dexie';

export interface Note {
  id: string;
  content: string; // Will store BlockNote JSON or HTML
  tags: string[];
  createdAt: number;
  updatedAt: number;
}

export interface Template {
  id: string;
  content: string; // Plain text or lightweight markdown
  tags: string[];
  createdAt: number;
  updatedAt: number;
}

const db = new Dexie('NotetakerDB') as Dexie & {
  notes: EntityTable<Note, 'id'>;
  templates: EntityTable<Template, 'id'>;
};

// Schema definition
db.version(1).stores({
  notes: 'id, *tags, createdAt, updatedAt',
  templates: 'id, *tags, createdAt, updatedAt',
});

export { db };