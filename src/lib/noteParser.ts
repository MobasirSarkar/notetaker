/**
 * Deep module encapsulating the internal structure of our Rich Text editor.
 * Exposes a clean seam for the rest of the app to extract readable text.
 */
export function extractPlainText(content: string | undefined | null): string {
  if (!content) return "";
  try {
    const parsed = JSON.parse(content);
    if (Array.isArray(parsed)) {
      // BlockNote JSON structure: array of blocks. Each block has a 'content' array.
      return parsed
        .map((block) => {
          if (Array.isArray(block.content)) {
            return block.content
              .map((c: Record<string, unknown>) => typeof c.text === 'string' ? c.text : '')
              .join('');
          }
          return '';
        })
        .join(' ')
        .trim();
    }
    return content; // Fallback if it's somehow valid JSON but not the expected array
  } catch (e) {
    return content; // Fallback to raw text if not JSON
  }
}