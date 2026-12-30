/**
 * Generates the static dark and light SVG link cards for the profile README.
 *   node scripts/render-links.mjs [out]
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const OUT = process.argv[2] ?? 'assets/links';
const FONT = readFileSync(new URL('space-grotesk-latin.woff2', import.meta.url)).toString('base64');

const THEMES = {
  dark: { bg: '#161b22', border: '#2b333d', ink: '#f0f3f6', accent: '#e9a968' },
  light: { bg: '#f6f8fa', border: '#d9dfe5', ink: '#14181d', accent: '#97531a' },
};

const LINKS = [
  {
    id: 'portfolio',
    label: 'Portfolio in 3D',
    icon: '<path d="M12 2.5 20.5 7.4v9.2L12 21.5l-8.5-4.9V7.4L12 2.5Z"/><path d="M12 12v9.5M12 12 20.5 7.4M12 12 3.5 7.4"/>',
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    icon: '<rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M8 10.2V16M8 7.5v.01M11.6 16v-3.1c0-1.5 1-2.5 2.4-2.5s2.1 1 2.1 2.5V16"/>',
  },
  {
    id: 'telegram',
    label: 'Telegram',
    icon: '<path d="M20.5 4.8 3.2 11.4l6.3 2.2 2.2 6.2 3.2-3.7 3.8 2.8 1.8-14.1Z"/><path d="M9.5 13.6 18 7.1"/>',
  },
  {
    id: 'email',
    label: 'Email',
    icon: '<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="m3.6 6.8 8.4 6.2 8.4-6.2"/>',
  },
];

function card({ label, icon }, themeName) {
  const { bg, border, ink, accent } = THEMES[themeName];
  const W = 288;
  const H = 56;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}">
<style>
@font-face{font-family:G;src:url(data:font/woff2;base64,${FONT}) format('woff2');font-weight:500 700}
text{font-family:G,'Segoe UI',system-ui,sans-serif}
</style>
<rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="10" fill="${bg}" stroke="${border}" stroke-width="1.5"/>
<g transform="translate(20 16)" fill="none" stroke="${accent}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${icon}</g>
<text x="56" y="34.5" font-size="18.5" font-weight="600" letter-spacing="-0.25" fill="${ink}">${label}</text>
</svg>
`;
}

mkdirSync(OUT, { recursive: true });
for (const link of LINKS) {
  for (const theme of ['dark', 'light']) {
    writeFileSync(join(OUT, `${link.id}-${theme}.svg`), card(link, theme));
  }
}
console.log(`Wrote ${LINKS.length * 2} SVG link cards to ${OUT}`);
