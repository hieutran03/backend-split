import { formatDateTime, formatRelative } from '../format';
import { useNow } from '../hooks/use-now';

/** "3 min ago", exact time on hover; refreshes by itself. */
export function RelativeTime({ iso }: { iso: string | null | undefined }) {
  const now = useNow();
  if (!iso) return null;
  return (
    <time dateTime={iso} title={formatDateTime(iso)}>
      {formatRelative(iso, now)}
    </time>
  );
}
