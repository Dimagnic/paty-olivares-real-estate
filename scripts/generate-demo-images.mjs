// Genera ilustraciones vectoriales para el contenido de DEMOSTRACIÓN.
// No son fotografías reales: sirven solo mientras Patricia sube sus inmuebles auténticos.
// Uso: node scripts/generate-demo-images.mjs
import { writeFileSync, mkdirSync } from 'node:fs';

const out = new URL('../public/demo/', import.meta.url);
mkdirSync(out, { recursive: true });

const badge = (w) => `
  <g transform="translate(${w - 330} 24)">
    <rect width="306" height="40" rx="20" fill="#081427" opacity=".82"/>
    <text x="153" y="26" text-anchor="middle" font-family="Montserrat, Arial, sans-serif" font-size="15" letter-spacing="2.5" fill="#ead7a9">IMAGEN DE DEMOSTRACIÓN</text>
  </g>`;

const sky = (top, bottom) => `
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient>
    <linearGradient id="glow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff2cf"/><stop offset="1" stop-color="#f1c172"/></linearGradient>
    <linearGradient id="pool" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f86b5"/><stop offset="1" stop-color="#173a63"/></linearGradient>
  </defs>
  <rect width="1200" height="800" fill="url(#sky)"/>`;

const palm = (x, y, s = 1) => `
  <g transform="translate(${x} ${y}) scale(${s})" fill="#1d3b2a">
    <path d="M0 0 C 6 -90 2 -160 10 -230" stroke="#3a2f22" stroke-width="9" fill="none"/>
    <path d="M10 -230 c -60 -10 -100 20 -120 50 c 40 -30 80 -35 120 -50z"/>
    <path d="M10 -230 c 60 -15 100 10 125 40 c -45 -25 -85 -30 -125 -40z"/>
    <path d="M10 -230 c -30 -40 -80 -55 -110 -50 c 45 5 80 25 110 50z"/>
    <path d="M10 -230 c 30 -45 75 -60 110 -55 c -45 8 -80 30 -110 55z"/>
    <path d="M10 -230 c 0 -50 -20 -80 -40 -95 c 15 30 25 60 40 95z"/>
  </g>`;

const windowsGrid = (x, y, cols, rows, w, h, gap, lit = 'url(#glow)') => {
  let s = '';
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++)
      s += `<rect x="${x + c * (w + gap)}" y="${y + r * (h + gap)}" width="${w}" height="${h}" fill="${lit}" opacity="${0.75 + ((r + c) % 3) * 0.08}"/>`;
  return s;
};

const scenes = {
  'hero-residencia': `
    ${sky('#0a1a33', '#3a4f78')}
    
    ${palm(120, 640, 1.2)}${palm(1080, 640, 1.1)}${palm(1000, 650, .8)}
    <rect x="250" y="250" width="700" height="18" fill="#e9e4da"/>
    <rect x="280" y="268" width="640" height="150" fill="#2b2f36"/>
    ${windowsGrid(300, 285, 8, 1, 68, 115, 9)}
    <rect x="200" y="418" width="820" height="18" fill="#f2eee6"/>
    <rect x="230" y="436" width="760" height="170" fill="#1f2329"/>
    ${windowsGrid(250, 452, 9, 1, 72, 140, 9)}
    <rect x="160" y="606" width="900" height="16" fill="#f2eee6"/>
    <rect x="200" y="640" width="820" height="90" fill="url(#pool)"/>
    <rect x="200" y="640" width="820" height="90" fill="url(#glow)" opacity=".15"/>
    <rect x="0" y="730" width="1200" height="70" fill="#0d1d17"/>`,
  'casa-moderna': `
    ${sky('#9cc5e6', '#e9f2f8')}
    ${palm(90, 690, .9)}
    <rect x="260" y="230" width="460" height="16" fill="#f7f5f0"/>
    <rect x="280" y="246" width="420" height="190" fill="#e7e2d8"/>
    ${windowsGrid(310, 270, 3, 1, 110, 140, 18, '#2f3e4f')}
    <rect x="200" y="436" width="760" height="16" fill="#f7f5f0"/>
    <rect x="220" y="452" width="720" height="230" fill="#ece7dd"/>
    <rect x="700" y="470" width="220" height="212" fill="#4a3a2c"/>
    ${windowsGrid(250, 480, 3, 1, 120, 190, 18, '#2f3e4f')}
    <rect x="0" y="682" width="1200" height="118" fill="#7ea35d"/>
    <rect x="380" y="682" width="260" height="118" fill="#d9d3c6"/>`,
  'departamento-terraza': `
    ${sky('#8dbbe0', '#e6f0f7')}
    <rect x="330" y="120" width="540" height="600" fill="#efeae1"/>
    ${(() => { let s = ''; for (let f = 0; f < 6; f++) { s += `<rect x="310" y="${150 + f * 95}" width="580" height="10" fill="#d9d2c4"/>`; s += windowsGrid(355, 165 + f * 95, 5, 1, 82, 68, 18, '#3b4d61'); } return s; })()}
    ${palm(220, 720, .8)}${palm(990, 720, .9)}
    <rect x="0" y="720" width="1200" height="80" fill="#6f9653"/>`,
  'casa-jardin': `
    ${sky('#a7cdea', '#f0f6fa')}
    <polygon points="300,330 600,190 900,330" fill="#a5523a"/>
    <rect x="330" y="330" width="540" height="330" fill="#f3ede2"/>
    <rect x="560" y="480" width="90" height="180" fill="#5a4330"/>
    ${windowsGrid(370, 380, 2, 2, 70, 70, 16, '#34485e')}
    ${windowsGrid(690, 380, 2, 2, 70, 70, 16, '#34485e')}
    ${palm(200, 680, 1)}${palm(1020, 680, .85)}
    <rect x="0" y="660" width="1200" height="140" fill="#6fa04f"/>
    <ellipse cx="250" cy="680" rx="120" ry="30" fill="#4f7f37"/><ellipse cx="960" cy="690" rx="140" ry="34" fill="#4f7f37"/>`,
  terreno: `
    ${sky('#9dc6e8', '#f2ead6')}
    <path d="M0 470 L180 330 L330 420 L520 280 L720 410 L900 300 L1200 450 V800 H0z" fill="#7d8f9e" opacity=".55"/>
    <rect x="0" y="520" width="1200" height="280" fill="#c8a876"/>
    <path d="M0 520 h1200" stroke="#a88a5c" stroke-width="6"/>
    ${palm(260, 640, .9)}${palm(880, 600, .7)}
    <g stroke="#f7f1e3" stroke-width="5" stroke-dasharray="18 14" fill="none"><polygon points="360,560 860,560 960,740 260,740"/></g>`,
  'local-comercial': `
    ${sky('#9cc3e3', '#eaf1f7')}
    <rect x="160" y="260" width="880" height="420" fill="#e9e3d8"/>
    <rect x="160" y="260" width="880" height="70" fill="#081427"/>
    <rect x="200" y="360" width="800" height="320" fill="#33475c"/>
    ${windowsGrid(220, 380, 4, 1, 180, 280, 15, '#bcd3e6')}
    <rect x="0" y="680" width="1200" height="120" fill="#bdb7ab"/>`,
  oficina: `
    ${sky('#87b5dc', '#e5eef6')}
    <rect x="380" y="80" width="440" height="640" fill="#3b5674"/>
    ${(() => { let s = ''; for (let f = 0; f < 11; f++) s += windowsGrid(400, 100 + f * 56, 6, 1, 58, 40, 9, '#a9c6de'); return s; })()}
    <rect x="160" y="380" width="200" height="340" fill="#d9d4ca"/>
    <rect x="840" y="320" width="220" height="400" fill="#cfc9bd"/>
    <rect x="0" y="720" width="1200" height="80" fill="#9c968a"/>`,
};

for (const [name, body] of Object.entries(scenes)) {
  const isHero = name.startsWith('hero');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice">${body}${isHero ? '' : badge(1200)}</svg>`;
  writeFileSync(new URL(`${name}.svg`, out), svg);
}
console.log('Ilustraciones de demostración generadas en public/demo/');
