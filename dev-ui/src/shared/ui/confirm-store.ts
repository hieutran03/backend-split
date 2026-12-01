export interface ConfirmRequest {
  readonly title: string;
  readonly body?: string;
  /** Default "OK". */
  readonly confirmLabel?: string;
  /** Red button, and focus starts on Cancel. */
  readonly danger?: boolean;
}

interface Pending {
  readonly request: ConfirmRequest;
  readonly resolve: (confirmed: boolean) => void;
}

/**
 * `await confirmAction({...})` instead of `window.confirm`: same one-liner for the
 * caller, but a real dialog that says what will happen (and stays in the page).
 */
export class ConfirmStore {
  private pending: Pending | null = null;
  private readonly listeners = new Set<() => void>();

  public subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  public getSnapshot = (): ConfirmRequest | null =>
    this.pending?.request ?? null;

  public ask(request: ConfirmRequest): Promise<boolean> {
    // A new question cancels one left open.
    this.answer(false);
    return new Promise((resolve) => {
      this.pending = { request, resolve };
      this.emit();
    });
  }

  /** No-op when nothing is pending (the dialog's close event follows every answer). */
  public answer(confirmed: boolean): void {
    const pending = this.pending;
    if (!pending) return;
    this.pending = null;
    pending.resolve(confirmed);
    this.emit();
  }

  private emit(): void {
    for (const listener of this.listeners) listener();
  }
}

export const confirmStore = new ConfirmStore();

export function confirmAction(request: ConfirmRequest): Promise<boolean> {
  return confirmStore.ask(request);
}
