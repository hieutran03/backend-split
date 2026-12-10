<script setup lang="ts">
// Shows the spec artifact copy (docs/spec/*.html) full-screen under the site nav.
// The page hash and the frame hash follow each other, so /spec#database opens that section
// and a section picked inside the spec can be copied from the address bar.
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { withBase } from 'vitepress';

const RAW = withBase('/raw/chatbot-backend-split.html');
const frame = ref<HTMLIFrameElement | null>(null);
const src = ref('');

function frameWindow(): Window | null {
  return frame.value?.contentWindow ?? null;
}

function pushHashToFrame() {
  const w = frameWindow();
  if (w && location.hash && w.location.hash !== location.hash)
    w.location.hash = location.hash;
}

function onFrameLoad() {
  const w = frameWindow();
  if (!w) return;
  w.addEventListener('hashchange', () => {
    if (w.location.hash !== location.hash) {
      history.replaceState(
        history.state,
        '',
        `${location.pathname}${w.location.hash}`,
      );
    }
  });
}

onMounted(() => {
  src.value = RAW + location.hash;
  window.addEventListener('hashchange', pushHashToFrame);
});
onBeforeUnmount(() =>
  window.removeEventListener('hashchange', pushHashToFrame),
);
</script>

<template>
  <iframe
    v-if="src"
    ref="frame"
    class="spec-frame"
    :src="src"
    title="Spec: Chatbot Backend Split (bản sao trong repo)"
    @load="onFrameLoad"
  />
</template>
