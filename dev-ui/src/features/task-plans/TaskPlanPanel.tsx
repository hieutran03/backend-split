import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

import { queryKeys } from '@/shared/api/query-keys';
import { ErrorBox } from '@/shared/ui/ErrorBox';
import { taskPlansApi, type TaskStatus } from './api';

const STATUSES: readonly TaskStatus[] = [
  'pending',
  'in_progress',
  'completed',
  'skipped',
];

/**
 * Task plan of a conversation: A42 progress, A37 list, A36 add, A39/A40 update,
 * A41 delete. Adding tasks moves the conversation's plan lifecycle, so the
 * conversation is refreshed too.
 */
export function TaskPlanPanel({ conversationId }: { conversationId: string }) {
  const client = useQueryClient();
  const [includeCompleted, setIncludeCompleted] = useState(true);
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
    onSuccess: async () => {
      setDraft('');
      await refresh();
    },
  });
  const change = useMutation({
    mutationFn: (input: { id: string; status: TaskStatus }) =>
      taskPlansApi.update(input.id, { status: input.status }),
    onSuccess: refresh,
  });
  const complete = useMutation({
    mutationFn: (id: string) => taskPlansApi.complete(id),
    onSuccess: refresh,
  });
  const remove = useMutation({
    mutationFn: (id: string) => taskPlansApi.remove(id),
    onSuccess: refresh,
  });

  const s = status.data;
  return (
    <aside className="task-panel card">
      <h3>Task plan</h3>
      {s && (
        <>
          <progress max={100} value={s.progressPercentage} />
          <p className="small muted">
            {s.progressPercentage}% · lifecycle {s.planLifecycle ?? '—'} ·{' '}
            {s.completedTasks}/{s.totalTasks} done, {s.inProgressTasks} in
            progress, {s.skippedTasks} skipped
            {s.nextTask && ` · next: ${s.nextTask.description}`}
          </p>
        </>
      )}
      <label className="inline small">
        <input
          type="checkbox"
          checked={includeCompleted}
          onChange={(e) => setIncludeCompleted(e.target.checked)}
        />
        include completed
      </label>
      <ol className="tasks">
        {(tasks.data ?? []).map((task) => (
          <li key={task.id} className={`task task-${task.status}`}>
            <span className="grow">{task.description}</span>
            <select
              value={task.status}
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
            <button className="link" onClick={() => complete.mutate(task.id)}>
              complete
            </button>
            <button
              className="link danger"
              onClick={() => remove.mutate(task.id)}
            >
              delete
            </button>
          </li>
        ))}
      </ol>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          add.mutate(draft.split('\n').filter((line) => line.trim()));
        }}
      >
        <textarea
          rows={3}
          placeholder="One task per line"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
        />
        <button type="submit" disabled={!draft.trim() || add.isPending}>
          Add tasks
        </button>
      </form>
      <ErrorBox
        error={
          status.error ??
          tasks.error ??
          add.error ??
          change.error ??
          complete.error ??
          remove.error
        }
      />
    </aside>
  );
}
