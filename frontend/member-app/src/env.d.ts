/// <reference types="vite/client" />

declare interface ImportMetaEnv {
  readonly VITE_MEMBER_API?: string;
}

declare interface ImportMeta {
  readonly env: ImportMetaEnv;
}
