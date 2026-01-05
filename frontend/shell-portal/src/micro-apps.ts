import type { RegistrableApp } from 'qiankun';
import { registerMicroApps, start } from 'qiankun';
import { eventBus } from './event-bus';

const API_BASE = import.meta.env.VITE_API_BASE ?? 'http://localhost:8080';
const MQTT_WS = import.meta.env.VITE_MQTT_WS ?? 'ws://localhost:15675/ws';

const apps: RegistrableApp<any>[] = [
  {
    name: 'member-app',
    entry: import.meta.env.VITE_MEMBER_ENTRY ?? 'http://localhost:4173',
    container: '#micro-member',
    activeRule: '/member',
    props: {
      baseUrl: API_BASE,
      mqttGateway: MQTT_WS,
      eventBus
    }
  },
  {
    name: 'booking-app',
    entry: import.meta.env.VITE_BOOKING_ENTRY ?? 'http://localhost:4174',
    container: '#micro-booking',
    activeRule: '/booking',
    props: {
      baseUrl: API_BASE,
      mqttGateway: MQTT_WS,
      eventBus
    }
  },
  {
    name: 'accounting-app',
    entry: import.meta.env.VITE_ACCOUNTING_ENTRY ?? 'http://localhost:4175',
    container: '#micro-accounting',
    activeRule: '/accounting',
    props: {
      baseUrl: API_BASE,
      mqttGateway: MQTT_WS,
      eventBus
    }
  }
];

export const registerPortalApps = () => {
  registerMicroApps(apps, {
    beforeLoad: [(app) => console.info(`[portal] loading ${app.name}`)],
    afterMount: [(app) => console.info(`[portal] mounted ${app.name}`)],
    afterUnmount: [(app) => console.info(`[portal] unmounted ${app.name}`)]
  });
};

export const startPortal = () => {
  start({
    sandbox: {
      strictStyleIsolation: true,
      experimentalStyleIsolation: true
    },
    prefetch: 'all'
  });
};
