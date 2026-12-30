/**
 * Generates themed SVG project caption cards using each project's own palette and fonts.
 *   node scripts/render-projects.mjs [out]
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const OUT = process.argv[2] ?? 'assets/projects';
const fontB64 = name => readFileSync(new URL(`fonts/${name}.woff2`, import.meta.url)).toString('base64');

const FONTS = {
  bricolage: fontB64('bricolage-grotesque'),
  jakarta: fontB64('plus-jakarta-sans'),
  mona: fontB64('mona-sans'),
  geist: fontB64('geist-mono'),
  shoulders: fontB64('big-shoulders'),
  onest: fontB64('onest'),
};

const W = 560;
const H = 98;

const PROJECTS = [
  {
    id: 'sunchips',
    label: 'SUN Chips Ethiopia. A scroll film in English and Amharic. Unofficial concept.',
    bg: '#2456a6',
    border: '#4f7ec9',
    titleColor: '#f7b81a',
    bodyColor: '#eef3ff',
    tagColor: '#f7b81a',
    tagBorder: '#7aa0de',
    tag: 'CONCEPT',
    title: 'SUN Chips Ethiopia',
    body: 'A scroll film in English and Amharic. Unofficial.',
    titleFont: 'Bricolage',
    titleWeight: 800,
    titleSize: 27,
    titleTracking: -0.6,
    bodyFont: 'Bricolage',
    bodyWeight: 500,
    bodySize: 15.5,
    faces: [
      { family: 'Bricolage', data: FONTS.bricolage, weight: '400 800' },
    ],
  },
  {
    id: 'arada',
    label: 'Arada. A concept site for a hard seltzer with a live 3D bottle. Unofficial.',
    bg: '#c90d17',
    border: '#ec4650',
    titleColor: '#ffffff',
    bodyColor: '#fff2f2',
    tagColor: '#fff8ea',
    tagBorder: '#f4b942',
    tag: '3D SITE',
    title: 'Arada',
    body: 'Hard seltzer concept with a live 3D bottle.',
    titleFont: 'Bricolage',
    titleWeight: 800,
    titleSize: 28,
    titleTracking: -0.6,
    bodyFont: 'Jakarta',
    bodyWeight: 500,
    bodySize: 15.5,
    faces: [
      { family: 'Bricolage', data: FONTS.bricolage, weight: '400 800' },
      { family: 'Jakarta', data: FONTS.jakarta, weight: '400 700' },
    ],
  },
  {
    id: 'agi-readiness',
    label: 'AGI Readiness. An editorial essay defining AGI and checking the AI 2027 forecast.',
    bg: '#2b37f5',
    border: '#606bff',
    titleColor: '#ffffff',
    bodyColor: '#e4e7ff',
    tagColor: '#e4e7ff',
    tagBorder: '#848cff',
    tag: 'ESSAY',
    title: 'AGI Readiness',
    body: 'Defining AGI and checking the AI 2027 forecast.',
    titleFont: 'Mona',
    titleWeight: 700,
    titleSize: 26,
    titleTracking: -0.5,
    bodyFont: 'Geist',
    bodyWeight: 400,
    bodySize: 14,
    faces: [
      { family: 'Mona', data: FONTS.mona, weight: '400 800' },
      { family: 'Geist', data: FONTS.geist, weight: '400 600' },
    ],
  },
  {
    id: 'stance',
    label: 'Stance. Pick a side on 106 questions and see where your friends land.',
    bg: '#15120f',
    border: '#3a332c',
    titleColor: '#d6f84a',
    bodyColor: '#f4eee4',
    tagColor: '#d6f84a',
    tagBorder: '#4e463d',
    tag: '106 Qs',
    title: 'STANCE',
    body: 'Pick a side and see where your friends land.',
    titleFont: 'Shoulders',
    titleWeight: 800,
    titleSize: 33,
    titleTracking: 0.6,
    bodyFont: 'Onest',
    bodyWeight: 400,
    bodySize: 15.5,
    faces: [
      { family: 'Shoulders', data: FONTS.shoulders, weight: '700 900' },
      { family: 'Onest', data: FONTS.onest, weight: '400 600' },
    ],
  },
];

function renderCard(p) {
  const fontCss = p.faces
    .map(f => `@font-face{font-family:${f.family};src:url(data:font/woff2;base64,${f.data}) format('woff2');font-weight:${f.weight}}`)
    .join('\n');
  const tagW = Math.max(66, p.tag.length * 9 + 20);
  const tagX = W - 22 - tagW;
  const tagTextX = tagX + tagW / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${p.label}">
<style>
${fontCss}
.t{font-family:${p.titleFont},system-ui,sans-serif}
.b{font-family:${p.bodyFont},system-ui,sans-serif}
</style>
<rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="10" fill="${p.bg}" stroke="${p.border}" stroke-width="1.5"/>
<text class="t" x="24" y="46" font-size="${p.titleSize}" font-weight="${p.titleWeight}" letter-spacing="${p.titleTracking}" fill="${p.titleColor}">${p.title}</text>
<text class="b" x="24" y="74" font-size="${p.bodySize}" font-weight="${p.bodyWeight}" fill="${p.bodyColor}">${p.body}</text>
<rect x="${tagX}" y="22" width="${tagW}" height="26" rx="6" fill="none" stroke="${p.tagBorder}" stroke-width="1.2"/>
<text class="b" x="${tagTextX}" y="39.5" font-size="11.5" font-weight="600" letter-spacing="0.8" text-anchor="middle" fill="${p.tagColor}">${p.tag}</text>
</svg>
`;
}

mkdirSync(OUT, { recursive: true });
for (const p of PROJECTS) {
  writeFileSync(join(OUT, `${p.id}.svg`), renderCard(p));
}
console.log(`Wrote ${PROJECTS.length} themed project SVGs to ${OUT}`);
