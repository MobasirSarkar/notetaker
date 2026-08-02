## Question

How should the template cards behave when tapped?

**Context:**
The user wants a grid of templates for "convenience for me to copy and paste easily".
On mobile, when you tap a card in the grid:
Option A: Instantly copies the content to the clipboard and shows a toast ("Copied!").
Option B: Opens the template so you can read/edit it, and you have to press a dedicated "Copy" button inside.

## Resolution
**Decision:** Instant Copy. Tapping a card immediately copies the content to the clipboard (with a toast notification). Editing will be handled via a secondary action (e.g., an edit icon or long press).