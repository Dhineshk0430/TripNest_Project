import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { spawn } from 'node:child_process'
import http from 'node:http'

function ensureBackendServer(httpServer) {
  const checkReq = http.get('http://localhost:5000/api/health', () => {
    // Backend is already running
  });
  checkReq.on('error', () => {
    console.log('⚡ Starting TripNest Express backend server on port 5000...');
    const backend = spawn('node', ['server/index.js'], {
      stdio: 'inherit',
      shell: true
    });
    httpServer?.on('close', () => {
      try {
        backend.kill();
      } catch {}
    });
  });
}

function autoBackendPlugin() {
  return {
    name: 'auto-backend-server',
    configureServer(server) {
      ensureBackendServer(server.httpServer);
    },
    configurePreviewServer(server) {
      ensureBackendServer(server.httpServer);
    }
  };
}

const apiProxy = {
  '/api': {
    target: 'http://localhost:5000',
    changeOrigin: true
  },
  '/socket.io': {
    target: 'http://localhost:5000',
    ws: true
  }
};

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), autoBackendPlugin()],
  resolve: {
    dedupe: ['react', 'react-dom', 'react-router-dom'],
  },
  server: {
    port: 5173,
    proxy: apiProxy
  },
  preview: {
    port: 4173,
    proxy: apiProxy
  }
})
