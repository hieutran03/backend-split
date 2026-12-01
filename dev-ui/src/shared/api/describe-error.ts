import { ApiError } from './envelope';

export interface ErrorDescription {
  /** Short and greppable: "409 conflict / feedback_exists", "Network error". */
  readonly title: string;
  readonly detail?: string;
}

/** One way to word an error, for the inline error box and for toasts. */
export function describeError(error: unknown): ErrorDescription {
  if (error instanceof ApiError) {
    return { title: error.label, detail: error.message };
  }
  if (error instanceof TypeError) {
    // fetch() itself failed: backend down, CORS, wrong VITE_API_BASE_URL.
    return { title: 'Network error', detail: error.message };
  }
  if (error instanceof Error) {
    return { title: error.name || 'Error', detail: error.message };
  }
  if (typeof error === 'string') return { title: error };
  return { title: 'Error', detail: JSON.stringify(error) };
}
