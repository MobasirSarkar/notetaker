## Question

Which Rich Block Editor library should we use to build the Notion-style note-taking experience?

**Context:**
The user wants a rich block editor. We are using React. 
Options usually include:
1. **BlockNote** (built on Tiptap, very close to Notion out of the box, easy to setup).
2. **Tiptap** (headless, requires building the UI from scratch, highly customizable).
3. **Lexical** (Meta's framework, very powerful but steep learning curve).

For a minimalist, fast PWA, which fits best?

## Resolution

**Decision:** BlockNote. It provides the Notion-style block editor experience out of the box while keeping implementation lean.