import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

export default defineConfig({
  // Жариялағанда: SITE_URL=https://... SITE_BASE=/astronomy-kz npm run build
  site: process.env.SITE_URL || 'http://localhost:4321',
  base: process.env.SITE_BASE || '/',
  trailingSlash: 'always',
  integrations: [
    starlight({
      title: 'Ғарышнама',
      description: 'Астрономияны қазақ тілінде үйренуге арналған ашық ресурс',
      locales: { root: { label: 'Қазақша', lang: 'kk' } },
      customCss: ['katex/dist/katex.min.css', './src/styles/site.css'],
      head: [{ tag: 'meta', attrs: { name: 'robots', content: 'noindex' } }], // жарияланғанша
      sidebar: [
        { label: 'Сабақтар', items: [
          { label: 'Барлық сабақ', slug: 'sabaqtar' },
          { label: 'Кеплер заңдары', slug: 'sabaqtar/kepler-zandary' },
        ] },
        { label: 'Терминдер сөздігі', link: '/sozdik/' },
        { label: 'Дереккөздер', slug: 'derekkozder' },
      ],
    }),
  ],
});
