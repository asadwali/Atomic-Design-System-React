import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';
import { fileURLToPath } from 'node:url';

const dirname = path.dirname(fileURLToPath(import.meta.url));

// Runtime dependencies and peers stay as imports (never bundled), including
// their sub-paths such as `@heroicons/react/24/solid` or `react/jsx-runtime`.
const EXTERNAL = /^(react|react-dom|@radix-ui\/[^/]+|@tanstack\/react-table|@heroicons\/react|chrono-node|class-variance-authority|clsx|date-fns|date-fns-tz|lucide-react|react-day-picker|tailwind-merge)(\/|$)/;

// Library build config: one output file per source module (ESM + CJS), so
// bundlers can tree-shake unused components. Separate from vite.config.js,
// which remains the demo-app build.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(dirname, './src')
    }
  },
  publicDir: false,
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    cssCodeSplit: false,
    sourcemap: true,
    lib: {
      entry: path.resolve(dirname, 'src/index.js'),
      formats: ['es', 'cjs'],
      cssFileName: 'style'
    },
    rollupOptions: {
      external: (id) => EXTERNAL.test(id),
      output: [
        {
          format: 'es',
          dir: 'dist',
          // Every module is a client boundary for React Server Components
          // frameworks (Next.js App Router etc). `banner` keeps sourcemaps aligned.
          banner: '"use client";',
          preserveModules: true,
          preserveModulesRoot: 'src',
          entryFileNames: 'esm/[name].mjs',
          chunkFileNames: 'esm/[name].mjs',
          assetFileNames: '[name][extname]'
        },
        {
          format: 'cjs',
          dir: 'dist',
          // Every module is a client boundary for React Server Components
          // frameworks (Next.js App Router etc). `banner` keeps sourcemaps aligned.
          banner: '"use client";',
          preserveModules: true,
          preserveModulesRoot: 'src',
          entryFileNames: 'cjs/[name].cjs',
          chunkFileNames: 'cjs/[name].cjs',
          exports: 'named',
          assetFileNames: '[name][extname]'
        }
      ]
    }
  }
});
