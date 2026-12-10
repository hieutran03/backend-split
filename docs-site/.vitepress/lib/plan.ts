// Parses the status tables of docs/PLAN.md. Shared by the progress page loader and the sidebar,
// so both group tasks the same way. PLAN.md stays the only source; this file only reads it.

export type Status = 'x' | 'r' | '~' | '!' | ' ';

export interface PlanTask {
  id: string;
  title: string;
  status: Status;
  statusNote: string;
  journal: string | null;
}

export interface PlanGroup {
  title: string;
  tasks: PlanTask[];
}

export interface PlanData {
  updated: string;
  where: string;
  groups: PlanGroup[];
}

export function parsePlan(md: string): PlanData {
  const groups: PlanGroup[] = [];
  let current: PlanGroup | null = null;
  for (const line of md.split('\n')) {
    const h2 = /^##\s+(.+)$/.exec(line);
    if (h2) {
      current = { title: h2[1]!.trim(), tasks: [] };
      groups.push(current);
      continue;
    }
    if (!current || !line.startsWith('|')) continue;
    const cells = line
      .split('|')
      .slice(1, -1)
      .map((c) => c.trim());
    const id = cells[0] ?? '';
    const last = cells[cells.length - 1] ?? '';
    const st = /^\[([ xr~!])\]\s*(.*)$/.exec(last);
    if (!/^[A-Z]+-\d+$/.test(id) || !st) continue;
    const task = cells[1] ?? '';
    current.tasks.push({
      id,
      title: plain(task),
      status: st[1] as Status,
      statusNote: st[2] ?? '',
      journal: /\(journal\/(\d{3}-[^)#]+)\.md/.exec(task)?.[1] ?? null,
    });
  }
  return {
    updated: /\*\*Cập nhật lần cuối:\*\*\s*(.+)/.exec(md)?.[1]?.trim() ?? '',
    where: plain(
      (/\*\*Đang ở đâu:\*\*\s*([\s\S]+?)\n\s*\n/.exec(md)?.[1] ?? '').replace(
        /\s*\n\s*/g,
        ' ',
      ),
    ),
    groups: groups.filter((g) => g.tasks.length > 0),
  };
}

/** Markdown inline -> plain text: drop links to journals, keep link text, unwrap code and bold. */
function plain(s: string): string {
  return s
    .replace(/\s*—\s*\[nhật ký[^\]]*\]\([^)]*\)(\s*v[\d.]+)?/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/~~([^~]+)~~/g, '$1')
    .trim();
}
