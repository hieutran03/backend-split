import { useState } from 'react';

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
  if (parts.length === 0) {
    return <p className="muted small">(no parts)</p>;
  }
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
        <details
          className="part part-reasoning"
          open={part.state === 'streaming'}
        >
          <summary>
            <PartLabel>reasoning</PartLabel>
            {part.state === 'streaming' && (
              <span className="muted small"> thinking…</span>
            )}
          </summary>
          <div className="part-text">{part.text}</div>
        </details>
      );
    case 'file':
      return part.mediaType.startsWith('image/') ? (
        <figure className="part part-file">
          <ImagePart
            key={part.url}
            url={part.url}
            alt={part.filename ?? 'image part'}
          />
          <figcaption className="muted small">
            <PartLabel>file</PartLabel> {part.mediaType} ·{' '}
            <code>{part.url.slice(0, 80)}</code>
          </figcaption>
        </figure>
      ) : (
        <div className="part part-file">
          <PartLabel>file</PartLabel> {part.mediaType} ·{' '}
          <a href={part.url} target="_blank" rel="noreferrer">
            {part.filename ?? part.url}
          </a>
        </div>
      );
    case 'source-url':
      return (
        <div className="part part-source">
          <PartLabel>source</PartLabel>{' '}
          <a href={part.url} target="_blank" rel="noreferrer">
            {part.title ?? part.url}
          </a>{' '}
          <span className="muted small">{hostOf(part.url)}</span>
        </div>
      );
    case 'source-document':
      return (
        <div className="part part-source">
          <PartLabel>document</PartLabel> {part.title}{' '}
          <span className="muted small">({part.mediaType})</span>
        </div>
      );
    case 'step-start':
      return <hr className="part-step" title="step-start" />;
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

/**
 * The image, or a plain box when it does not load (sample URLs of the golden cases,
 * a `blob:` from another page): a broken-image icon says nothing about why.
 */
function ImagePart({ url, alt }: { url: string; alt: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <div className="image-fallback" title={url}>
        image did not load
      </div>
    );
  }
  return (
    <a href={url} target="_blank" rel="noreferrer">
      <img src={url} alt={alt} loading="lazy" onError={() => setFailed(true)} />
    </a>
  );
}

function PartLabel({ children }: { children: string }) {
  return <span className="part-label">{children}</span>;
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
  const tone =
    part.state === 'output-error'
      ? 'bad'
      : part.state === 'output-available'
        ? 'good'
        : 'busy';
  return (
    <div className="part part-tool">
      <div className="row small">
        <PartLabel>tool</PartLabel>
        <b>{name}</b>
        <span className={`state-badge state-${tone}`}>{part.state}</span>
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

function hostOf(url: string): string {
  try {
    return new URL(url).host;
  } catch {
    return '';
  }
}
