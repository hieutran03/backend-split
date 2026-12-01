import { useEffect, useMemo, useRef } from 'react';

/**
 * `schedule(...)` runs `fn` once things stay quiet for `delayMs` (search as you type).
 * A pending call is dropped on unmount, so it cannot act on a screen you already left.
 */
export function useDebouncedCallback<A extends unknown[]>(
  fn: (...args: A) => void,
  delayMs: number,
) {
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const latest = useRef(fn);
  useEffect(() => {
    latest.current = fn;
  });
  useEffect(() => {
    const handle = timer;
    return () => clearTimeout(handle.current);
  }, []);
  return useMemo(
    () => ({
      schedule: (...args: A) => {
        clearTimeout(timer.current);
        timer.current = setTimeout(() => latest.current(...args), delayMs);
      },
      cancel: () => clearTimeout(timer.current),
    }),
    [delayMs],
  );
}
