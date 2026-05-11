import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';
export default defineConfig({
    plugins: [react()],
    resolve: {
        alias: {
            '@': fileURLToPath(new URL('./src', import.meta.url)),
        },
    },
    build: {
        rollupOptions: {
            output: {
                manualChunks(id) {
                    if (!id.includes('node_modules')) {
                        return undefined;
                    }
                    if (id.includes('tesseract.js')) {
                        return 'ocr';
                    }
                    if (id.includes('react-leaflet') || id.includes('leaflet')) {
                        return 'maps';
                    }
                    if (id.includes('framer-motion')) {
                        return 'motion';
                    }
                    if (id.includes('react-dom') || id.includes('react')) {
                        return 'react-vendor';
                    }
                    return 'vendor';
                },
            },
        },
    },
});
