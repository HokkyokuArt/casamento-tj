/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_APP_NAME?: string;
  readonly VITE_WEDDING_DATE?: string;
  readonly VITE_GOOGLE_APPS_SCRIPT_URL?: string;
  readonly VITE_MAX_FILE_SIZE_MB?: string;
  readonly VITE_MAX_FILES_PER_UPLOAD?: string;
  readonly VITE_PIX_KEY?: string;
  readonly VITE_PIX_HOLDER_NAME?: string;
  readonly VITE_PIX_CITY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
