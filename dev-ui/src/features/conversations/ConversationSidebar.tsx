import { useRef, useState } from 'react';
import { NavLink, useSearchParams } from 'react-router';

import { formatDateTime } from '@/shared/format';
import { useDebouncedCallback } from '@/shared/hooks/use-debounced-callback';
import { useHotkey } from '@/shared/hooks/use-hotkey';
import { useOnVisible } from '@/shared/hooks/use-on-visible';
import { ErrorBox } from '@/shared/ui/ErrorBox';
import { RelativeTime } from '@/shared/ui/RelativeTime';
import { EmptyState, Skeleton } from '@/shared/ui/States';
import {
  ProjectManager,
  ProjectPicker,
  useProjects,
} from '@/features/projects';
import {
  useConversationHref,
  useConversationList,
  useConversationMutations,
} from './hooks';

/**
 * A9 list with its filters and A7 create. Filters live in the URL (?project, ?q),
 * so a reload or a copied link shows the same list. Search runs as you type; "/"
 * jumps to the search box. The footer shows `page/totalPages · total` so a
 * pagination bug is visible at a glance.
 */
export function ConversationSidebar({
  onCreated,
}: {
  onCreated: (conversationId: string) => void;
}) {
  const [params, setParams] = useSearchParams();
  const projectId = params.get('project');
  const search = params.get('q') ?? '';
  const [searchInput, setSearchInput] = useState(search);
  const searchRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const setFilter = (key: 'project' | 'q', value: string | null) =>
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        if (value) next.set(key, value);
        else next.delete(key);
        return next;
      },
      { replace: true },
    );
  const searchLater = useDebouncedCallback(
    (value: string) => setFilter('q', value.trim() || null),
    300,
  );
  const clearFilters = () => {
    searchLater.cancel();
    setSearchInput('');
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        next.delete('q');
        next.delete('project');
        return next;
      },
      { replace: true },
    );
  };
  useHotkey('/', (event) => {
    event.preventDefault();
    searchRef.current?.focus();
  });

  const list = useConversationList({
    projectId: projectId ?? undefined,
    search: search || undefined,
  });
  const { create } = useConversationMutations();
  const projects = useProjects();
  const projectName = new Map(
    (projects.data ?? []).map((p) => [p.id, p.name] as const),
  );
  const href = useConversationHref();

  const pages = list.data?.pages ?? [];
  // Offset paging: a conversation updated while you page (renamed, new message)
  // moves to page 1 and can come back on a later page too. Show it once, and say so.
  const all = pages.flatMap((page) => page.items);
  const seen = new Set<string>();
  const items = all.filter((c) => {
    if (seen.has(c.id)) return false;
    seen.add(c.id);
    return true;
  });
  const repeated = all.length - items.length;
  const meta = pages.at(-1)?.meta;
  const filtered = Boolean(projectId || search);

  const moreRef = useOnVisible<HTMLDivElement>(
    () => void list.fetchNextPage(),
    {
      enabled: list.hasNextPage && !list.isFetchingNextPage,
      root: listRef,
    },
  );

  return (
    <aside className="sidebar">
      <div className="sidebar-top">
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
          {create.isPending ? 'Creating…' : '+ New conversation'}
        </button>
        <ProjectPicker
          value={projectId}
          onChange={(id) => setFilter('project', id)}
          noneLabel="All projects"
        />
        <div className="search-box">
          <input
            ref={searchRef}
            type="search"
            placeholder="Search title or message  ( / )"
            aria-label="Search conversations"
            value={searchInput}
            onChange={(e) => {
              setSearchInput(e.target.value);
              searchLater.schedule(e.target.value);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                searchLater.cancel();
                setSearchInput('');
                setFilter('q', null);
                e.currentTarget.blur();
              }
            }}
          />
          {list.isFetching && !list.isFetchingNextPage && (
            <span className="spinner" aria-label="Loading" />
          )}
        </div>
      </div>

      <div
        className={`sidebar-list${list.isPlaceholderData ? ' stale' : ''}`}
        ref={listRef}
      >
        {list.isLoading && <Skeleton lines={8} />}
        <ErrorBox error={list.error} onRetry={() => void list.refetch()} />
        {!list.isLoading &&
          !list.error &&
          items.length === 0 &&
          (filtered ? (
            <EmptyState>
              No conversation matches
              {search && <> “{search}”</>}
              {projectId && ' in this project'}.{' '}
              <button className="link" onClick={clearFilters}>
                Clear filters
              </button>
            </EmptyState>
          ) : (
            <EmptyState>
              No conversations yet. Create one above, or run{' '}
              <code>pnpm db:seed:showcase</code> for sample data.
            </EmptyState>
          ))}
        <ul className="conversation-list">
          {items.map((c) => (
            <li key={c.id}>
              <NavLink to={href(c.id)} className="conversation-item">
                <span className="title">{c.title}</span>
                <span className="meta">
                  {c.messageCount} msg · <RelativeTime iso={c.updatedAt} />
                  {c.forkedFromConversationId && (
                    <span className="badge">fork</span>
                  )}
                  {!projectId && c.projectId && (
                    <span className="badge badge-project">
                      {projectName.get(c.projectId) ?? 'project'}
                    </span>
                  )}
                </span>
              </NavLink>
            </li>
          ))}
        </ul>
        <div ref={moreRef} className="list-footer muted small">
          {meta && items.length > 0 && (
            <span>
              {items.length} of {meta.total} · page {meta.page}/
              {meta.totalPages}
              {search && ' · by relevance'}
              {repeated > 0 && (
                <span
                  className="warn"
                  title="The list changed between two page loads (offset paging); shown once"
                >
                  {' '}
                  · {repeated} repeated across pages
                </span>
              )}
            </span>
          )}
          {list.hasNextPage && (
            <button
              className="link"
              disabled={list.isFetchingNextPage}
              onClick={() => void list.fetchNextPage()}
            >
              {list.isFetchingNextPage ? 'Loading…' : 'Load more'}
            </button>
          )}
        </div>
      </div>

      <ProjectManager />
    </aside>
  );
}
