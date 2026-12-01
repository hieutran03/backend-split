import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';

/** Further than this from the bottom ⇒ offer "jump to latest". */
const AWAY_PX = 300;

/**
 * Scrolling of a stored history that loads OLDER pages at the top, like any chat app:
 *  - the first load (and every reload with other flags) lands on the newest message;
 *  - when an older page is added above, the message you were reading stays put
 *    (the distance to the bottom is kept; CSS `overflow-anchor: none` on the
 *    scroller so the browser does not adjust it a second time);
 *  - `awayFromLatest` tells when to show a "jump to latest" button.
 */
export function useThreadScroll(resetKey: string, pageCount: number) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const distanceFromBottom = useRef(0);
  const landedFor = useRef<string | null>(null);
  const [awayFromLatest, setAwayFromLatest] = useState(false);

  useEffect(() => {
    const scroller = scrollRef.current;
    if (!scroller) return;
    const onScroll = () => {
      distanceFromBottom.current = scroller.scrollHeight - scroller.scrollTop;
      setAwayFromLatest(
        scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight >
          AWAY_PX,
      );
    };
    scroller.addEventListener('scroll', onScroll, { passive: true });
    return () => scroller.removeEventListener('scroll', onScroll);
  }, []);

  useLayoutEffect(() => {
    const scroller = scrollRef.current;
    if (!scroller || pageCount === 0) return;
    if (landedFor.current !== resetKey) {
      landedFor.current = resetKey;
      scroller.scrollTop = scroller.scrollHeight;
    } else {
      scroller.scrollTop = scroller.scrollHeight - distanceFromBottom.current;
    }
    distanceFromBottom.current = scroller.scrollHeight - scroller.scrollTop;
  }, [resetKey, pageCount]);

  const jumpToLatest = useCallback(() => {
    const scroller = scrollRef.current;
    scroller?.scrollTo({ top: scroller.scrollHeight, behavior: 'smooth' });
  }, []);

  return { scrollRef, awayFromLatest, jumpToLatest };
}
