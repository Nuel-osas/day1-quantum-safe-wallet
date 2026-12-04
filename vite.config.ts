import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// No server code: the browser talks to Sui and the faucet directly.
export default defineConfig({ plugins: [react()], server: { port: 5292, strictPort: true } });
