import { useEffect, useEffectEvent, useRef, type RefObject } from 'react';

/**
 * Calls `callback` when the returned ref's element scrolls into view (infinite
 * lists). Re-arms every time `enabled` turns true again, so a sentinel that is still
 * visible after a page loaded asks for the next one.
 */
export function useOnVisible<T extends Element>(
  callback: () => void,
  options: {
    readonly enabled: boolean;
    readonly root?: RefObject<Element | null>;
    readonly rootMargin?: string;
  },
) {
  const ref = useRef<T>(null);
  const onVisible = useEffectEvent(callback);
  const { enabled, root, rootMargin = '200px' } = options;
  useEffect(() => {
    const element = ref.current;
    if (!element || !enabled) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) onVisible();
      },
      { root: root?.current ?? null, rootMargin },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [enabled, root, rootMargin]);
  return ref;
}
