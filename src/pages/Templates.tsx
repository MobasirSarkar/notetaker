import { useState, useRef, useEffect } from 'react';
import { Plus, Edit, Trash } from 'lucide-react';
import { toast } from 'sonner';
import { useTemplates } from '@/lib/hooks';
import type { Template } from '@/lib/db';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { ConfirmDialog } from '@/components/ConfirmDialog';

export default function Templates() {
  const { templates, addTemplate, updateTemplate, deleteTemplate } = useTemplates();
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  
  // Dialog state
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [content, setContent] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea to fit content and eliminate nested scrolling on mobile
  useEffect(() => {
    if (isDialogOpen && textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [content, isDialogOpen]);

  // Extract unique tags
  const allTags = Array.from(new Set(templates?.flatMap((t) => t.tags) || [])).sort();

  const filteredTemplates = templates?.filter((t) => {
    if (!selectedTag) return true;
    return t.tags.includes(selectedTag);
  });

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard!');
  };

  const openNewDialog = () => {
    setEditingId(null);
    setContent('');
    setTagsInput('');
    setIsDialogOpen(true);
  };

  const openEditDialog = (t: Template, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(t.id);
    setContent(t.content);
    setTagsInput(t.tags.join(', '));
    setIsDialogOpen(true);
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setDeleteId(id);
  };

  const confirmDelete = () => {
    if (!deleteId) return;
    deleteTemplate(deleteId);
    toast.info('Template deleted');
    setDeleteId(null);
  };

  const handleSave = async () => {
    if (!content.trim()) return;
    
    const tags = tagsInput
      .split(',')
      .map((tag) => tag.trim().toLowerCase())
      .filter((tag) => tag.length > 0);

    if (editingId) {
      await updateTemplate(editingId, { content, tags });
      toast.success('Template updated');
    } else {
      await addTemplate({ content, tags });
      toast.success('Template added');
    }
    setIsDialogOpen(false);
  };

  return (
    <div className="flex flex-col h-full bg-muted/20">
      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={(open) => !open && setDeleteId(null)}
        title="Delete this template?"
        description="This action cannot be undone. This will permanently delete your template."
        onConfirm={confirmDelete}
        confirmText="Delete"
        destructive
      />

      <div className="p-4 bg-background border-b border-border sticky top-0 z-10 flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Templates</h1>
        <Button size="icon" variant="ghost" onClick={openNewDialog}>
          <Plus className="w-5 h-5" />
        </Button>
      </div>

      {allTags.length > 0 && (
        <div className="bg-background border-b border-border py-2">
          <ScrollArea className="w-full whitespace-nowrap">
            <div className="flex w-max space-x-2 px-4">
              <Badge
                variant={selectedTag === null ? 'default' : 'outline'}
                className="cursor-pointer"
                onClick={() => setSelectedTag(null)}
              >
                All
              </Badge>
              {allTags.map((tag) => (
                <Badge
                  key={tag}
                  variant={selectedTag === tag ? 'default' : 'outline'}
                  className="cursor-pointer"
                  onClick={() => setSelectedTag(tag)}
                >
                  {tag}
                </Badge>
              ))}
            </div>
            <ScrollBar orientation="horizontal" className="invisible" />
          </ScrollArea>
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-4 pb-24">
        {filteredTemplates?.length === 0 ? (
          <div className="text-center mt-12 text-muted-foreground">
            <p>No templates found.</p>
            <Button variant="link" onClick={openNewDialog}>Create one</Button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {filteredTemplates?.map((template) => (
              <div
                key={template.id}
                onClick={() => handleCopy(template.content)}
                className="relative flex flex-col p-3 bg-card rounded-xl border shadow-sm cursor-pointer active:scale-95 transition-transform overflow-hidden group"
              >
                <div className="absolute top-2 right-2 flex bg-card/80 rounded backdrop-blur-sm">
                  <button onClick={(e: React.MouseEvent) => openEditDialog(template, e)} className="p-1 text-muted-foreground hover:text-foreground">
                    <Edit className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={(e: React.MouseEvent) => handleDelete(template.id, e)} className="p-1 text-destructive hover:text-destructive/80">
                    <Trash className="w-3.5 h-3.5" />
                  </button>
                </div>
                
                <p className="text-sm font-medium line-clamp-4 flex-1 whitespace-pre-wrap mt-1">
                  {template.content}
                </p>
                
                <div className="mt-3 flex flex-wrap gap-1">
                  {template.tags.slice(0, 3).map((tag) => (
                    <span key={tag} className="text-[10px] bg-muted text-muted-foreground px-1.5 py-0.5 rounded-sm">
                      {tag}
                    </span>
                  ))}
                  {template.tags.length > 3 && (
                    <span className="text-[10px] text-muted-foreground">+{template.tags.length - 3}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-md w-[90%] max-h-[85vh] overflow-y-auto rounded-xl">
          <DialogHeader>
            <DialogTitle>{editingId ? 'Edit Template' : 'New Template'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Content</Label>
              <Textarea
                ref={textareaRef}
                placeholder="Hi, thanks for reaching out..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="min-h-[120px] resize-none overflow-hidden"
              />
            </div>
            <div className="space-y-2">
              <Label>Tags (comma separated)</Label>
              <Input
                placeholder="work, recruiting, generic"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSave}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}