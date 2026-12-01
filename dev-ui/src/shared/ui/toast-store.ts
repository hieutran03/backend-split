import { describeError } from '../api/describe-error';

export type ToastTone = 'success' | 'error' | 'info';

export interface ToastAction {
  readonly label: string;
  readonly run: () => void;
}

export interface Toast {
  readonly id: number;
  readonly tone: ToastTone;
  readonly title: string;
  readonly detail?: string;
  readonly action?: ToastAction;
  /** The same toast raised again while visible bumps this instead of stacking. */
  readonly count: number;
}

export interface ToastInput {
  readonly detail?: string;
  readonly action?: ToastAction;
  /**
   * null = stays until closed. Default: success 3.5 s, info 5 s, error stays;
   * with an action button at least 8 s, so there is time to click it.
   */
  readonly durationMs?: number | null;
}

const DEFAULT_DURATION: Record<ToastTone, number | null> = {
  success: 3500,
  info: 5000,
  // An error is something to read (status, code, reason), so it waits for you.
  error: null,
};
const WITH_ACTION_MS = 8000;

function durationOf(tone: ToastTone, input: ToastInput): number | null {
  if (input.durationMs !== undefined) return input.durationMs;
  const base = DEFAULT_DURATION[tone];
  return base !== null && input.action ? Math.max(base, WITH_ACTION_MS) : base;
}
const MAX_VISIBLE = 5;

/**
 * Short notices in a corner: "Conversation renamed", "Fork failed — 409 …".
 * Framework-free like the session store; React reads it via useSyncExternalStore.
 */
export class ToastStore {
  private toasts: readonly Toast[] = [];
  private readonly listeners = new Set<() => void>();
  private readonly timers = new Map<number, ReturnType<typeof setTimeout>>();
  private nextId = 1;

  public subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  public getSnapshot = (): readonly Toast[] => this.toasts;

  public show(tone: ToastTone, title: string, input: ToastInput = {}): number {
    const same = this.toasts.find(
      (t) => t.tone === tone && t.title === title && t.detail === input.detail,
    );
    let id: number;
    if (same) {
      id = same.id;
      this.toasts = this.toasts.map((t) =>
        t.id === id
          ? { ...t, count: t.count + 1, action: input.action ?? t.action }
          : t,
      );
    } else {
      id = this.nextId++;
      const next = [
        ...this.toasts,
        {
          id,
          tone,
          title,
          detail: input.detail,
          action: input.action,
          count: 1,
        },
      ];
      for (const dropped of next.slice(0, -MAX_VISIBLE)) {
        this.clearTimer(dropped.id);
      }
      this.toasts = next.slice(-MAX_VISIBLE);
    }
    const duration = durationOf(tone, input);
    this.clearTimer(id);
    if (duration !== null) {
      this.timers.set(
        id,
        setTimeout(() => this.dismiss(id), duration),
      );
    }
    this.emit();
    return id;
  }

  public dismiss(id: number): void {
    this.clearTimer(id);
    const next = this.toasts.filter((t) => t.id !== id);
    if (next.length === this.toasts.length) return;
    this.toasts = next;
    this.emit();
  }

  private clearTimer(id: number): void {
    const timer = this.timers.get(id);
    if (timer !== undefined) clearTimeout(timer);
    this.timers.delete(id);
  }

  private emit(): void {
    for (const listener of this.listeners) listener();
  }
}

export const toastStore = new ToastStore();

export const toast = {
  success: (title: string, input?: ToastInput) =>
    toastStore.show('success', title, input),
  info: (title: string, input?: ToastInput) =>
    toastStore.show('info', title, input),
  error: (title: string, input?: ToastInput) =>
    toastStore.show('error', title, input),
  /** "<action> failed" with the API error's status / code / reason underneath. */
  failure: (action: string, error: unknown) => {
    const { title, detail } = describeError(error);
    return toastStore.show('error', `${action} failed`, {
      detail: detail ? `${title} — ${detail}` : title,
    });
  },
  dismiss: (id: number) => toastStore.dismiss(id),
};
