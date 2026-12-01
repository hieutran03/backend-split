/** Collapsible raw JSON: what the backend actually sent, next to how it is shown. */
export function JsonView({
  value,
  label = 'JSON',
  open = false,
}: {
  value: unknown;
  label?: string;
  open?: boolean;
}) {
  return (
    <details className="json-view" open={open}>
      <summary>{label}</summary>
      <pre>{JSON.stringify(value, null, 2)}</pre>
    </details>
  );
}
