/**
 * Generates button-styled SVG project links using each project's own palette and fonts.
 *   node scripts/render-projects.mjs [out]
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const OUT = process.argv[2] ?? 'assets/projects';
const fontB64 = name => readFileSync(new URL(`fonts/${name}.woff2`, import.meta.url)).toString('base64');

const FONTS = {
  bricolageDisplay: fontB64('bricolage-display'),
  bricolage: fontB64('bricolage-grotesque'),
  jakarta: fontB64('plus-jakarta-sans'),
  mona: fontB64('mona-sans'),
  geist: fontB64('geist-mono'),
  shoulders: fontB64('big-shoulders'),
  onest: fontB64('onest'),
};

const W = 560;
const H = 96;

const PROJECTS = [
  {
    id: 'sunchips-v2',
    label: 'SUN Chips Ethiopia. A scroll film in English and Amharic. Unofficial concept.',
    bg: '#2456a6',
    lip: '#14357a',
    border: '#5a86c8',
    titleColor: '#ffffff',
    bodyColor: '#eef3ff',
    btnBg: '#ffffff',
    btnText: '#14357a',
    btnLip: '#c8d9f5',
    cta: 'VISIT',
    title: 'SUN CHIPS ETHIOPIA',
    body: 'Scroll film in English and Amharic. Unofficial.',
    titleFont: 'BricolageDisplay',
    titleWeight: 800,
    titleStretch: '75%',
    titleSize: 31,
    titleTracking: -0.4,
    bodyFont: 'Bricolage',
    bodyWeight: 500,
    bodySize: 15,
    faces: [
      { family: 'BricolageDisplay', data: FONTS.bricolageDisplay, weight: '800', extra: ';font-stretch:75%' },
      { family: 'Bricolage', data: FONTS.bricolage, weight: '400 700', extra: '' },
    ],
  },
  {
    id: 'arada-v2',
    label: 'Arada. A concept site for a hard seltzer with a live 3D bottle. Unofficial.',
    bg: '#d80e18',
    lip: '#8e080f',
    border: '#f05058',
    titleColor: '#ffffff',
    bodyColor: '#fff3f3',
    btnBg: '#ffffff',
    btnText: '#a80b13',
    btnLip: '#f2b8bc',
    cta: 'OPEN 3D',
    title: 'Arada',
    body: 'Hard seltzer concept with a live 3D bottle.',
    titleFont: 'Bricolage',
    titleWeight: 800,
    titleStretch: '100%',
    titleSize: 29,
    titleTracking: -0.6,
    bodyFont: 'Jakarta',
    bodyWeight: 500,
    bodySize: 15,
    faces: [
      { family: 'Bricolage', data: FONTS.bricolage, weight: '400 800', extra: '' },
      { family: 'Jakarta', data: FONTS.jakarta, weight: '400 700', extra: '' },
    ],
  },
  {
    id: 'agi-readiness-v2',
    label: 'AGI Readiness. An editorial essay defining AGI and checking the AI 2027 forecast.',
    bg: '#2b37f5',
    lip: '#161eb0',
    border: '#6670ff',
    titleColor: '#ffffff',
    bodyColor: '#e4e7ff',
    btnBg: '#ffffff',
    btnText: '#1c25bd',
    btnLip: '#c7cbff',
    cta: 'READ',
    title: 'AGI Readiness',
    body: 'Defining AGI and checking the AI 2027 forecast.',
    titleFont: 'Mona',
    titleWeight: 700,
    titleStretch: '100%',
    titleSize: 27,
    titleTracking: -0.5,
    bodyFont: 'Geist',
    bodyWeight: 400,
    bodySize: 13.5,
    faces: [
      { family: 'Mona', data: FONTS.mona, weight: '400 800', extra: '' },
      { family: 'Geist', data: FONTS.geist, weight: '400 600', extra: '' },
    ],
  },
  {
    id: 'stance-v2',
    label: 'Stance. Pick a side on 106 questions and see where your friends land.',
    bg: '#15120f',
    lip: '#050403',
    border: '#443c33',
    titleColor: '#d6f84a',
    bodyColor: '#f4eee4',
    btnBg: '#d6f84a',
    btnText: '#15120f',
    btnLip: '#8aa60b',
    cta: 'PLAY',
    title: 'STANCE',
    body: '106 questions. See where your friends land.',
    titleFont: 'Shoulders',
    titleWeight: 800,
    titleStretch: '100%',
    titleSize: 34,
    titleTracking: 0.6,
    bodyFont: 'Onest',
    bodyWeight: 400,
    bodySize: 15,
    faces: [
      { family: 'Shoulders', data: FONTS.shoulders, weight: '700 900', extra: '' },
      { family: 'Onest', data: FONTS.onest, weight: '400 600', extra: '' },
    ],
  },
];

function renderCard(p) {
  const fontCss = p.faces
    .map(f => `@font-face{font-family:${f.family};src:url(data:font/woff2;base64,${f.data}) format('woff2');font-weight:${f.weight}${f.extra}}`)
    .join('\n');
  const btnW = Math.max(94, p.cta.length * 10.5 + 32);
  const btnH = 38;
  const btnX = W - 22 - btnW;
  const btnY = Math.round((H - 4 - btnH) / 2);
  const btnTextX = btnX + btnW / 2;
  const btnTextY = btnY + (btnH - 1) / 2 + 0.5;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${p.label}">
<style>
${fontCss}
.t{font-family:${p.titleFont},system-ui,sans-serif;font-stretch:${p.titleStretch}}
.b{font-family:${p.bodyFont},system-ui,sans-serif}
</style>
<rect x="0.75" y="4" width="${W - 1.5}" height="${H - 5}" rx="12" fill="${p.lip}"/>
<rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 5.25}" rx="12" fill="${p.bg}" stroke="${p.border}" stroke-width="1.3"/>
<text class="t" x="24" y="43" font-size="${p.titleSize}" font-weight="${p.titleWeight}" letter-spacing="${p.titleTracking}" fill="${p.titleColor}">${p.title}</text>
<text class="b" x="24" y="70" font-size="${p.bodySize}" font-weight="${p.bodyWeight}" fill="${p.bodyColor}">${p.body}</text>
<rect x="${btnX}" y="${btnY + 2}" width="${btnW}" height="${btnH}" rx="19" fill="${p.btnLip}"/>
<rect x="${btnX}" y="${btnY}" width="${btnW}" height="${btnH - 1}" rx="19" fill="${p.btnBg}"/>
<text class="b" x="${btnTextX}" y="${btnTextY}" font-size="13" font-weight="700" letter-spacing="0.8" text-anchor="middle" dominant-baseline="central" fill="${p.btnText}">${p.cta}</text>
</svg>
`;
}

mkdirSync(OUT, { recursive: true });
for (const p of PROJECTS) {
  writeFileSync(join(OUT, `${p.id}.svg`), renderCard(p));
}
console.log(`Wrote ${PROJECTS.length} button-styled project SVGs to ${OUT}`);
