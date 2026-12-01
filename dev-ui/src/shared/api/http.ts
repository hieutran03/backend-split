import { API_BASE_URL } from '../config';
import { HttpClient } from './http-client';

/** The one HTTP client of the app. `app/wiring.ts` gives it the session's tokens. */
export const http = new HttpClient(API_BASE_URL);
