import { useProjects } from './hooks';

/** A `<select>` of my projects. `null` = no project. */
export function ProjectPicker({
  value,
  onChange,
  noneLabel,
  disabled,
}: {
  value: string | null;
  onChange: (projectId: string | null) => void;
  noneLabel: string;
  disabled?: boolean;
}) {
  const projects = useProjects();
  return (
    <select
      value={value ?? ''}
      aria-label="Project"
      disabled={disabled || projects.isLoading}
      onChange={(e) => onChange(e.target.value || null)}
    >
      <option value="">{noneLabel}</option>
      {(projects.data ?? []).map((project) => (
        <option key={project.id} value={project.id}>
          {project.name}
        </option>
      ))}
    </select>
  );
}
