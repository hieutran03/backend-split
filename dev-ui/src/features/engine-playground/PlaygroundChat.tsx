import { useState } from 'react';

import { useStickToBottom } from '@/shared/hooks/use-stick-to-bottom';
import { ErrorBox } from '@/shared/ui/ErrorBox';
import { EmptyState } from '@/shared/ui/States';
import { MessageCard } from '@/features/messages';
import { PlaygroundComposer } from './PlaygroundComposer';
import type { usePlaygroundChat } from './use-playground-chat';

type PlaygroundChatState = ReturnType<typeof usePlaygroundChat>['chat'];

/**
 * What a user would see: the `useChat` messages, following the stream while you are
 * at the bottom, and the message box underneath.
 */
export function PlaygroundChat({ chat }: { chat: PlaygroundChatState }) {
  const [input, setInput] = useState('Hello from the dev UI');
  const { scrollRef, contentRef, stuck, scrollToBottom } = useStickToBottom();

  return (
    <section className="playground-chat">
      <div className="pane">
        <div className="pane-scroll" ref={scrollRef}>
          <div ref={contentRef} className="chat-stream">
            {chat.messages.length === 0 && (
              <EmptyState>
                Pick markers below and press <b>Send</b>. Each turn goes to{' '}
                <code>POST /dev/engine/turns</code> (mock Engine, nothing is
                saved) and is shown through <code>useChat</code>, like the real
                frontend; the raw events are on the right.
              </EmptyState>
            )}
            {chat.messages.map((message) => (
              <MessageCard
                key={message.id}
                id={message.id}
                role={message.role}
                parts={message.parts}
                raw={message}
              />
            ))}
            <ErrorBox error={chat.error} />
          </div>
        </div>
        {!stuck && (
          <button className="jump-latest" onClick={scrollToBottom}>
            ↓ Latest
          </button>
        )}
      </div>
      <PlaygroundComposer
        input={input}
        onInput={setInput}
        status={chat.status}
        hasMessages={chat.messages.length > 0}
        onSend={() => {
          scrollToBottom();
          void chat.sendMessage({ text: input });
        }}
        onStop={() => void chat.stop()}
        onResend={() => {
          scrollToBottom();
          void chat.regenerate();
        }}
        onClearChat={() => chat.setMessages([])}
      />
    </section>
  );
}
