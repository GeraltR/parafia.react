import DOMPurify from "dompurify";

export function sanitizeHtml(html: string): string {
  // Keep `target` so editor links still open in a new tab.
  return DOMPurify.sanitize(html, { ADD_ATTR: ["target"] });
}
