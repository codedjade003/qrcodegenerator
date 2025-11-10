// vite.config.js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';
import tailwindcss from '@tailwindcss/vite'; // <--- NEW IMPORT

export default defineConfig({
  plugins: [
    react(), 
    tailwindcss(), // <--- NEW PLUGIN
  ],
});