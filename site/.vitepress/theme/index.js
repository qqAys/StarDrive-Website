import Theme from 'vitepress/theme-without-fonts'
import Layout from './Layout.vue'
import Shot from './Shot.vue'
import Diagram from './Diagram.vue'
import './style.css'
export default {
  extends: Theme,
  Layout,
  enhanceApp({ app }) {
    app.component('Shot', Shot)
    app.component('Diagram', Diagram)
  },
}
