import { useState, useMemo } from 'react';
import { Search as SearchIcon, FileText, Copy, ChevronRight } from 'lucide-react';
import { useNotes, useTemplates } from '@/lib/hooks';
import { Input } from '@/components/ui/input';
import { PageHeader } from '@/components/PageHeader';
import { useNavigate } from 'react-router-dom';

export default function Search() {
  const [query, setQuery] = useState('');
  const { notes } = useNotes();
  const { templates } = useTemplates();
  const navigate = useNavigate();

  const results = useMemo(() => {
    if (!query.trim()) return { notes: [], templates: [] };

    const q = query.toLowerCase();
    
    const matchedNotes = (notes || []).filter(note => {
      // Very basic text search in the json blocks
      let text = note.content || '';
      try {
        const parsed = JSON.parse(note.content);
        if (Array.isArray(parsed)) {
          text = parsed.map(b => b.content?.map?.((c: Record<string, unknown>) => c.text).join('') || '').join(' ');
        }
      } catch (e) {
        // Keep raw text
      }
      const textMatch = text.toLowerCase().includes(q);
      const tagMatch = note.tags.some((t: string) => t.toLowerCase().includes(q));
      return textMatch || tagMatch;
    });

    const matchedTemplates = (templates || []).filter(t => {
      const textMatch = (t.content || '').toLowerCase().includes(q);
      const tagMatch = t.tags.some(tag => tag.toLowerCase().includes(q));
      return textMatch || tagMatch;
    });

    return { notes: matchedNotes, templates: matchedTemplates };
  }, [query, notes, templates]);

  return (
    <div className="flex flex-col h-full bg-muted/20">
      <PageHeader title="Search">
        <div className="relative mt-2">
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Search notes and templates..." 
              className="pl-9 bg-muted/50 border-none"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              autoFocus
            />
          </div>
      </PageHeader>

      <div className="flex-1 overflow-y-auto p-4 pb-24 space-y-6">
        {!query.trim() ? (
          <div className="text-center mt-12 text-muted-foreground">
            <SearchIcon className="w-8 h-8 mx-auto mb-3 opacity-20" />
            <p>Type to start searching</p>
          </div>
        ) : (
          <>
            {results.notes.length > 0 && (
              <div className="space-y-2">
                <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider ml-1">Notes</h2>
                <div className="bg-card border rounded-xl overflow-hidden shadow-sm divide-y">
                  {results.notes.map(note => (
                    <div 
                      key={note.id}
                      onClick={() => navigate('/', { state: { openNoteId: note.id } })}
                      className="flex items-center p-3 cursor-pointer hover:bg-muted/50 active:bg-muted transition-colors"
                    >
                      <div className="p-2 bg-primary/10 text-primary rounded-md mr-3">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div className="flex-1 truncate">
                        <p className="text-sm font-medium truncate">Note {new Date(note.updatedAt).toLocaleDateString()}</p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-muted-foreground" />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {results.templates.length > 0 && (
              <div className="space-y-2">
                <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider ml-1">Templates</h2>
                <div className="bg-card border rounded-xl overflow-hidden shadow-sm divide-y">
                  {results.templates.map(template => (
                    <div 
                      key={template.id}
                      onClick={() => navigate('/templates')}
                      className="flex items-center p-3 cursor-pointer hover:bg-muted/50 active:bg-muted transition-colors"
                    >
                      <div className="p-2 bg-secondary text-secondary-foreground rounded-md mr-3">
                        <Copy className="w-4 h-4" />
                      </div>
                      <div className="flex-1 truncate">
                        <p className="text-sm font-medium truncate line-clamp-1">{template.content}</p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-muted-foreground" />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {results.notes.length === 0 && results.templates.length === 0 && (
              <div className="text-center mt-12 text-muted-foreground">
                <p>No results found for "{query}"</p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}