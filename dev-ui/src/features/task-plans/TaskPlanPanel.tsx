import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

import { queryKeys } from '@/shared/api/query-keys';
import {
  isBoolean,
  usePersistentState,
} from '@/shared/hooks/use-persistent-state';
import { confirmAction } from '@/shared/ui/confirm-store';
import { ErrorBox } from '@/shared/ui/ErrorBox';
import { EmptyState, Skeleton } from '@/shared/ui/States';
import { taskPlansApi, type TaskStatus } from './api';

const STATUSES: readonly TaskStatus[] = [
  'pending',
  'in_progress',
  'completed',
  'skipped',
];

/**
 * Task plan of a conversation: A42 progress, A37 list, A36 add, A39 status change,
 * A40 complete (the checkbox), A41 delete. Adding tasks moves the conversation's
 * plan lifecycle, so the conversation is refreshed too.
 */
export function TaskPlanPanel({ conversationId }: { conversationId: string }) {
  const client = useQueryClient();
  const [includeCompleted, setIncludeCompleted] = usePersistentState(
    'tasks.includeCompleted',
    true,
    isBoolean,
  );
  const [draft, setDraft] = useState('');
  const key = queryKeys.taskPlans(conversationId);

  const status = useQuery({
    queryKey: [...key, 'status'],
    queryFn: async () => (await taskPlansApi.status(conversationId)).data,
  });
  const tasks = useQuery({
    queryKey: [...key, 'list', includeCompleted],
    queryFn: async () =>
      (await taskPlansApi.list(conversationId, includeCompleted)).data,
  });
  const refresh = () =>
    Promise.all([
      client.invalidateQueries({ queryKey: key }),
      client.invalidateQueries({ queryKey: queryKeys.conversations }),
    ]);
  const add = useMutation({
    mutationFn: (taskDescriptions: string[]) =>
      taskPlansApi.add(conversationId, { taskDescriptions }),
    meta: { action: 'Add tasks' },
    onSuccess: async () => {
      setDraft('');
      await refresh();
    },
  });
  const change = useMutation({
    mutationFn: (input: { id: string; status: TaskStatus }) =>
      taskPlansApi.update(input.id, { status: input.status }),
    meta: { action: 'Change task status' },
    onSuccess: refresh,
  });
  const complete = useMutation({
    mutationFn: (id: string) => taskPlansApi.complete(id),
    meta: { action: 'Complete task' },
    onSuccess: refresh,
  });
  const remove = useMutation({
    mutationFn: (id: string) => taskPlansApi.remove(id),
    meta: { action: 'Delete task', successMessage: 'Task deleted' },
    onSuccess: refresh,
  });

  const lines = draft.split('\n').filter((line) => line.trim());
  const submit = () => {
    if (lines.length > 0 && !add.isPending) add.mutate(lines);
  };
  const busyId =
    (change.isPending && change.variables?.id) ||
    (complete.isPending && complete.variables) ||
    (remove.isPending && remove.variables) ||
    null;
  // While a call runs (until the list is refetched), show the status being sent,
  // so the checkbox and the select react on the click, not a round trip later.
  const shownStatus = (task: { id: string; status: TaskStatus }): TaskStatus =>
    complete.isPending && complete.variables === task.id
      ? 'completed'
      : change.isPending && change.variables?.id === task.id
        ? change.variables.status
        : task.status;

  async function deleteTask(id: string, description: string) {
    const ok = await confirmAction({
      title: 'Delete this task?',
      body: `“${description}” is deleted for good (A41, hard delete).`,
      confirmLabel: 'Delete task',
      danger: true,
    });
    if (ok) remove.mutate(id);
  }

  const s = status.data;
  return (
    <aside className="task-panel">
      <h3>Task plan</h3>
      <ErrorBox error={status.error} onRetry={() => void status.refetch()} />
      {s && (
        <div className="task-progress">
          <div
            className="progress"
            role="progressbar"
            aria-valuenow={s.progressPercentage}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <span style={{ width: `${s.progressPercentage}%` }} />
          </div>
          <p className="small muted">
            <b>{s.progressPercentage}%</b> · {s.completedTasks}/{s.totalTasks}{' '}
            done · {s.inProgressTasks} in progress · {s.skippedTasks} skipped
            <br />
            lifecycle <code>{s.planLifecycle ?? '—'}</code>
            {s.nextTask && (
              <>
                <br />
                next: {s.nextTask.description}
              </>
            )}
          </p>
        </div>
      )}

      <label className="inline small">
        <input
          type="checkbox"
          checked={includeCompleted}
          onChange={(e) => setIncludeCompleted(e.target.checked)}
        />
        show completed and skipped
      </label>

      {tasks.isLoading && <Skeleton lines={3} />}
      <ErrorBox error={tasks.error} onRetry={() => void tasks.refetch()} />
      {tasks.data?.length === 0 && (
        <EmptyState>
          No tasks{includeCompleted ? '' : ' left'}. Add some below.
        </EmptyState>
      )}
      <ol className="tasks">
        {(tasks.data ?? []).map((task) => {
          const shown = shownStatus(task);
          return (
            <li
              key={task.id}
              className={`task task-${shown}${busyId === task.id ? ' busy' : ''}`}
            >
              <input
                type="checkbox"
                checked={shown === 'completed'}
                disabled={busyId === task.id}
                title={
                  shown === 'completed'
                    ? 'Back to pending (A39)'
                    : 'Complete (A40)'
                }
                aria-label={`Complete “${task.description}”`}
                onChange={(e) =>
                  e.target.checked
                    ? complete.mutate(task.id)
                    : change.mutate({ id: task.id, status: 'pending' })
                }
              />
              <span className="grow task-text">{task.description}</span>
              <select
                value={shown}
                disabled={busyId === task.id}
                aria-label="Task status (A39)"
                onChange={(e) =>
                  change.mutate({
                    id: task.id,
                    status: e.target.value as TaskStatus,
                  })
                }
              >
                {STATUSES.map((value) => (
                  <option key={value}>{value}</option>
                ))}
              </select>
              <button
                className="icon-button danger"
                disabled={busyId === task.id}
                title="Delete (A41)"
                aria-label={`Delete “${task.description}”`}
                onClick={() => void deleteTask(task.id, task.description)}
              >
                🗑
              </button>
            </li>
          );
        })}
      </ol>

      <form
        className="task-add"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <textarea
          rows={3}
          placeholder="One task per line"
          aria-label="New tasks, one per line"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
              e.preventDefault();
              submit();
            }
          }}
        />
        <div className="row small">
          <button
            type="submit"
            className="primary"
            disabled={lines.length === 0 || add.isPending}
          >
            {add.isPending
              ? 'Adding…'
              : `Add ${lines.length || ''} task${lines.length === 1 ? '' : 's'}`}
          </button>
          <span className="muted">Ctrl+Enter</span>
        </div>
      </form>
    </aside>
  );
}
