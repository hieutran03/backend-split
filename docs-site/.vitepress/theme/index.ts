import type { Theme } from 'vitepress';
import DefaultTheme from 'vitepress/theme';
import JournalIndex from './JournalIndex.vue';
import PlanProgress from './PlanProgress.vue';
import SpecFrame from './SpecFrame.vue';
import './custom.css';

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component('JournalIndex', JournalIndex);
    app.component('PlanProgress', PlanProgress);
    app.component('SpecFrame', SpecFrame);
  },
} satisfies Theme;
