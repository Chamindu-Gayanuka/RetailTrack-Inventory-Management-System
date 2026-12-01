import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({
    plugins: [react()],
    // Dev and preview servers listen on localhost only (matching the npm scripts), and allowedHosts stays
    // at Vite's default so other sites cannot reach them through DNS rebinding.
    server: {
        port: 5173,
    },
    preview: {
        port: 4173,
    },
    build: {
        chunkSizeWarningLimit: 700,
        rollupOptions: {
            output: {
                manualChunks: {
                    'pdf-engine': ['jspdf', 'jspdf-autotable'],
                },
            },
        },
    },
});