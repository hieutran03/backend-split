import { useState } from 'react';

const PREFIX = 'dev-ui.pref.';

function read<T>(
  key: string,
  isValid: (value: unknown) => value is T,
): T | undefined {
  try {
    const raw = window.localStorage.getItem(PREFIX + key);
    if (raw === null) return undefined;
    const value: unknown = JSON.parse(raw);
    return isValid(value) ? value : undefined;
  } catch {
    return undefined;
  }
}

/**
 * useState that survives a reload (localStorage, this browser only). For screen
 * preferences such as page size or open panels, never for data. A stored value
 * that fails `isValid` (old shape, hand-edited) is ignored.
 */
export function usePersistentState<T>(
  key: string,
  initial: T,
  isValid: (value: unknown) => value is T,
): [T, (next: T) => void] {
  const [value, setValue] = useState<T>(() => read(key, isValid) ?? initial);
  const update = (next: T) => {
    setValue(next);
    try {
      window.localStorage.setItem(PREFIX + key, JSON.stringify(next));
    } catch {
      // Private mode or quota: keep the value for this page only.
    }
  };
  return [value, update];
}

export const isBoolean = (value: unknown): value is boolean =>
  typeof value === 'boolean';

export function isOneOf<T extends string | number>(options: readonly T[]) {
  return (value: unknown): value is T => options.includes(value as T);
}
