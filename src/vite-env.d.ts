/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE?: string
  readonly VITE_SIGNALR_HUB?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
