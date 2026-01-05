/// <reference types="vite/client" />

declare interface ImportMetaEnv {
  readonly VITE_API_BASE?: string;
  readonly VITE_MQTT_WS?: string;
  readonly VITE_MEMBER_ENTRY?: string;
  readonly VITE_BOOKING_ENTRY?: string;
  readonly VITE_ACCOUNTING_ENTRY?: string;
}

declare interface ImportMeta {
  readonly env: ImportMetaEnv;
}
