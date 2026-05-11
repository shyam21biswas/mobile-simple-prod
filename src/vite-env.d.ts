/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_LLM_EXTRACTION_ENDPOINT?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
