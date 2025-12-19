import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
    plugins: [react()],
    server: {
        host: true,
        port: 3003,
        proxy: {
            '/api': {
                target: 'http://admin-backend:5003',
                changeOrigin: true
            }
        }
    }
});
