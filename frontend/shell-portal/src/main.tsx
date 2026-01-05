import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles.css';
import { registerPortalApps, startPortal } from './micro-apps';
import { initBridge } from './mqtt/bridge';
import { eventBus } from './event-bus';

registerPortalApps();
startPortal();
initBridge(eventBus);

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
