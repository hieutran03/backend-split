import type { Theme } from 'vitepress';
import DefaultTheme from 'vitepress/theme';
import PlanProgress from './PlanProgress.vue';
import SpecFrame from './SpecFrame.vue';
import './custom.css';

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component('PlanProgress', PlanProgress);
    app.component('SpecFrame', SpecFrame);
  },
} satisfies Theme;
