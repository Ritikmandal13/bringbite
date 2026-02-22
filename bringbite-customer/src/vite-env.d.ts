/// <reference types="vite/client" />

interface ImportMetaEnv {
    readonly VITE_RESTAURANT_URL: string;
    readonly VITE_DELIVERY_URL: string;
}

interface ImportMeta {
    readonly env: ImportMetaEnv;
}
