/**
 * Post-build SEO step for the CRA single-page app.
 *
 * Crawlers and AI answer engines often don't run JavaScript, so for every public
 * marketing route this writes a static HTML file (build/<route>.html) with its own
 * title, description, canonical, Open Graph tags, JSON-LD and a readable summary of
 * the page inside #root. React replaces that summary as soon as it mounts.
 * Also writes build/sitemap.xml. Content comes from src/seo/pages.json, the same
 * file the app uses for its FAQ section and client-side meta tags.
 */
const fs = require('fs');
const path = require('path');
const SEO = require('../src/seo/pages.json');

const BUILD = path.join(__dirname, '..', 'build');
const template = fs.readFileSync(path.join(BUILD, 'index.html'), 'utf8');
const today = new Date().toISOString().slice(0, 10);
const OG_IMAGE = `${SEO.site}/og-image.jpg`;

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const urlFor = (route) => (route === '/' ? `${SEO.site}/` : `${SEO.site}${route}`);

const PERSON = {
  '@type': 'Person',
  '@id': 'https://abdullahmalik.work/#person',
  name: 'Abdullah Malik',
  url: 'https://abdullahmalik.work',
  jobTitle: 'Full-stack and AI developer',
  sameAs: ['https://github.com/MalikAbdullahhh', 'https://www.linkedin.com/in/abdullahmalik7/'],
};
const ORG = {
  '@type': 'Organization',
  '@id': 'https://www.fluxwright.co/#organization',
  name: 'Fluxwright',
  alternateName: ['Flux Wright', 'FluxWright', 'Flux Write'],
  url: 'https://www.fluxwright.co',
  sameAs: [
    'https://www.linkedin.com/company/fluxwright',
    'https://x.com/fluxwright',
    'https://github.com/fluxwright',
    'https://dribbble.com/fluxwright',
  ],
};

function jsonLd(route, page) {
  const url = urlFor(route);
  const graph = [
    PERSON,
    ORG,
    {
      '@type': 'WebSite',
      '@id': `${SEO.site}/#website`,
      url: `${SEO.site}/`,
      name: 'FER — Facial Emotion Recognition',
      inLanguage: 'en',
      author: { '@id': PERSON['@id'] },
      publisher: { '@id': ORG['@id'] },
    },
  ];
  if (route === '/') {
    graph.push(
      {
        '@type': 'WebApplication',
        '@id': `${SEO.site}/#app`,
        name: 'FER — Facial Emotion Recognition',
        url: `${SEO.site}/`,
        description: SEO.intro,
        applicationCategory: 'MultimediaApplication',
        applicationSubCategory: 'Facial emotion recognition',
        operatingSystem: 'Web',
        browserRequirements: 'Requires JavaScript and a modern browser (Chrome, Edge, Safari or Firefox). Live mode needs a camera.',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        featureList: [
          'Real-time emotion detection from a webcam (about three readings per second)',
          'Photo emotion analysis for up to twelve photos at a time',
          'Seven expressions: happy, sad, angry, surprised, fearful, disgusted, neutral',
          'On-device inference with TensorFlow.js — no frames uploaded',
          'Dashboard, history and PNG report export for signed-in users',
        ],
        screenshot: OG_IMAGE,
        image: OG_IMAGE,
        author: { '@id': PERSON['@id'] },
        creator: { '@id': PERSON['@id'] },
        publisher: { '@id': ORG['@id'] },
        isAccessibleForFree: true,
      },
      {
        '@type': 'SoftwareSourceCode',
        name: 'Facial-Emotion-Recognition-FullStack',
        codeRepository: SEO.repo,
        programmingLanguage: ['JavaScript', 'Python'],
        runtimePlatform: ['Web browser (TensorFlow.js)', 'Cloudflare Workers', 'Python 3 (TensorFlow / Keras, Flask)'],
        targetProduct: { '@id': `${SEO.site}/#app` },
        author: { '@id': PERSON['@id'] },
      },
      {
        '@type': 'FAQPage',
        '@id': `${url}#faq`,
        mainEntity: SEO.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
      },
    );
  } else {
    graph.push(
      {
        '@type': 'WebPage',
        '@id': `${url}#webpage`,
        url,
        name: page.title,
        description: page.description,
        isPartOf: { '@id': `${SEO.site}/#website` },
        author: { '@id': PERSON['@id'] },
        publisher: { '@id': ORG['@id'] },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'FER', item: `${SEO.site}/` },
          { '@type': 'ListItem', position: 2, name: page.h1, item: url },
        ],
      },
    );
  }
  const data = { '@context': 'https://schema.org', '@graph': graph };
  JSON.parse(JSON.stringify(data)); // sanity
  return `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;
}

function head(route, page) {
  const url = urlFor(route);
  return [
    `<title>${esc(page.title)}</title>`,
    `<meta name="description" content="${esc(page.description)}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<meta name="robots" content="index, follow, max-image-preview:large" />`,
    `<meta name="author" content="Abdullah Malik" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="FER — Facial Emotion Recognition" />`,
    `<meta property="og:title" content="${esc(page.title)}" />`,
    `<meta property="og:description" content="${esc(page.description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${OG_IMAGE}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="FER facial emotion recognition web app reading an expression live" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(page.title)}" />`,
    `<meta name="twitter:description" content="${esc(page.description)}" />`,
    `<meta name="twitter:image" content="${OG_IMAGE}" />`,
    jsonLd(route, page),
  ].join('\n    ');
}

const NAV = Object.entries(SEO.pages)
  .map(([r, p]) => `<li><a href="${r}">${esc(r === '/' ? 'Home — live demo' : p.title.split(' · ')[0])}</a></li>`)
  .join('');

function body(route, page) {
  const parts = [`<h1>${esc(page.h1)}</h1>`, `<p>${esc(page.lead)}</p>`];
  if (route === '/') {
    parts.push(
      `<p>${esc(SEO.intro)}</p>`,
      '<h2>What it does</h2>',
      '<ul><li>Live emotion detection from your webcam — about three readings per second, with a face box and running timeline.</li>' +
        '<li>Photo emotion analysis — drop, paste or link up to twelve photos.</li>' +
        '<li>Seven expressions scored per face: happy, sad, angry, surprised, fearful, disgusted and neutral.</li>' +
        '<li>Dashboard, history and PNG report export for signed-in users.</li>' +
        '<li>Private by design: the model runs in the browser with TensorFlow.js and no frame is uploaded.</li></ul>',
      '<h2>Frequently asked questions</h2>',
      SEO.faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join(''),
    );
  } else {
    parts.push(`<p>${esc(SEO.intro)}</p>`);
  }
  parts.push(
    `<nav aria-label="Pages"><ul>${NAV}<li><a href="${SEO.repo}">Source code on GitHub</a></li></ul></nav>`,
    '<p>Built by <a href="https://abdullahmalik.work">Abdullah Malik</a> at <a href="https://www.fluxwright.co">Fluxwright</a>.</p>',
  );
  return `<div class="seo-static">${parts.join('\n')}</div>`;
}

const HEAD_MARK = /<meta name="seo-head" content="1"\s*\/?>/;
const BODY_MARK = '<div id="root">SEO_BODY</div>';
if (!HEAD_MARK.test(template) || !template.includes(BODY_MARK)) {
  throw new Error('build/index.html is missing the SEO markers (already processed?)');
}

for (const [route, page] of Object.entries(SEO.pages)) {
  const html = template.replace(HEAD_MARK, () => head(route, page)).replace(BODY_MARK, () => `<div id="root">${body(route, page)}</div>`);
  const file = route === '/' ? 'index.html' : `${route.slice(1)}.html`;
  fs.writeFileSync(path.join(BUILD, file), html);
}

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${Object.entries(SEO.pages)
  .map(([r, p]) => `  <url><loc>${urlFor(r)}</loc><lastmod>${today}</lastmod><priority>${p.priority}</priority></url>`)
  .join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(BUILD, 'sitemap.xml'), sitemap);
console.log(`SEO: wrote ${Object.keys(SEO.pages).length} pages + sitemap.xml`);
