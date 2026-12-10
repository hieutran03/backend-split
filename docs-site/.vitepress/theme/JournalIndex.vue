<script setup lang="ts">
// Journal list with filters by PLAN section tag (W1, Nền tảng, …), review status and free text.
// Filters live in the URL (?dot=W1&status=cho-duyet&q=fork) so a filtered view can be linked.
import { computed, onMounted, ref, watch } from 'vue';
import { withBase } from 'vitepress';
import { data } from './journals.data';

type StatusFilter = '' | 'cho-duyet' | 'da-duyet';

const tag = ref('');
const status = ref<StatusFilter>('');
const q = ref('');

const byStatus = (s: StatusFilter) =>
  data.journals.filter(
    (j) => !s || (s === 'cho-duyet' ? j.waiting : !j.waiting),
  );
const tagCount = (t: string) =>
  byStatus(status.value).filter((j) => !t || j.tag === t).length;
const statusCount = (s: StatusFilter) =>
  byStatus(s).filter((j) => !tag.value || j.tag === tag.value).length;

const rows = computed(() => {
  const needle = q.value.trim().toLowerCase();
  return byStatus(status.value).filter(
    (j) =>
      (!tag.value || j.tag === tag.value) &&
      (!needle ||
        `${j.num} ${j.title} ${j.tasks}`.toLowerCase().includes(needle)),
  );
});

const STATUS: { value: StatusFilter; label: string }[] = [
  { value: '', label: 'Tất cả' },
  { value: 'cho-duyet', label: 'Chờ duyệt' },
  { value: 'da-duyet', label: 'Đã duyệt' },
];

onMounted(() => {
  const p = new URLSearchParams(location.search);
  const t = p.get('dot') ?? '';
  tag.value = data.tags.some((x) => x.tag === t) ? t : '';
  const s = p.get('status') ?? '';
  status.value = s === 'cho-duyet' || s === 'da-duyet' ? s : '';
  q.value = p.get('q') ?? '';
});

watch([tag, status, q], () => {
  const p = new URLSearchParams();
  if (tag.value) p.set('dot', tag.value);
  if (status.value) p.set('status', status.value);
  if (q.value.trim()) p.set('q', q.value.trim());
  const search = p.toString();
  history.replaceState(
    history.state,
    '',
    `${location.pathname}${search ? `?${search}` : ''}`,
  );
});

const link = (slug: string) => withBase(`/docs/journal/${slug}`);
const code = (s: string) =>
  s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/`([^`]+)`/g, '<code>$1</code>');
</script>

<template>
  <div class="journal-index">
    <div class="ji-filters">
      <div class="ji-row" role="group" aria-label="Lọc theo đợt">
        <span class="ji-label">Đợt</span>
        <button
          type="button"
          :class="['ji-chip', { active: !tag }]"
          @click="tag = ''"
        >
          Tất cả <span class="ji-n">{{ tagCount('') }}</span>
        </button>
        <button
          v-for="t in data.tags"
          :key="t.tag"
          type="button"
          :class="['ji-chip', { active: tag === t.tag }]"
          :title="t.label"
          :data-tag="t.tag"
          @click="tag = tag === t.tag ? '' : t.tag"
        >
          {{ t.tag }} <span class="ji-n">{{ tagCount(t.tag) }}</span>
        </button>
      </div>
      <div class="ji-row" role="group" aria-label="Lọc theo trạng thái">
        <span class="ji-label">Trạng thái</span>
        <button
          v-for="s in STATUS"
          :key="s.value"
          type="button"
          :class="['ji-chip', { active: status === s.value }]"
          :data-status="s.value || 'all'"
          @click="status = s.value"
        >
          {{ s.label }} <span class="ji-n">{{ statusCount(s.value) }}</span>
        </button>
      </div>
      <div class="ji-row">
        <span class="ji-label">Tìm</span>
        <input
          v-model="q"
          class="ji-search"
          type="search"
          placeholder="số, tên hoặc task (vd. fork, CONV-03)"
        />
      </div>
    </div>

    <p class="ji-summary">
      {{ rows.length }} / {{ data.journals.length }} nhật ký
      <template v-if="tag">
        · {{ data.tags.find((t) => t.tag === tag)?.label }}</template
      >
    </p>

    <table class="ji-table">
      <thead>
        <tr>
          <th>Nhật ký</th>
          <th>Task</th>
          <th>Đợt</th>
          <th>Trạng thái</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="j in rows" :key="j.num">
          <td>
            <a :href="link(j.slug)"
              >{{ j.num }} · <span v-html="code(j.title)"
            /></a>
          </td>
          <td class="ji-tasks">{{ j.tasks }}</td>
          <td>
            <button
              type="button"
              class="sb-tag ji-tag"
              :title="`Lọc: ${j.section}`"
              @click="tag = j.tag"
            >
              {{ j.tag }}
            </button>
          </td>
          <td>
            <span :class="['pp-chip', j.waiting ? 'st-r' : 'st-x']">{{
              j.waiting ? 'chờ duyệt' : 'đã duyệt'
            }}</span>
          </td>
        </tr>
        <tr v-if="!rows.length">
          <td colspan="4" class="ji-empty">Không có nhật ký nào khớp.</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
