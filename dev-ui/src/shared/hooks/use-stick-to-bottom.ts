import { useCallback, useEffect, useRef, useState } from 'react';

/** Closer than this to the bottom counts as "at the bottom". */
const THRESHOLD_PX = 48;

/**
 * Terminal-style scrolling for a growing list (live chat, event log): while you are
 * at the bottom, new content keeps it in view; scroll up and it stops following, so
 * you can read; `stuck` false is the cue to show a "jump to latest" button.
 *
 * `scrollRef` goes on the scrolling element, `contentRef` on the element that grows.
 */
export function useStickToBottom() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const stuckRef = useRef(true);
  const [stuck, setStuck] = useState(true);

  useEffect(() => {
    const scroller = scrollRef.current;
    const content = contentRef.current;
    if (!scroller || !content) return;
    const onScroll = () => {
      const atBottom =
        scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight <=
        THRESHOLD_PX;
      stuckRef.current = atBottom;
      setStuck(atBottom);
    };
    const observer = new ResizeObserver(() => {
      if (stuckRef.current) scroller.scrollTop = scroller.scrollHeight;
    });
    observer.observe(content);
    scroller.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      observer.disconnect();
      scroller.removeEventListener('scroll', onScroll);
    };
  }, []);

  const scrollToBottom = useCallback(() => {
    const scroller = scrollRef.current;
    if (!scroller) return;
    stuckRef.current = true;
    setStuck(true);
    scroller.scrollTo({ top: scroller.scrollHeight, behavior: 'smooth' });
  }, []);

  return { scrollRef, contentRef, stuck, scrollToBottom };
}
