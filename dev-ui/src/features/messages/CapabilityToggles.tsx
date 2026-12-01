import type { Capabilities } from './api';

const FLAGS: ReadonlyArray<{ key: keyof Capabilities; label: string }> = [
  { key: 'inlineRichResponseV1', label: 'inlineRichResponseV1' },
  { key: 'answerVisualsV1', label: 'answerVisualsV1' },
  { key: 'sourceFiguresV1', label: 'sourceFiguresV1' },
];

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
    <div className="row wrap small">
      {FLAGS.map((flag) => (
        <label key={flag.key} className="inline">
          <input
            type="checkbox"
            checked={value[flag.key]}
            onChange={(e) =>
              onChange({ ...value, [flag.key]: e.target.checked })
            }
          />
          <code>{flag.label}</code>
        </label>
      ))}
    </div>
  );
}
