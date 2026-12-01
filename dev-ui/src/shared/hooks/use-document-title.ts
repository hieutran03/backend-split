import { useEffect } from 'react';

/** "Hội thoại tiếng Việt · dev UI" in the tab, so several open tabs stay apart. */
export function useDocumentTitle(title: string | undefined) {
  useEffect(() => {
    if (!title) return;
    const previous = document.title;
    document.title = `${title} · dev UI`;
    return () => {
      document.title = previous;
    };
  }, [title]);
}
