import { CopyButton } from './CopyButton';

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
  const text = JSON.stringify(value, null, 2);
  return (
    <details className="json-view" open={open}>
      <summary>
        {label} <CopyButton text={text} title="Copy JSON" />
      </summary>
      <pre>{text}</pre>
    </details>
  );
}
