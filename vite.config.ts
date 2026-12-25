import { execFileSync } from 'node:child_process';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';
import { fillPage, llmsText, sitemap } from './src/seo';

const now = new Date();

/** The day of the last commit, so a rebuild alone doesn't claim a change. */
function lastModified() {
  try {
    return execFileSync('git', ['log', '-1', '--format=%cs'], { encoding: 'utf8' }).trim();
  } catch {
    return now.toISOString().slice(0, 10);
  }
}

/** Fills in the page's metadata and writes llms.txt and sitemap.xml. */
function seo(): Plugin {
  const modified = lastModified();
  return {
    name: 'seo',
    transformIndexHtml: { order: 'pre', handler: (html) => fillPage(html, modified) },
    generateBundle() {
      if (this.environment.name !== 'client') return;
      this.emitFile({ type: 'asset', fileName: 'llms.txt', source: llmsText() });
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemap(modified) });
    },
  };
}

export default defineConfig({
  base: '/',
  define: {
    __BUILD_MONTH__: JSON.stringify([now.getFullYear(), now.getMonth() + 1]),
  },
  plugins: [
    react({
      babel: {
        plugins: [['babel-plugin-react-compiler', { target: '19' }]],
      },
    }),
    seo(),
  ],
});
