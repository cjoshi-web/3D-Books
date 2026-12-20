import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

function copyStandaloneDir(srcDir: string, destDir: string) {
  if (fs.existsSync(srcDir)) {
    fs.cpSync(srcDir, destDir, {recursive: true, force: true});
  }
}

export default defineConfig(() => {
  return {
    base: './',
    plugins: [
      react(),
      tailwindcss(),
      // Copies standalone modular assets into dist/ so both Vite builds and
      // direct GitHub Pages hosting resolve identical relative "./" paths.
      {
        name: 'copy-standalone-book-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) return;
          const distDir = path.resolve(__dirname, 'dist');
          if (!fs.existsSync(distDir)) return;
          copyStandaloneDir(path.resolve(__dirname, 'src/assets'), path.resolve(distDir, 'src/assets'));
          copyStandaloneDir(path.resolve(__dirname, 'assets'), path.resolve(distDir, 'assets'));
          copyStandaloneDir(path.resolve(__dirname, 'css'), path.resolve(distDir, 'css'));
          copyStandaloneDir(path.resolve(__dirname, 'js'), path.resolve(distDir, 'js'));
          copyStandaloneDir(path.resolve(__dirname, 'content'), path.resolve(distDir, 'content'));
          for (const file of ['manifest.json', 'sw.js', 'README.md']) {
            const srcFile = path.resolve(__dirname, file);
            if (fs.existsSync(srcFile)) {
              fs.cpSync(srcFile, path.resolve(distDir, file), {force: true});
            }
          }
        },
      },
    ],
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
