import DOMPurify from "dompurify"
import { marked } from "marked"

export function formatted(source: string, markdown = false) {
  const html = markdown ? marked.parse(source, { async: false, gfm: true }) : source
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS:
      "p div span section article header footer main h1 h2 h3 h4 h5 h6 hr br strong em b i u s del sub sup pre code blockquote table thead th tr tbody tfoot td ol ul li dl dt dd mark small details summary a".split(
        " ",
      ),
    ALLOWED_ATTR: ["align", "colspan", "rowspan", "start", "title", "href"],
    ALLOW_DATA_ATTR: false,
    ALLOW_ARIA_ATTR: false,
    // Only href is a URL. Structural attributes must survive the HTTPS/HTTP filter.
    ADD_URI_SAFE_ATTR: ["align", "colspan", "rowspan", "start"],
    ALLOWED_URI_REGEXP: /^https?:\/\//i,
  })
}
