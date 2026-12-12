import DOMPurify from "isomorphic-dompurify"

const HTML_POLICY = {
  ALLOWED_TAGS: [
    "a",
    "b",
    "blockquote",
    "br",
    "code",
    "div",
    "em",
    "h1",
    "h2",
    "h3",
    "hr",
    "i",
    "li",
    "ol",
    "p",
    "pre",
    "span",
    "strong",
    "u",
    "ul",
  ],
  ALLOWED_ATTR: ["href", "title"],
  ALLOWED_URI_REGEXP: /^(?:(?:https?:|mailto:|tel:)|\/|#|\?)/i,
  FORBID_ATTR: ["style", "srcdoc"],
  FORBID_TAGS: ["iframe", "math", "script", "style", "svg"],
  ALLOW_DATA_ATTR: false,
}

export function sanitizeHtml(value: string | null | undefined): string {
  if (!value) return ""
  return DOMPurify.sanitize(value, HTML_POLICY)
}
