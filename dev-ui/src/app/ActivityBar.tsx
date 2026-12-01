import { useIsFetching, useIsMutating } from '@tanstack/react-query';

/** Thin moving bar under the top bar while any request runs (the health poll aside). */
export function ActivityBar() {
  const fetching = useIsFetching({
    predicate: (query) => query.queryKey[0] !== 'health',
  });
  const mutating = useIsMutating();
  const busy = fetching + mutating > 0;
  return <div className={`activity-bar${busy ? ' on' : ''}`} aria-hidden />;
}
