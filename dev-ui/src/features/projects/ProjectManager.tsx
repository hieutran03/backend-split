import { useState } from 'react';

import { ErrorBox } from '@/shared/ui/ErrorBox';
import { useProjectMutations, useProjects } from './hooks';

/** PJ1–PJ5 in a collapsible box: list, create, rename, soft-delete. */
export function ProjectManager() {
  const projects = useProjects();
  const { create, update, remove } = useProjectMutations();
  const [name, setName] = useState('');
  const error = projects.error ?? create.error ?? update.error ?? remove.error;

  return (
    <details className="project-manager">
      <summary>Projects ({projects.data?.length ?? 0})</summary>
      <form
        className="row"
        onSubmit={(e) => {
          e.preventDefault();
          create.mutate({ name }, { onSuccess: () => setName('') });
        }}
      >
        <input
          placeholder="New project name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <button type="submit" disabled={!name.trim()}>
          Add
        </button>
      </form>
      <ul className="plain">
        {(projects.data ?? []).map((project) => (
          <li key={project.id} className="row">
            <span className="grow">{project.name}</span>
            <button
              className="link"
              onClick={() => {
                const next = window.prompt('Rename project', project.name);
                if (next)
                  update.mutate({ id: project.id, body: { name: next } });
              }}
            >
              rename
            </button>
            <button
              className="link danger"
              onClick={() => {
                if (window.confirm(`Delete project "${project.name}"?`)) {
                  remove.mutate(project.id);
                }
              }}
            >
              delete
            </button>
          </li>
        ))}
      </ul>
      <ErrorBox error={error} />
    </details>
  );
}
