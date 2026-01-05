import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles.css';

export interface MicroAppProps {
  baseUrl?: string;
  eventBus?: { publish: (topic: string, data: unknown) => void; select: (topic: string) => unknown };
  container?: HTMLElement;
}

declare global {
  interface Window {
    __POWERED_BY_QIANKUN__?: boolean;
  }
}

let root: ReactDOM.Root | null = null;

function render(props: MicroAppProps = {}) {
  const container = props.container?.querySelector('#root') ?? document.getElementById('root');
  if (!container) {
    throw new Error('member-app root not found');
  }

  root = ReactDOM.createRoot(container);
  root.render(
    <React.StrictMode>
      <App baseUrl={props.baseUrl} eventBus={props.eventBus} />
    </React.StrictMode>
  );
}

export async function bootstrap() {
  console.info('[member-app] bootstrap');
}

export async function mount(props: MicroAppProps) {
  render(props);
}

export async function unmount() {
  root?.unmount();
  root = null;
}

if (!window.__POWERED_BY_QIANKUN__) {
  render();
}
