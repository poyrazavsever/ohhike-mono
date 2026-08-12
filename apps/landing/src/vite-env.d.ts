/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_APP_SITE_URL?: string;
  readonly VITE_APP_URL?: string;
  readonly VITE_LANDING_SITE_URL?: string;
  readonly VITE_REPOSITORY_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

declare module "@ohhike/design-tokens/css";
