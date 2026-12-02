import { Link, useNavigate, useParams, useSearchParams } from 'react-router';

import {
  ConversationHeader,
  ConversationSidebar,
  ForkButton,
  useConversationHref,
} from '@/features/conversations';
import { FeedbackControl } from '@/features/feedback';
import { MessageRowsTable, MessageThread } from '@/features/messages';
import { TaskPlanPanel } from '@/features/task-plans';
import { useDocumentTitle } from '@/shared/hooks/use-document-title';
import {
  isBoolean,
  usePersistentState,
} from '@/shared/hooks/use-persistent-state';

type View = 'thread' | 'rows';

/**
 * Conversations screen. Pages only compose features: the thread comes from
 * `messages`, and the buttons under an assistant message from `feedback` and
 * `conversations`, so no feature has to know about another one. The open tab is in
 * the URL (?view=rows), like the list filters.
 */
export function ChatPage() {
  const { conversationId } = useParams();
  const navigate = useNavigate();
  const href = useConversationHref();
  const [params, setParams] = useSearchParams();
  const view: View = params.get('view') === 'rows' ? 'rows' : 'thread';
  const [tasksOpen, setTasksOpen] = usePersistentState(
    'chat.tasksOpen',
    true,
    isBoolean,
  );
  useDocumentTitle(conversationId ? undefined : 'Conversations');

  const setView = (next: View) =>
    setParams(
      (current) => {
        const updated = new URLSearchParams(current);
        if (next === 'rows') updated.set('view', 'rows');
        else updated.delete('view');
        return updated;
      },
      { replace: true },
    );
  const showTasks = Boolean(conversationId) && tasksOpen;

  return (
    <div className={`chat-page${showTasks ? ' with-tasks' : ''}`}>
      <ConversationSidebar onCreated={(id) => void navigate(href(id))} />
      {conversationId ? (
        <main className="chat-main" key={conversationId}>
          <ConversationHeader
            conversationId={conversationId}
            onDeleted={() => void navigate(href())}
          />
          <div className="tabs-row">
            <div className="tabs" role="tablist">
              <button
                role="tab"
                aria-selected={view === 'thread'}
                className={view === 'thread' ? 'active' : ''}
                onClick={() => setView('thread')}
              >
                Thread (UIMessage)
              </button>
              <button
                role="tab"
                aria-selected={view === 'rows'}
                className={view === 'rows' ? 'active' : ''}
                onClick={() => setView('rows')}
              >
                Stored rows
              </button>
            </div>
            <span className="grow" />
            <button
              className={`toggle${tasksOpen ? ' on' : ''}`}
              aria-pressed={tasksOpen}
              onClick={() => setTasksOpen(!tasksOpen)}
            >
              Task plan {tasksOpen ? '▸' : '◂'}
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
              footer={
                <p className="thread-note muted small">
                  Sending a message needs the W4 chat routes (A14/A27a). Try a
                  live stream on the <Link to="/playground">Engine stream</Link>{' '}
                  page.
                </p>
              }
            />
          ) : (
            <MessageRowsTable conversationId={conversationId} />
          )}
        </main>
      ) : (
        <main className="chat-main">
          <section className="welcome">
            <svg
              className="welcome-icon"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path d="M4 5h16v10H8l-4 4z" />
            </svg>
            <h2>Pick a conversation</h2>
            <p className="muted">
              Choose one on the left, or create one. Sample data:{' '}
              <code>pnpm db:seed:showcase</code>.
            </p>
            <ul className="tips small">
              <li>
                <kbd>/</kbd> search, <kbd>Esc</kbd> clear
              </li>
              <li>click a title to rename it</li>
              <li>click an id to copy the whole UUID</li>
              <li>
                <code>{'{ }'}</code> on a message shows the backend JSON
              </li>
              <li>filters and the open tab stay in the URL</li>
            </ul>
          </section>
        </main>
      )}
      {showTasks && conversationId && (
        <TaskPlanPanel
          // A sibling of <main key={conversationId}>: keys must differ.
          key={`tasks:${conversationId}`}
          conversationId={conversationId}
        />
      )}
    </div>
  );
}
