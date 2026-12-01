/**
 * Where the backend API lives. Default `/api/v1` goes through the Vite dev proxy
 * (vite.config.ts), so the browser sees one origin and CORS is not involved.
 * Set VITE_API_BASE_URL=http://localhost:3000/api/v1 to call the backend directly
 * and exercise its CORS setup (the backend's src/main.ts).
 */
export const API_BASE_URL: string =
  import.meta.env.VITE_API_BASE_URL ?? '/api/v1';
