import type { PortalEventBus } from '../event-bus';

let socket: WebSocket | null = null;

export const initBridge = (bus: PortalEventBus) => {
  const endpoint = import.meta.env.VITE_MQTT_WS ?? 'ws://localhost:15675/ws';

  if (socket) {
    return;
  }

  try {
    socket = new WebSocket(endpoint);
    socket.onopen = () => console.info('[portal] MQTT bridge connected');
    socket.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data);
        if (payload?.topic === 'transaction/committed') {
          bus.publish('transaction', payload.data);
        }
      } catch (error) {
        console.warn('[portal] failed to parse MQTT payload', error);
      }
    };
    socket.onclose = () => {
      console.warn('[portal] MQTT bridge closed');
      socket = null;
    };
  } catch (error) {
    console.error('[portal] unable to connect MQTT bridge', error);
  }
};
