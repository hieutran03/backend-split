import { ApiError } from '../api/envelope';

/** Shows an error the way a reviewer needs it: HTTP status, envelope code and reason. */
export function ErrorBox({ error }: { error: unknown }) {
  if (!error) return null;
  if (error instanceof ApiError) {
    return (
      <div className="error-box" role="alert">
        <strong>{error.label}</strong> {error.message}
      </div>
    );
  }
  const message =
    error instanceof Error
      ? error.message
      : typeof error === 'string'
        ? error
        : JSON.stringify(error);
  return (
    <div className="error-box" role="alert">
      {message}
    </div>
  );
}
