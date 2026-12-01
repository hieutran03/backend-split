import { useEffect, useState } from 'react';

import { shortId } from '../format';
import { toast } from './toast-store';

/** Copies text and shows "✓" for a moment; a failure becomes a toast. */
function useCopy(): [boolean, (text: string) => void] {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1500);
    return () => clearTimeout(timer);
  }, [copied]);
  const copy = (text: string) => {
    navigator.clipboard.writeText(text).then(
      () => setCopied(true),
      (error: unknown) => toast.failure('Copy to clipboard', error),
    );
  };
  return [copied, copy];
}

export function CopyButton({
  text,
  label = 'Copy',
  title,
}: {
  text: string;
  label?: string;
  title?: string;
}) {
  const [copied, copy] = useCopy();
  return (
    <button
      type="button"
      className="link copy-button"
      title={title ?? 'Copy to clipboard'}
      onClick={(e) => {
        // Inside a <summary> the click would also toggle the <details>.
        e.preventDefault();
        copy(text);
      }}
    >
      {copied ? '✓ copied' : label}
    </button>
  );
}

/** First 8 characters of a UUID; click copies the whole id (for curl, SQL, logs). */
export function IdChip({ id }: { id: string }) {
  const [copied, copy] = useCopy();
  return (
    <button
      type="button"
      className="id-chip"
      title={`${id}\nClick to copy`}
      onClick={() => copy(id)}
    >
      {copied ? '✓ copied' : shortId(id)}
    </button>
  );
}
