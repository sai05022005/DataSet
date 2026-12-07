import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'STOCKROOM_');
  const target = env.STOCKROOM_API_TARGET || 'http://127.0.0.1:3000';
  const proxy = { '/api': target, '/api-docs': target };

  return {
    esbuild: { jsx: 'automatic' },
    server: { proxy },
    preview: { proxy },
  };
});
