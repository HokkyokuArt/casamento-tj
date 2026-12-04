import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Lê os textos direto de ../src (o site), então a pasta de cima precisa estar liberada
export default defineConfig({
  plugins: [react()],
  // host: true deixa abrir pelo celular na mesma rede Wi-Fi (o endereço "Network" aparece no terminal)
  server: { port: 5180, host: true, fs: { allow: ['..'] } },
});
