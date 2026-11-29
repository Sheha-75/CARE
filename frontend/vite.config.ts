import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: { port: 5173 },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          // Core React runtime
          'vendor-react': ['react', 'react-dom', 'react-router-dom'],
          // MUI core + emotion
          'vendor-mui': ['@mui/material', '@emotion/react', '@emotion/styled'],
          // MUI icons (large package)
          'vendor-mui-icons': ['@mui/icons-material'],
          // Animation library
          'vendor-motion': ['framer-motion'],
          // Utilities
          'vendor-utils': ['axios', 'jwt-decode'],
        },
      },
    },
    // Raise warning threshold since we're now properly chunked
    chunkSizeWarningLimit: 600,
  },
});
