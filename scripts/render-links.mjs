/**
 * Generates compact dark and light SVG link cards for the profile README.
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
    label: 'Portfolio',
    width: 132,
    icon: '<path d="M12 2.5 20.5 7.4v9.2L12 21.5l-8.5-4.9V7.4L12 2.5Z"/><path d="M12 12v9.5M12 12 20.5 7.4M12 12 3.5 7.4"/>',
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    width: 124,
    icon: '<rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M8 10.2V16M8 7.5v.01M11.6 16v-3.1c0-1.5 1-2.5 2.4-2.5s2.1 1 2.1 2.5V16"/>',
  },
  {
    id: 'telegram',
    label: 'Telegram',
    width: 132,
    icon: '<path d="M20.5 4.8 3.2 11.4l6.3 2.2 2.2 6.2 3.2-3.7 3.8 2.8 1.8-14.1Z"/><path d="M9.5 13.6 18 7.1"/>',
  },
  {
    id: 'email',
    label: 'Email',
    width: 102,
    icon: '<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="m3.6 6.8 8.4 6.2 8.4-6.2"/>',
  },
];

function card({ label, width, icon }, themeName) {
  const { bg, border, ink, accent } = THEMES[themeName];
  const H = 40;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${H}" viewBox="0 0 ${width} ${H}" role="img" aria-label="${label}">
<style>
@font-face{font-family:G;src:url(data:font/woff2;base64,${FONT}) format('woff2');font-weight:500 700}
text{font-family:G,'Segoe UI',system-ui,sans-serif}
</style>
<rect x="0.75" y="0.75" width="${width - 1.5}" height="${H - 1.5}" rx="9" fill="${bg}" stroke="${border}" stroke-width="1.5"/>
<g transform="translate(15 11.5) scale(0.71)" fill="none" stroke="${accent}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">${icon}</g>
<text x="41" y="25.5" font-size="15.5" font-weight="600" letter-spacing="-0.2" fill="${ink}">${label}</text>
</svg>
`;
}

mkdirSync(OUT, { recursive: true });
for (const link of LINKS) {
  for (const theme of ['dark', 'light']) {
    writeFileSync(join(OUT, `${link.id}-${theme}.svg`), card(link, theme));
  }
}
console.log(`Wrote ${LINKS.length * 2} compact SVG link cards to ${OUT}`);
