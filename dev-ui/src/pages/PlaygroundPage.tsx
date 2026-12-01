import { useState } from 'react';

import { EventLog, usePlaygroundChat } from '@/features/engine-playground';
import { MessageCard } from '@/features/messages';
import { ErrorBox } from '@/shared/ui/ErrorBox';

/** Mock Engine scenarios (backend src/platform/ai-engine/mock/mock-scenario.ts). */
const MARKERS = [
  'tool',
  'reasoning',
  'sources',
  'subagent',
  'todo',
  'media',
  'interrupt',
  'continuation',
  'error',
  'disconnect',
  'slow',
  'long',
] as const;

/**
 * One chat turn through `useChat` against the dev route `POST /dev/engine/turns`:
 * left, what a user sees; right, every raw V3 event with its arrival time.
 */
export function PlaygroundPage() {
  const { chat, log, clearLog } = usePlaygroundChat();
  const [input, setInput] = useState('Hello from the dev UI');
  const busy = chat.status === 'submitted' || chat.status === 'streaming';

  return (
    <div className="playground-page">
      <section className="playground-chat">
        <div className="card">
          <p className="small muted">
            Mock markers (no persistence; the backend route is dev-only):
          </p>
          <div className="row wrap">
            {MARKERS.map((marker) => (
              <button
                key={marker}
                className="chip"
                onClick={() => setInput((v) => `${v} [mock:${marker}]`)}
              >
                [mock:{marker}]
              </button>
            ))}
          </div>
          <form
            className="row"
            onSubmit={(e) => {
              e.preventDefault();
              if (!input.trim() || busy) return;
              void chat.sendMessage({ text: input });
            }}
          >
            <input
              className="grow"
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            {busy ? (
              <button type="button" onClick={() => void chat.stop()}>
                Stop
              </button>
            ) : (
              <button type="submit" className="primary">
                Send
              </button>
            )}
          </form>
          <p className="small muted">
            useChat status: <code>{chat.status}</code>
          </p>
          <ErrorBox error={chat.error} />
        </div>
        {chat.messages.map((message) => (
          <MessageCard
            key={message.id}
            id={message.id}
            role={message.role}
            parts={message.parts}
            raw={message}
          />
        ))}
      </section>
      <section className="playground-log">
        <div className="row">
          <h3 className="grow">Raw V3 events</h3>
          <button onClick={() => chat.setMessages([])}>Clear chat</button>
          <button onClick={clearLog}>Clear log</button>
        </div>
        <EventLog entries={log} />
      </section>
    </div>
  );
}
