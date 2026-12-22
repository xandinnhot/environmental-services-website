import sanitizeHtml from "sanitize-html";
const videoPattern =
  /^https:\/\/www\.youtube-nocookie\.com\/embed\/([\w-]{11})(?:\?.*)?$/;
export function cleanRichText(value: string) {
  return sanitizeHtml(value, {
    allowedTags: [
      "p",
      "h2",
      "h3",
      "h4",
      "ul",
      "ol",
      "li",
      "strong",
      "em",
      "s",
      "u",
      "a",
      "blockquote",
      "pre",
      "code",
      "hr",
      "br",
      "img",
      "iframe",
    ],
    allowedAttributes: {
      a: ["href", "rel"],
      img: ["src", "alt", "loading", "decoding"],
      iframe: ["src", "title", "loading", "allowfullscreen", "referrerpolicy"],
    },
    allowedSchemes: ["https", "http", "mailto"],
    allowedSchemesByTag: { img: ["https", "http"], iframe: ["https"] },
    allowProtocolRelative: false,
    allowedIframeHostnames: ["www.youtube-nocookie.com"],
    transformTags: {
      a: (_tag, attrs) => ({
        tagName: "a",
        attribs: {
          href: attrs.href || "",
          rel: "noopener noreferrer nofollow",
        },
      }),
      img: (_tag, attrs): sanitizeHtml.Tag =>
        safeMedia(attrs.src || "") && attrs.src
          ? {
              tagName: "img",
              attribs: {
                src: attrs.src,
                alt: attrs.alt || "",
                loading: "lazy",
                decoding: "async",
              },
            }
          : { tagName: "span", attribs: {} },
      iframe: (_tag, attrs): sanitizeHtml.Tag => {
        const video = videoPattern.exec(attrs.src || "");
        return video
          ? {
              tagName: "iframe",
              attribs: {
                src: "https://www.youtube-nocookie.com/embed/" + video[1],
                title: "Vídeo do YouTube",
                loading: "lazy",
                allowfullscreen: "",
                referrerpolicy: "strict-origin-when-cross-origin",
              },
            }
          : { tagName: "span", attribs: {} };
      },
    },
  });
}
export function renderRichText(value: string) {
  return cleanRichText(value).replace(
    /<iframe[^>]*src="https:\/\/www\.youtube-nocookie\.com\/embed\/([\w-]{11})"[^>]*><\/iframe>/g,
    '<button type="button" class="button button-outline" data-video="$1">Carregar vídeo do YouTube</button>',
  );
}
export function readMinutes(html: string) {
  const text = sanitizeHtml(html, {
    allowedTags: [],
    allowedAttributes: {},
  }).trim();
  return Math.max(1, Math.ceil(text.split(/\s+/).length / 200));
}
export function safeMedia(value: string) {
  if (!value) return true;
  if (/^\/(?!\/)[-\w./]+$/.test(value)) return !value.includes("..");
  try {
    const url = new URL(value);
    return (
      !url.username &&
      !url.password &&
      (url.protocol === "https:" ||
        (url.origin === process.env.NEXT_PUBLIC_SUPABASE_URL &&
          url.hostname === "127.0.0.1"))
    );
  } catch {
    return false;
  }
}
