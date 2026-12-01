import type { ChatStatus } from 'ai';

import {
  CONTENT_MARKERS,
  currentEnding,
  ENDING_MARKERS,
  hasMarker,
  setEnding,
  toggleMarker,
} from './markers';

const STATUS_TEXT: Record<ChatStatus, string> = {
  ready: 'ready',
  submitted: 'waiting for the first event…',
  streaming: 'streaming',
  error: 'error',
};

/**
 * Message box of the playground. Markers are toggles, not text to remember: content
 * markers add up, the ending is a single choice. Enter sends, Shift+Enter adds a line.
 * The text stays after sending, so the same scenario can be run again with a tweak.
 */
export function PlaygroundComposer({
  input,
  onInput,
  status,
  onSend,
  onStop,
  onResend,
  onClearChat,
  hasMessages,
}: {
  input: string;
  onInput: (next: string) => void;
  status: ChatStatus;
  onSend: () => void;
  onStop: () => void;
  onResend: () => void;
  onClearChat: () => void;
  hasMessages: boolean;
}) {
  const busy = status === 'submitted' || status === 'streaming';
  const ending = currentEnding(input);

  return (
    <form className="composer" onSubmit={(e) => e.preventDefault()}>
      <div className="marker-row">
        <span className="small muted">content</span>
        {CONTENT_MARKERS.map((marker) => {
          const on = hasMarker(input, marker.name);
          return (
            <button
              key={marker.name}
              type="button"
              className={`chip${on ? ' on' : ''}`}
              aria-pressed={on}
              title={marker.hint}
              onClick={() => onInput(toggleMarker(input, marker.name))}
            >
              {marker.name}
            </button>
          );
        })}
      </div>
      <div className="marker-row" role="radiogroup" aria-label="Ending">
        <span className="small muted">ending</span>
        <button
          type="button"
          role="radio"
          aria-checked={ending === null}
          className={`chip${ending === null ? ' on' : ''}`}
          title="normal answer, terminal complete"
          onClick={() => onInput(setEnding(input, null))}
        >
          complete
        </button>
        {ENDING_MARKERS.map((marker) => (
          <button
            key={marker.name}
            type="button"
            role="radio"
            aria-checked={ending === marker.name}
            className={`chip${ending === marker.name ? ' on' : ''}`}
            title={marker.hint}
            onClick={() => onInput(setEnding(input, marker.name))}
          >
            {marker.name}
          </button>
        ))}
      </div>
      <textarea
        rows={2}
        value={input}
        aria-label="Message"
        placeholder="Message with [mock:…] markers. Enter sends, Shift+Enter adds a line."
        onChange={(e) => onInput(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault();
            if (!busy && input.trim()) onSend();
          }
        }}
      />
      <div className="row">
        <span className={`status-badge status-${status}`}>
          {STATUS_TEXT[status]}
        </span>
        <button
          type="button"
          className="link"
          disabled={busy || !hasMessages}
          title="useChat regenerate(): send the last user message again"
          onClick={onResend}
        >
          ↻ Run again
        </button>
        <button
          type="button"
          className="link"
          disabled={busy || !hasMessages}
          onClick={onClearChat}
        >
          Clear chat
        </button>
        <span className="grow" />
        {/*
         * Two keys, both type="button": with one reused <button> whose type flips
         * to "submit" when the stream stops, the click on Stop would submit the
         * form right after and send the message again (seen in a browser run).
         */}
        {busy ? (
          <button key="stop" type="button" className="danger" onClick={onStop}>
            ■ Stop
          </button>
        ) : (
          <button
            key="send"
            type="button"
            className="primary"
            disabled={!input.trim()}
            onClick={onSend}
          >
            Send
          </button>
        )}
      </div>
    </form>
  );
}
