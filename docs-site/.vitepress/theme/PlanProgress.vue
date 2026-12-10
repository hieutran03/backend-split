<script setup lang="ts">
import { computed } from 'vue';
import { withBase } from 'vitepress';
import { data, type PlanTask, type Status } from './plan.data';

const LABEL: Record<Status, string> = {
  x: 'đã duyệt',
  r: 'chờ duyệt',
  '~': 'đang làm',
  '!': 'bị chặn',
  ' ': 'chưa làm',
};
const ORDER: Status[] = ['x', 'r', '~', '!', ' '];

const groups = computed(() =>
  data.groups.map((g) => {
    const count = (s: Status) => g.tasks.filter((t) => t.status === s).length;
    return {
      ...g,
      counts: ORDER.map((s) => ({ s, n: count(s) })),
      total: g.tasks.length,
    };
  }),
);
const all = computed(() => data.groups.flatMap((g) => g.tasks));
const total = computed(() =>
  ORDER.map((s) => ({ s, n: all.value.filter((t) => t.status === s).length })),
);
const inFlight = computed(() =>
  all.value.filter((t) => t.status === '~' || t.status === '!'),
);

/** Review queue in PLAN order, grouped by journal so one journal is read once. */
const reviewQueue = computed(() => {
  const byJournal = new Map<string, PlanTask[]>();
  for (const t of all.value.filter((t) => t.status === 'r')) {
    const key = t.journal ?? `no-journal:${t.id}`;
    byJournal.set(key, [...(byJournal.get(key) ?? []), t]);
  }
  return [...byJournal.entries()]
    .map(([key, tasks]) => ({
      journal: key.startsWith('no-journal:') ? null : key,
      tasks,
    }))
    .sort((a, b) => (a.journal ?? '999').localeCompare(b.journal ?? '999'));
});
const pct = (n: number, of: number) => (of ? `${(n / of) * 100}%` : '0%');
const journalLink = (j: string) => withBase(`/docs/journal/${j}`);
</script>

<template>
  <div class="plan-progress">
    <p class="pp-meta">
      Đọc từ <a :href="withBase('/docs/PLAN')">docs/PLAN.md</a> lúc build · PLAN
      cập nhật lần cuối
      <strong>{{ data.updated }}</strong>
    </p>
    <p class="pp-where"><strong>Đang ở đâu:</strong> {{ data.where }}</p>

    <div class="pp-legend">
      <span
        v-for="c in total"
        :key="c.s"
        :class="['pp-chip', `st-${c.s === ' ' ? 'todo' : c.s}`]"
      >
        {{ LABEL[c.s] }}: {{ c.n }}
      </span>
    </div>

    <h2 id="theo-nhom">Theo nhóm việc</h2>
    <table class="pp-table">
      <thead>
        <tr>
          <th>Nhóm</th>
          <th>Tiến độ</th>
          <th>Duyệt</th>
          <th>Chờ duyệt</th>
          <th>Còn lại</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="g in groups" :key="g.title">
          <td>{{ g.title }}</td>
          <td class="pp-bar-cell">
            <div class="pp-bar" :title="`${g.total} việc`">
              <span
                v-for="c in g.counts.filter((c) => c.n)"
                :key="c.s"
                :class="`st-${c.s === ' ' ? 'todo' : c.s}`"
                :style="{ width: pct(c.n, g.total) }"
              />
            </div>
          </td>
          <td class="num">{{ g.counts[0].n }}</td>
          <td class="num">{{ g.counts[1].n }}</td>
          <td class="num">{{ g.total - g.counts[0].n - g.counts[1].n }}</td>
        </tr>
      </tbody>
    </table>

    <h2 id="hang-doi-duyet">Hàng đợi duyệt (theo thứ tự nhật ký)</h2>
    <p>
      Mỗi dòng là một nhật ký; đọc xong, duyệt các việc ghi bên cạnh. Cách
      duyệt: <a :href="withBase('/docs/huong-dan-doc')">hướng dẫn đọc</a>.
    </p>
    <ol class="pp-queue">
      <li v-for="q in reviewQueue" :key="q.journal ?? q.tasks[0].id">
        <a v-if="q.journal" :href="journalLink(q.journal)">{{ q.journal }}</a>
        <span v-else>(chưa có nhật ký)</span>
        <ul>
          <li v-for="t in q.tasks" :key="t.id">
            <code>{{ t.id }}</code> {{ t.title }}
          </li>
        </ul>
      </li>
    </ol>

    <template v-if="inFlight.length">
      <h2 id="dang-lam">Đang làm / bị chặn</h2>
      <ul>
        <li v-for="t in inFlight" :key="t.id">
          <code>{{ t.id }}</code> {{ t.title }} — {{ LABEL[t.status] }}
          {{ t.statusNote }}
        </li>
      </ul>
    </template>

    <h2 id="chi-tiet">Chi tiết từng nhóm</h2>
    <details v-for="g in groups" :key="g.title" class="pp-group">
      <summary>{{ g.title }} — {{ g.total }} việc</summary>
      <ul>
        <li v-for="t in g.tasks" :key="t.id">
          <span
            :class="['pp-chip', `st-${t.status === ' ' ? 'todo' : t.status}`]"
            >{{ LABEL[t.status] }}</span
          >
          <code>{{ t.id }}</code> {{ t.title }}
          <em v-if="t.statusNote">({{ t.statusNote }})</em>
          <a v-if="t.journal" :href="journalLink(t.journal)">nhật ký</a>
        </li>
      </ul>
    </details>
  </div>
</template>
