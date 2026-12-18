/**
 * Security headers sent with every response (see next.config.ts).
 * Each one closes a common hole from the OWASP secure headers list.
 */

const MAP_TILES = "https://tile.openstreetmap.org";

/**
 * Content Security Policy: a list of where the page may load things from.
 * If an attacker manages to inject a script tag pointing at their own server,
 * the browser refuses to load it.
 */
export function buildContentSecurityPolicy({ isDev }: { isDev: boolean }): string {
  const directives: Record<string, string[]> = {
    "default-src": ["'self'"],
    // Next.js adds small inline scripts to start the page, so 'unsafe-inline' is needed
    // without per-request nonces. Hot reload in development also needs 'unsafe-eval'.
    "script-src": ["'self'", "'unsafe-inline'", ...(isDev ? ["'unsafe-eval'"] : [])],
    // Leaflet and React set inline styles to position the map and its markers.
    "style-src": ["'self'", "'unsafe-inline'"],
    // Map tiles come from OpenStreetMap. blob: and data: cover local previews and Leaflet icons.
    "img-src": ["'self'", "data:", "blob:", MAP_TILES],
    // Review videos are served from /videos, and a chosen file is previewed as a blob: URL.
    "media-src": ["'self'", "blob:"],
    // next/font serves fonts from our own domain.
    "font-src": ["'self'"],
    // The feed only calls our own /api routes. Dev adds a websocket for hot reload.
    "connect-src": ["'self'", ...(isDev ? ["ws:"] : [])],
    "object-src": ["'none'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
    "frame-ancestors": ["'none'"],
    "upgrade-insecure-requests": [],
  };

  return Object.entries(directives)
    .map(([name, values]) => [name, ...values].join(" "))
    .join("; ");
}

export const securityHeaders = [
  {
    key: "Content-Security-Policy",
    value: buildContentSecurityPolicy({ isDev: process.env.NODE_ENV === "development" }),
  },
  // Older browsers' version of frame-ancestors: never show this site inside a frame.
  { key: "X-Frame-Options", value: "DENY" },
  // Always use HTTPS for the next two years, including subdomains.
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  // Don't let the browser guess a file's type, which can turn an upload into a script.
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Send only our domain, not the full URL, when a link goes to another site.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // Switch off device features the app never uses.
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  },
];
