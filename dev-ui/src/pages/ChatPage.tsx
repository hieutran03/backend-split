import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';

import {
  ConversationHeader,
  ConversationSidebar,
  ForkButton,
} from '@/features/conversations';
import { FeedbackControl } from '@/features/feedback';
import { MessageRowsTable, MessageThread } from '@/features/messages';
import { TaskPlanPanel } from '@/features/task-plans';

type View = 'thread' | 'rows';

/**
 * Conversations screen. Pages only compose features: the thread comes from
 * `messages`, and the buttons under an assistant message from `feedback` and
 * `conversations`, so no feature has to know about another one.
 */
export function ChatPage() {
  const { conversationId } = useParams();
  const navigate = useNavigate();
  const [view, setView] = useState<View>('thread');

  return (
    <div className="chat-page">
      <ConversationSidebar onCreated={(id) => void navigate(`/c/${id}`)} />
      {conversationId ? (
        <main className="chat-main" key={conversationId}>
          <ConversationHeader
            conversationId={conversationId}
            onDeleted={() => void navigate('/')}
          />
          <div className="tabs">
            <button
              className={view === 'thread' ? 'active' : ''}
              onClick={() => setView('thread')}
            >
              Thread (UIMessage)
            </button>
            <button
              className={view === 'rows' ? 'active' : ''}
              onClick={() => setView('rows')}
            >
              Stored rows
            </button>
          </div>
          {view === 'thread' ? (
            <MessageThread
              conversationId={conversationId}
              renderActions={(message) =>
                message.role === 'assistant' && (
                  <>
                    <FeedbackControl messageId={message.id} />
                    <ForkButton
                      conversationId={conversationId}
                      messageId={message.id}
                    />
                  </>
                )
              }
            />
          ) : (
            <MessageRowsTable conversationId={conversationId} />
          )}
        </main>
      ) : (
        <main className="chat-main empty">
          <p className="muted">Pick or create a conversation.</p>
        </main>
      )}
      {conversationId && (
        <TaskPlanPanel key={conversationId} conversationId={conversationId} />
      )}
    </div>
  );
}
