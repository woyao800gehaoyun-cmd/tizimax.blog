import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://tizimax.blog',
  trailingSlash: 'always',
  output: 'static',
  build: {
    format: 'directory',
  },
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/404'),
      changefreq: 'weekly',
      priority: 0.7,
      lastmod: new Date('2026-12-15'),
      serialize(item) {
        if (item.url === 'https://tizimax.blog/') {
          return { ...item, priority: 1.0, changefreq: 'daily' };
        }
        if (
          item.url.includes('/airports/') ||
          item.url.includes('/ranking/') ||
          item.url.includes('/articles/2026-2027-airport-recommendation/') ||
          item.url.includes('/articles/2026-2027-ladder-recommendation/')
        ) {
          return { ...item, priority: 0.9, changefreq: 'weekly' };
        }
        return item;
      },
    }),
  ],
  markdown: {
    shikiConfig: {
      theme: 'dracula',
      wrap: true,
    },
  },
});
