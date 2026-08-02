import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Plus, ChevronLeft, Trash } from 'lucide-react';
import { toast } from 'sonner';
import { useNotes } from '@/lib/hooks';
import type { Note } from '@/lib/db';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ConfirmDialog';

import { BlockNoteView } from "@blocknote/mantine";
import { useCreateBlockNote } from "@blocknote/react";
import "@blocknote/core/fonts/inter.css";
import "@blocknote/mantine/style.css";

export default function Notes() {
  const { notes, addNote, updateNote, deleteNote } = useNotes();
  const location = useLocation();
  const [activeNoteId, setActiveNoteId] = useState<string | null>(location.state?.openNoteId || null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  // Clear the location state so it doesn't reopen on refresh
  useEffect(() => {
    if (location.state?.openNoteId) {
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  const activeNote = notes?.find(n => n.id === activeNoteId) || null;

  const handleCreate = async () => {
    const newId = await addNote({ content: '', tags: [] });
    setActiveNoteId(newId);
    toast.success('Note created');
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setDeleteId(id);
  };

  const confirmDelete = () => {
    if (!deleteId) return;
    deleteNote(deleteId);
    if (activeNoteId === deleteId) setActiveNoteId(null);
    toast.info('Note deleted');
    setDeleteId(null);
  };

  if (activeNote) {
    return (
      <NoteEditor 
        note={activeNote} 
        onBack={() => setActiveNoteId(null)} 
        updateNote={updateNote}
      />
    );
  }

  return (
    <div className="flex flex-col h-full min-h-0 bg-muted/20 relative">
      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={(open) => !open && setDeleteId(null)}
        title="Delete this note?"
        description="This action cannot be undone. This will permanently delete your note from local storage."
        onConfirm={confirmDelete}
        confirmText="Delete"
        destructive
      />

      <div className="p-4 bg-background border-b border-border sticky top-0 z-10 flex items-center justify-between shadow-sm">
        <h1 className="text-2xl font-bold tracking-tight">Notes</h1>
        <Button size="icon" variant="ghost" onClick={handleCreate}>
          <Plus className="w-5 h-5" />
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 pb-24">
        {notes?.length === 0 ? (
          <div className="text-center mt-12 text-muted-foreground">
            <p>No notes yet.</p>
            <Button variant="link" onClick={handleCreate}>Create one</Button>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {notes?.map((note) => {
              // Extract a plain text preview from the blocknote JSON if possible
              let preview = "Empty Note";
              if (note.content) {
                try {
                  const parsed = JSON.parse(note.content);
                  if (Array.isArray(parsed) && parsed.length > 0) {
                     // Get first block with text
                     const block = parsed.find(b => b.content && b.content.length > 0);
                     if (block) {
                       preview = block.content.map((c: Record<string, unknown>) => c.text || '').join('') || "Note";
                     }
                  }
                } catch (e) {
                   preview = note.content; // fallback
                }
              }

              return (
                <div
                  key={note.id}
                  onClick={() => setActiveNoteId(note.id)}
                  className="flex items-center justify-between p-4 bg-card rounded-xl border shadow-sm cursor-pointer active:scale-95 transition-transform"
                >
                  <div className="flex flex-col flex-1 truncate pr-4">
                    <p className="font-medium truncate">{preview}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {new Date(note.updatedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <button 
                    onClick={(e) => handleDelete(note.id, e)} 
                    className="p-2 text-muted-foreground hover:text-destructive transition-colors"
                  >
                    <Trash className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function NoteEditor({ note, onBack, updateNote }: { note: Note, onBack: () => void, updateNote: (id: string, data: Partial<Note>) => Promise<void> }) {
  
  // Initialize blocknote
  const editor = useCreateBlockNote({
    initialContent: note.content ? JSON.parse(note.content) : undefined,
  });

  const handleChange = () => {
    if (editor) {
      const json = JSON.stringify(editor.document);
      updateNote(note.id, { content: json });
    }
  };

  return (
    <div className="flex flex-col h-full bg-background absolute inset-0 z-20">
      <div className="p-2 border-b border-border flex items-center bg-background sticky top-0 z-30">
        <Button variant="ghost" size="sm" onClick={onBack} className="flex items-center gap-1">
          <ChevronLeft className="w-4 h-4" /> Back
        </Button>
        <span className="text-xs text-muted-foreground ml-auto pr-2">Auto-saved</span>
      </div>
      
      <div className="flex-1 overflow-y-auto p-2 pb-24">
        <BlockNoteView editor={editor} onChange={handleChange} theme="light" />
      </div>
    </div>
  );
}