import '@tanstack/react-query';

/**
 * What a mutation may tell the global handlers in `app/wiring.ts` (MutationCache):
 *  - `action`: names the toast when the call fails ("Rename conversation failed");
 *  - `successMessage`: a toast when it succeeds (omit when the screen already shows it);
 *  - `toastError: false`: the component shows the error itself.
 */
export type DevUiMutationMeta = {
  readonly action?: string;
  readonly successMessage?: string;
  readonly toastError?: boolean;
};

declare module '@tanstack/react-query' {
  interface Register {
    mutationMeta: DevUiMutationMeta;
  }
}
