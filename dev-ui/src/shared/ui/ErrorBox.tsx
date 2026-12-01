import { describeError } from '../api/describe-error';

/**
 * Shows an error the way a reviewer needs it: HTTP status, envelope code and reason.
 * Used for data that failed to LOAD; a failed action shows a toast instead.
 */
export function ErrorBox({
  error,
  onRetry,
}: {
  error: unknown;
  onRetry?: () => void;
}) {
  if (!error) return null;
  const { title, detail } = describeError(error);
  return (
    <div className="error-box" role="alert">
      <div className="grow">
        <strong>{title}</strong>
        {detail && <span> {detail}</span>}
      </div>
      {onRetry && (
        <button type="button" onClick={onRetry}>
          Retry
        </button>
      )}
    </div>
  );
}
