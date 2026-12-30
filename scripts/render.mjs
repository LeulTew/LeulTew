/**
 * Draws the profile from public GitHub data and Addis Ababa's sky, with no dependencies.
 *   GITHUB_TOKEN=... node scripts/render.mjs [out]
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const LOGIN = 'LeulTew', PLACE = { lat: 9.03, lon: 38.74 }, OUT = process.argv[2] ?? 'dist';
const here = name => new URL(name, import.meta.url);
const FONT = readFileSync(here('space-grotesk-latin.woff2')).toString('base64');
const NAME = JSON.parse(readFileSync(here('leul.json'), 'utf8'));
const now = process.env.NOW ? new Date(process.env.NOW) : new Date();

const esc = text => String(text).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const cut = (text, most) => { const t = String(text); return t.length <= most ? t : `${t.slice(0, most - 1).replace(/\s+\S*$/, '')}…`; };
const mix = (a, b, t) => a + (b - a) * t;
const hex = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(mix(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), t)).toString(16).padStart(2, '0')).join('');
const n = value => value.toLocaleString('en-US');

async function graphql(query) {
  const response = await fetch('https://api.github.com/graphql', {
    method: 'POST', signal: AbortSignal.timeout(30_000),
    headers: { authorization: `Bearer ${process.env.GITHUB_TOKEN}`, 'content-type': 'application/json' },
    body: JSON.stringify({ query }),
  });
  const body = await response.json();
  if (!response.ok || body.errors) throw new Error(`GitHub: ${response.status} ${JSON.stringify(body.errors ?? body)}`);
  return body.data;
}

/** The weather is a detail: without it the sky is simply clear. */
async function weather() {
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${PLACE.lat}&longitude=${PLACE.lon}&current=temperature_2m,weather_code,cloud_cover`;
    const { current } = await (await fetch(url, { signal: AbortSignal.timeout(10_000) })).json();
    const code = current.weather_code;
    const said = code >= 95 ? 'thunderstorm' : code >= 80 ? 'showers' : code >= 61 ? 'rain' : code >= 51 ? 'drizzle' : code >= 45 ? 'fog' : code === 3 ? 'overcast' : code >= 1 ? 'some cloud' : 'clear';
    return { said, wet: code >= 51, cloud: current.cloud_cover / 100, degrees: Math.round(current.temperature_2m) };
  } catch { return null; }
}

/** Where the sun stands over Addis Ababa: its height in degrees, and how far through the day or night it is. */
function sun(date) {
  const day = (Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) - Date.UTC(date.getUTCFullYear(), 0, 0)) / 864e5;
  const rad = Math.PI / 180, tilt = -23.44 * Math.cos(rad * (360 / 365) * (day + 10)), b = rad * (360 / 365) * (day - 81);
  const late = 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b);
  const hour = ((date.getUTCHours() + date.getUTCMinutes() / 60 + PLACE.lon / 15 + late / 60) % 24 + 24) % 24, angle = (hour - 12) * 15;
  const height = Math.asin(Math.sin(rad * PLACE.lat) * Math.sin(rad * tilt) + Math.cos(rad * PLACE.lat) * Math.cos(rad * tilt) * Math.cos(rad * angle)) / rad;
  return { height, up: height > -0.8, along: height > -0.8 ? (hour - 6) / 12 : ((hour + 6) % 24) / 12 };
}

const SKIES = [ // sun height, top, middle, horizon, far ridge, near ridge
  [-14, '#070b1c', '#111a38', '#26335c', '#33416d', '#070a14'],
  [-5, '#141a3d', '#4a3a68', '#b0607a', '#6d4a72', '#120d1c'],
  [3, '#27406f', '#a2616f', '#eb9a5e', '#a5626a', '#21131c'],
  [16, '#1c5588', '#4a86a8', '#e3bb84', '#8c8478', '#22211f'],
  [45, '#13527f', '#2f7ba6', '#a9c8c9', '#6f9093', '#14252b'],
];
function sky(height) {
  const i = Math.max(1, SKIES.findIndex(s => s[0] >= height) === -1 ? SKIES.length - 1 : SKIES.findIndex(s => s[0] >= height));
  const [a, b] = [SKIES[i - 1], SKIES[i]], t = Math.min(1, Math.max(0, (height - a[0]) / (b[0] - a[0])));
  return [1, 2, 3, 4, 5].map(k => hex(a[k], b[k], t));
}

const style = extra => `<style>
@font-face{font-family:G;src:url(data:font/woff2;base64,${FONT}) format('woff2');font-weight:300 700}
text{font-family:G,'Segoe UI',system-ui,sans-serif}${extra}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
</style>`;

function hero(calendar, air) {
  const W = 1200, H = 600, at = sun(now), [top, middle, low, far, near] = sky(at.height), night = at.height < -5;
  const weeks = calendar.weeks.slice(-53), today = weeks.at(-1).contributionDays.at(-1);
  const most = Math.max(...weeks.flatMap(w => w.contributionDays.map(d => d.contributionCount)), 1);
  const days = [0, 1, 2, 3, 4, 5, 6].map(day => weeks.map(w => w.contributionDays.find(d => d.weekday === day)?.contributionCount ?? 0));
  const ridges = days.map((row, day) => {
    const base = 372 + day * 27, tall = 118 - day * 4, step = (W - 64) / (row.length - 1);
    const y = row.map((count, i) => base - Math.sqrt(count / most) * tall - 5 * Math.sin(i * 0.7 + day * 2.1));
    let line = `M0 ${y[0].toFixed(1)}`;
    for (let i = 1; i < y.length; i++) { const x = i * step, half = x - step / 2; line += `C${half.toFixed(1)} ${y[i - 1].toFixed(1)} ${half.toFixed(1)} ${y[i].toFixed(1)} ${x.toFixed(1)} ${y[i].toFixed(1)}`; }
    const fill = hex(far, near, (day / 6) ** 0.8);
    return `<g class="r" style="animation-delay:${(day * 0.09).toFixed(2)}s"><path d="${line}H${W}V${H + 10}H0Z" fill="${fill}"/><path d="${line}H${W}" fill="none" stroke="${hex(fill, low, 0.5)}" stroke-width="1.4"/>${day === today.weekday ? `<circle class="p" cx="${W - 64}" cy="${y.at(-1)}" r="9" fill="#fff"/><circle cx="${W - 64}" cy="${y.at(-1)}" r="4.5" fill="#fff"/>` : ''}</g>`;
  });
  const x = 90 + at.along * (W - 180), y = 352 - Math.sin(Math.PI * Math.min(1, Math.max(0, at.along))) * 112;
  const orb = night
    ? `<circle cx="${x}" cy="${y}" r="70" fill="#dfe7ff" opacity=".07"/><circle cx="${x}" cy="${y}" r="25" fill="#e9edf8"/>`
    : `<circle class="glow" cx="${x}" cy="${y}" r="190" fill="url(#g)"/><circle cx="${x}" cy="${y}" r="30" fill="#fff4d8"/>`;
  const stars = night ? Array.from({ length: 90 }, (_, i) => {
    const a = (i * 0.61803) % 1, b = (i * 0.41421 * 1.7) % 1;
    return `<circle class="s" style="animation-delay:-${(i % 7) * 0.8}s" cx="${(a * W).toFixed(0)}" cy="${(b * 300).toFixed(0)}" r="${(0.7 + (i % 5) * 0.22).toFixed(1)}" fill="#fff"/>`;
  }).join('') : '';
  const puffs = Math.round((air?.cloud ?? 0) * 7);
  const clouds = Array.from({ length: puffs }, (_, i) => {
    const cx = (i * 397 + 120) % W, cy = 215 + (i * 61) % 110, s = 0.8 + (i % 3) * 0.35;
    return `<g transform="translate(${cx} ${cy}) scale(${s})"><g class="c" style="animation-duration:${70 + i * 9}s" fill="${night ? '#8b97bd' : '#fff'}" opacity="${night ? 0.16 : 0.3}"><ellipse rx="120" ry="15"/><ellipse cx="-34" cy="-12" rx="52" ry="17"/><ellipse cx="32" cy="-17" rx="62" ry="22"/></g></g>`;
  }).join('');
  const rain = air?.wet ? `<g stroke="#dceaf5" stroke-width="1.3" opacity=".3">${Array.from({ length: 70 }, (_, i) => `<path class="w" style="animation-delay:-${((i * 0.137) % 0.9).toFixed(2)}s" d="M${(i * 173) % W} ${-40 + (i * 71) % 420}l-5 22"/>`).join('')}</g>` : '';
  const birds = at.up && !air?.wet ? `<g class="b" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".7">${[[0, 0], [38, 17], [70, -5]].map(([a, b]) => `<path d="M${a} ${b}q7-8 13 0q6-8 13 0"/>`).join('')}</g>` : '';
  const local = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Addis_Ababa', hour: '2-digit', minute: '2-digit' }).format(now);
  const scale = 168 / NAME.unitsPerEm;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Leul Tewodros. ${n(calendar.totalContributions)} contributions in the last year, drawn as seven ridges, one for each weekday, under the sky over Addis Ababa at ${local}.">
${style(`
.r{animation:rise 1.5s cubic-bezier(.16,1,.3,1) backwards}@keyframes rise{from{transform:translateY(90px)}}
.s{animation:tw 5.6s ease-in-out infinite}@keyframes tw{50%{opacity:.25}}
.c{animation:drift 80s ease-in-out infinite alternate}@keyframes drift{from{transform:translateX(-70px)}to{transform:translateX(110px)}}
.b{transform:translate(860px,240px);animation:fly 46s linear infinite}@keyframes fly{from{transform:translate(-120px,255px)}to{transform:translate(1320px,120px)}}
.w{animation:fall .9s linear infinite}@keyframes fall{from{transform:translate(18px,-80px)}to{transform:translate(-60px,260px)}}
.p{transform-box:fill-box;transform-origin:center;animation:ping 2.6s ease-out infinite}@keyframes ping{from{transform:scale(.4);opacity:.9}to{transform:scale(2.6);opacity:0}}
.glow{transform-box:fill-box;transform-origin:center;animation:glow 9s ease-in-out infinite}@keyframes glow{50%{transform:scale(1.09)}}`)}
<defs><linearGradient id="k" x2="0" y2="1"><stop stop-color="${top}"/><stop offset=".45" stop-color="${middle}"/><stop offset=".72" stop-color="${low}"/></linearGradient>
<radialGradient id="g"><stop stop-color="#fff0c4" stop-opacity=".75"/><stop offset=".35" stop-color="#ffdc9a" stop-opacity=".25"/><stop offset="1" stop-color="#ffdc9a" stop-opacity="0"/></radialGradient><filter id="f" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="7"/></filter><clipPath id="v"><rect width="${W}" height="${H}" rx="14"/></clipPath></defs>
<g clip-path="url(#v)"><rect width="${W}" height="${H}" fill="url(#k)"/>${stars}${orb}
<path transform="translate(${W - 48 - NAME.width * scale} 150) scale(${scale})" d="${NAME.path}" fill="#fff" opacity=".34"/>
<g filter="url(#f)">${clouds}</g>${birds}${ridges.join('')}${rain}
<g fill="#fff"><text x="46" y="128" font-size="98" font-weight="700" letter-spacing="-4">Leul Tewodros</text>
<text x="51" y="174" font-size="27" font-weight="500">Machine learning, web, mobile and real-time graphics</text>
<text x="48" y="${H - 34}" font-size="38" font-weight="700" letter-spacing="-1">${n(calendar.totalContributions)}<tspan dx="12" font-size="21" font-weight="500" letter-spacing="0">contributions in a year, one ridge per weekday</tspan></text>
<text x="${W - 48}" y="${H - 34}" font-size="21" font-weight="500" text-anchor="end">Addis Ababa ${local}${air ? `, ${air.degrees}°C, ${air.said}` : ''}</text></g></g></svg>`;
}

const INK = { dark: ['#f0f3f6', '#9aa6b2', '#2b333d', '#e9a968'], light: ['#14181d', '#57616c', '#d9dfe5', '#97531a'] };
const ago = date => { const h = (now - new Date(date)) / 36e5; return h < 1 ? 'just now' : h < 24 ? `${Math.floor(h)}h ago` : h < 24 * 45 ? `${Math.floor(h / 24)}d ago` : new Date(date).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }); };

/** A titled list: what, in which project, and when. */
function list(title, note, rows, theme) {
  const [ink, soft, rule, accent] = INK[theme], W = 1200, row = 66, H = 86 + rows.length * row;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(`${title}. ${rows.map(r => `${r.name}: ${r.text}`).join('. ')}`)}">
${style(`.l{animation:in .7s cubic-bezier(.16,1,.3,1) backwards}@keyframes in{from{transform:translateY(9px)}}`)}
<text x="4" y="42" font-size="34" font-weight="700" letter-spacing="-.8" fill="${ink}">${esc(title)}</text><text x="${W - 4}" y="42" font-size="21" text-anchor="end" fill="${soft}">${esc(note)}</text>
${rows.map((r, i) => `<g class="l" style="animation-delay:${i * 0.08}s"><path d="M4 ${72 + i * row}H${W - 4}" stroke="${rule}" stroke-width="1.5"/>
<text x="4" y="${113 + i * row}" font-size="24" font-weight="600" fill="${accent}">${esc(cut(r.name, 24))}</text><text x="330" y="${113 + i * row}" font-size="24" fill="${ink}">${esc(cut(r.text, 56))}</text><text x="${W - 4}" y="${113 + i * row}" font-size="21" text-anchor="end" fill="${soft}">${esc(r.when)}</text></g>`).join('\n')}</svg>`;
}

const [data, air] = await Promise.all([graphql(`{
  user(login: "${LOGIN}") {
    contributionsCollection { contributionCalendar { totalContributions weeks { contributionDays { contributionCount weekday date } } } }
    repositories(first: 12, privacy: PUBLIC, isFork: false, ownerAffiliations: OWNER, orderBy: { field: PUSHED_AT, direction: DESC }) {
      nodes { name pushedAt defaultBranchRef { target { ... on Commit { messageHeadline committedDate } } } }
    }
  }
  search(type: ISSUE, first: 60, query: "author:${LOGIN} is:pr is:merged is:public -user:${LOGIN} sort:updated-desc") {
    nodes { ... on PullRequest { title mergedAt repository { nameWithOwner stargazerCount isPrivate } } }
  }
}`), weather()]);

const plain = text => text.replace(/^\w+(\([^)]*\))?!?:\s*/, '').replace(/\s*\(#\d+\)$/, '').replace(/^./, c => c.toUpperCase());
const pushed = data.user.repositories.nodes.filter(r => r.name !== LOGIN && r.defaultBranchRef)
  .map(r => ({ name: r.name, text: plain(r.defaultBranchRef.target.messageHeadline), date: r.defaultBranchRef.target.committedDate }))
  .sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5).map(r => ({ ...r, when: ago(r.date) }));
// Widely used projects only, one line each.
const merged = data.search.nodes.filter(p => p.repository && !p.repository.isPrivate && p.repository.stargazerCount >= 500);
const upstream = [...new Map([...merged].sort((a, b) => a.mergedAt.localeCompare(b.mergedAt)).map(p => [p.repository.nameWithOwner, p])).values()]
  .sort((a, b) => b.mergedAt.localeCompare(a.mergedAt)).slice(0, 6)
  .map(p => ({ name: p.repository.nameWithOwner.split('/')[1], text: plain(p.title), when: `${n(p.repository.stargazerCount)} stars` }));

mkdirSync(OUT, { recursive: true });
const save = (name, svg) => writeFileSync(join(OUT, name), svg);
save('hero.svg', hero(data.user.contributionsCollection.contributionCalendar, air));
for (const theme of ['dark', 'light']) {
  save(`now-${theme}.svg`, list('Latest pushes', 'public repositories', pushed, theme));
  save(`upstream-${theme}.svg`, list('Merged into open source', `${merged.length} pull requests`, upstream, theme));
}
console.log(JSON.stringify({ contributions: data.user.contributionsCollection.contributionCalendar.totalContributions, air, pushed, upstream }, null, 1));
