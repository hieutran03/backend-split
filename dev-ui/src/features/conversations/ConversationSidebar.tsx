import { useState } from 'react';
import { NavLink } from 'react-router';

import { formatDateTime } from '@/shared/format';
import { ErrorBox } from '@/shared/ui/ErrorBox';
import { ProjectManager, ProjectPicker } from '@/features/projects';
import { useConversationList, useConversationMutations } from './hooks';

/**
 * A9 list with its filters (project, search) and A7 create.
 * Shows `page/totalPages · total` so a pagination bug is visible at a glance.
 */
export function ConversationSidebar({
  onCreated,
}: {
  onCreated: (conversationId: string) => void;
}) {
  const [projectId, setProjectId] = useState<string | null>(null);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const list = useConversationList({
    projectId: projectId ?? undefined,
    search: search || undefined,
  });
  const { create } = useConversationMutations();

  const pages = list.data?.pages ?? [];
  const items = pages.flatMap((page) => page.items);
  const meta = pages.at(-1)?.meta;

  return (
    <aside className="sidebar">
      <button
        className="primary"
        disabled={create.isPending}
        onClick={() =>
          create.mutate(
            {
              title: `New conversation ${formatDateTime(new Date().toISOString())}`,
              projectId,
            },
            { onSuccess: (res) => onCreated(res.data.id) },
          )
        }
      >
        + New conversation
      </button>
      <ErrorBox error={create.error} />

      <ProjectPicker
        value={projectId}
        onChange={setProjectId}
        noneLabel="All projects"
      />
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setSearch(searchInput.trim());
        }}
      >
        <input
          type="search"
          placeholder="Search title or message (Enter)"
          value={searchInput}
          onChange={(e) => {
            setSearchInput(e.target.value);
            if (!e.target.value) setSearch('');
          }}
        />
      </form>

      <ErrorBox error={list.error} />
      <ul className="conversation-list">
        {items.map((conversation) => (
          <li key={conversation.id}>
            <NavLink to={`/c/${conversation.id}`}>
              <span className="title">{conversation.title}</span>
              <span className="muted small">
                {conversation.messageCount} msg ·{' '}
                {formatDateTime(conversation.updatedAt)}
                {conversation.forkedFromConversationId && ' · fork'}
              </span>
            </NavLink>
          </li>
        ))}
      </ul>
      {meta && (
        <p className="muted small">
          page {meta.page}/{meta.totalPages} · {meta.total} conversations
          {search && ' · ordered by relevance'}
        </p>
      )}
      {list.hasNextPage && (
        <button
          disabled={list.isFetchingNextPage}
          onClick={() => void list.fetchNextPage()}
        >
          Load more
        </button>
      )}
      <ProjectManager />
    </aside>
  );
}
