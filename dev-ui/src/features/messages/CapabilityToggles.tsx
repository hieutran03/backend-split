import type { Capabilities } from './api';

const FLAGS: ReadonlyArray<keyof Capabilities> = [
  'inlineRichResponseV1',
  'answerVisualsV1',
  'sourceFiguresV1',
];

export function isCapabilities(value: unknown): value is Capabilities {
  return (
    typeof value === 'object' &&
    value !== null &&
    FLAGS.every(
      (flag) => typeof (value as Record<string, unknown>)[flag] === 'boolean',
    )
  );
}

/**
 * The client capability flags of the UIMessage projection. The effective flag is
 * client flag ∧ inlineRichResponseV1 ∧ the server switch `inline_rich_response_enabled`,
 * so turning one on may change nothing; that is worth seeing too.
 */
export function CapabilityToggles({
  value,
  onChange,
}: {
  value: Capabilities;
  onChange: (next: Capabilities) => void;
}) {
  return (
    <div
      className="toggle-group"
      role="group"
      aria-label="Capability flags"
      title="Effective flag = this flag ∧ inlineRichResponseV1 ∧ server switch inline_rich_response_enabled. Turning one on may change nothing."
    >
      <span className="small muted">capabilities</span>
      {FLAGS.map((flag) => (
        <label key={flag} className={`toggle-pill${value[flag] ? ' on' : ''}`}>
          <input
            type="checkbox"
            checked={value[flag]}
            onChange={(e) => onChange({ ...value, [flag]: e.target.checked })}
          />
          {flag}
        </label>
      ))}
    </div>
  );
}
