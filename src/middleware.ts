// Middleware is disabled for static export (Hetzner shared hosting)
// Auth is handled client-side in each protected page
export function middleware() { }
export const config = { matcher: [] }
