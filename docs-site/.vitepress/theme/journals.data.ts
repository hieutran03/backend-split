// Build-time loader for the journal filter page (/nhat-ky). Same list as the sidebar (lib/journals.ts).
import { dirname, resolve } from 'node:path';
import { defineLoader } from 'vitepress';
import { readJournals, type JournalList } from '../lib/journals';

export type { JournalInfo, JournalList, JournalTag } from '../lib/journals';

declare const data: JournalList;
export { data };

const PLAN = '../../../docs/PLAN.md';

export default defineLoader({
  watch: ['../../../docs/journal/*.md', PLAN],
  load(files): JournalList {
    const plan = files.find((f) => /[\\/]docs[\\/]PLAN\.md$/.test(f));
    if (!plan) throw new Error('journals.data: docs/PLAN.md not found');
    return readJournals(resolve(dirname(plan), '..'));
  },
});
