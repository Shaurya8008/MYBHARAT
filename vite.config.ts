import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'sanjeevani-local-api',
      async configureServer(server) {
        const { createApi } = await import('./server/api.mjs');
        const { databaseOptions, openDatabase } = await import('./server/database.mjs');
        const database = openDatabase(databaseOptions(server.config.root));
        server.middlewares.use(createApi(database, { demoLogin: !process.env.PILOT_PASSWORD }));
        server.httpServer?.once('close', () => void database.then((connection) => connection.close()));
      },
    },
  ],
  resolve: { alias: { '@': path.resolve(__dirname, './src') } },
  server: { port: 3000 },
});
