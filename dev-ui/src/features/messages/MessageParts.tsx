import type { ChatMessage } from './to-chat-message';
import { JsonView } from '@/shared/ui/JsonView';

type Part = ChatMessage['parts'][number];

/**
 * Renders the parts of one AI SDK UIMessage. Used for stored history (A10
 * `format=ui-message`) and for live streams (useChat), like the real frontend does.
 * Text is shown as plain text on purpose: the dev UI shows what the backend sends,
 * markers and markdown included, without a renderer hiding anything.
 */
export function MessageParts({ parts }: { parts: ChatMessage['parts'] }) {
  return (
    <div className="parts">
      {parts.map((part, index) => (
        <PartView key={index} part={part} />
      ))}
    </div>
  );
}

function PartView({ part }: { part: Part }) {
  switch (part.type) {
    case 'text':
      return (
        <div className="part part-text">
          {part.text}
          {part.state === 'streaming' && <span className="cursor">▍</span>}
        </div>
      );
    case 'reasoning':
      return (
        <details className="part part-reasoning">
          <summary>reasoning{part.state === 'streaming' ? ' …' : ''}</summary>
          {part.text}
        </details>
      );
    case 'file':
      return part.mediaType.startsWith('image/') ? (
        <figure className="part part-file">
          <img src={part.url} alt={part.filename ?? 'image part'} />
          <figcaption className="muted small">
            file · {part.mediaType} · <code>{part.url.slice(0, 80)}</code>
          </figcaption>
        </figure>
      ) : (
        <div className="part part-file">
          file · {part.mediaType} ·{' '}
          <a href={part.url} target="_blank" rel="noreferrer">
            {part.filename ?? part.url}
          </a>
        </div>
      );
    case 'source-url':
      return (
        <div className="part part-source">
          source ·{' '}
          <a href={part.url} target="_blank" rel="noreferrer">
            {part.title ?? part.url}
          </a>
        </div>
      );
    case 'source-document':
      return (
        <div className="part part-source">
          document · {part.title} ({part.mediaType})
        </div>
      );
    case 'step-start':
      return <hr className="part-step" />;
    case 'dynamic-tool':
      return <ToolView name={part.toolName} part={part} />;
    default:
      if ('toolCallId' in part) {
        return <ToolView name={part.type.slice('tool-'.length)} part={part} />;
      }
      return (
        <div className="part part-data">
          <JsonView value={part.data} label={part.type} />
        </div>
      );
  }
}

function ToolView({
  name,
  part,
}: {
  name: string;
  part: {
    state: string;
    input?: unknown;
    output?: unknown;
    errorText?: string;
  };
}) {
  return (
    <div className="part part-tool">
      <div>
        tool <b>{name}</b> · <code>{part.state}</code>
      </div>
      {part.input !== undefined && (
        <JsonView value={part.input} label="input" />
      )}
      {part.output !== undefined && (
        <JsonView value={part.output} label="output" />
      )}
      {part.errorText && <div className="error-box">{part.errorText}</div>}
    </div>
  );
}
