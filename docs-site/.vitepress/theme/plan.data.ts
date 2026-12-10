// Build-time loader: turns the status tables of docs/PLAN.md into data for the progress page.
// PLAN.md stays the only source; this file only reads it.
import { readFileSync } from 'node:fs';
import { defineLoader } from 'vitepress';
import { parsePlan, type PlanData } from '../lib/plan';

export type { PlanData, PlanGroup, PlanTask, Status } from '../lib/plan';

declare const data: PlanData;
export { data };

const PLAN = '../../../docs/PLAN.md';

export default defineLoader({
  watch: [PLAN],
  load([file]): PlanData {
    return parsePlan(readFileSync(file!, 'utf8'));
  },
});
