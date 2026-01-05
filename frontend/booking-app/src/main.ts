import { createApp, type App as VueApp } from 'vue';
import App from './App.vue';
import { createPinia } from 'pinia';
import { createBookingRouter } from './router';
import './styles.css';

declare global {
  interface Window {
    __POWERED_BY_QIANKUN__?: boolean;
  }
}

let app: VueApp | null = null;

interface MicroProps {
  baseUrl?: string;
  eventBus?: { publish?: (topic: string, data: unknown) => void };
  container?: Element;
}

function render(props: MicroProps = {}) {
  const pinia = createPinia();
  const router = createBookingRouter('/booking');
  app = createApp(App, { baseUrl: props.baseUrl, eventBus: props.eventBus });
  app.use(pinia).use(router);
  app.mount(props.container ? props.container.querySelector('#app') ?? '#app' : '#app');
}

export async function bootstrap() {
  console.info('[booking-app] bootstrap');
}

export async function mount(props: MicroProps) {
  render(props);
}

export async function unmount() {
  app?.unmount();
  app = null;
}

if (!window.__POWERED_BY_QIANKUN__) {
  render();
}
