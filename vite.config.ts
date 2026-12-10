import {readFileSync} from 'node:fs';
import react from '@vitejs/plugin-react';
import {defineConfig} from 'vite';

const bank = JSON.parse(readFileSync('docs/domain/question_bank.json','utf8')) as {dimensions: {description: string; weight_pct: number}[]};

const weights = '<ul class="score-weights">' + bank.dimensions.map(d =>
  '<li><span>' + d.description + '</span><strong>' + d.weight_pct + '%</strong></li>'
).join('') + '</ul>';
const danish = JSON.parse(readFileSync('src/i18n/da.json','utf8')) as Record<string,string>;
function danishPage(html: string, pairs: Map<string,string>) {
  const local = (value: string) => {
    const en = value.trim().replace(/\s+/g,' ');
    const da = danish[en];
    if (da && da !== en) pairs.set(en, da);
    return da ?? value;
  };
  return html.replace('<html lang="en">','<html lang="da">')
    .replace(/>([^<>]+)</g, (_, text:string) => '>' + local(text) + '<')
    .replace(/(aria-label|content)="([^"]*)"/g, (_, attr:string, value:string) => attr + '="' + local(value) + '"')
    .replace('hreflang="en-GB" aria-current="page"', 'hreflang="en-GB"')
    .replace('lang="da" hreflang="da"', 'lang="da" hreflang="da" aria-current="page"')
    .replaceAll('data-compass-home href="./"', 'data-compass-home href="./da.html"')
    .replace('rel="canonical" href="__COMPASS_SITE__"', 'rel="canonical" href="__COMPASS_SITE__da.html"')
    .replace('property="og:url" content="__COMPASS_SITE__"', 'property="og:url" content="__COMPASS_SITE__da.html"');
}

export default defineConfig({
  base: process.env.COMPASS_BASE_PATH || '/compass-web/',
  build: {rolldownOptions: {input: {index:'index.html',da:'da.html'}}},
  plugins: [react(), {
    name: 'compass-site-metadata',
    transformIndexHtml: {order:'pre',handler: (source, ctx) => {
      const isDanish = ctx.filename.endsWith('da.html');
      const template = (isDanish ? readFileSync('index.html','utf8') : source).replace('__COMPASS_WEIGHTS__', weights);
      const pairs = new Map<string,string>();
      const translated = danishPage(template, pairs);
      const shellStrings = JSON.stringify([...pairs]).replaceAll('<', '\\u003c');
      const html = (isDanish ? translated : template).replace('</head>',
        '<script type="application/json" id="landing-translations">' + shellStrings + '</script></head>');
      const canonical = new URL(process.env.COMPASS_SITE_URL || 'https://jmw-117.github.io/compass-web/');
      return html.replaceAll('__COMPASS_SITE__',canonical.href.replace(/\/?$/, '/'));
    }},
    generateBundle() {
      this.emitFile({type:'asset',fileName:'social-preview.png',source:readFileSync('src/assets/social-preview.png')});
    },
  }],
  publicDir: false,
});
