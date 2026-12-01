import { useState } from 'react';

import {
  isBoolean,
  usePersistentState,
} from '@/shared/hooks/use-persistent-state';
import { confirmAction } from '@/shared/ui/confirm-store';
import { ErrorBox } from '@/shared/ui/ErrorBox';
import { InlineEdit } from '@/shared/ui/InlineEdit';
import { EmptyState } from '@/shared/ui/States';
import { useProjectMutations, useProjects } from './hooks';

/** PJ1–PJ5 in a collapsible box: list, create, rename (click the name), soft-delete. */
export function ProjectManager() {
  const projects = useProjects();
  const { create, update, remove } = useProjectMutations();
  const [name, setName] = useState('');
  const [open, setOpen] = usePersistentState('projects.open', false, isBoolean);

  async function deleteProject(id: string, projectName: string) {
    const ok = await confirmAction({
      title: 'Delete this project?',
      body: `“${projectName}” is soft-deleted (PJ5). Its conversations stay, without a project.`,
      confirmLabel: 'Delete project',
      danger: true,
    });
    if (ok) remove.mutate(id);
  }

  return (
    <details
      className="project-manager"
      open={open}
      onToggle={(e) => setOpen(e.currentTarget.open)}
    >
      <summary>Projects ({projects.data?.length ?? 0})</summary>
      <form
        className="row"
        onSubmit={(e) => {
          e.preventDefault();
          if (name.trim()) {
            create.mutate(
              { name: name.trim() },
              { onSuccess: () => setName('') },
            );
          }
        }}
      >
        <input
          className="grow"
          placeholder="New project name"
          aria-label="New project name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <button type="submit" disabled={!name.trim() || create.isPending}>
          Add
        </button>
      </form>
      <ErrorBox
        error={projects.error}
        onRetry={() => void projects.refetch()}
      />
      {projects.data?.length === 0 && <EmptyState>No projects yet.</EmptyState>}
      <ul className="plain project-list">
        {(projects.data ?? []).map((project) => (
          <li key={project.id} className="row">
            <span className="grow">
              <InlineEdit
                value={project.name}
                label="Project name"
                onSave={(next) =>
                  update.mutate({ id: project.id, body: { name: next } })
                }
              />
            </span>
            <button
              className="icon-button danger"
              title={`Delete project “${project.name}”`}
              aria-label={`Delete project ${project.name}`}
              onClick={() => void deleteProject(project.id, project.name)}
            >
              🗑
            </button>
          </li>
        ))}
      </ul>
    </details>
  );
}
