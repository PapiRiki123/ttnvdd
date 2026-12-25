const SVG_NS = 'http://www.w3.org/2000/svg';
const INTRO_DURATION = 7900; // debe coincidir con la línea de tiempo de style.css
const LIGHT_COLORS = ['#ff6f91', '#f2c14e', '#6dffc8', '#7cc6ff', '#fffafc'];

// Lo que dice cada cosa cuando la tocan (rota en orden)
const LINES = {
  santa: [
    '¡Jo, jo, jo! 🎅 Yo no soy el regalo… aunque soy bastante lindo.',
    'Psst… revisa bien debajo del árbol 😉',
    '¡Jo, jo! Sigue buscando…',
    'Creo que alguien chiquito se esconde por aquí… 🤫'
  ],
  tree: [
    'Qué bonito árbol 🎄 pero tu regalo no está colgado aquí.',
    'Mira más abajo… 👀'
  ],
  window: ['Afuera sigue nevando ❄️', 'Brrr, qué frío hace afuera 🥶'],
  book: ['📖 Este libro se abrirá muy pronto…']
};

// Las 4 cajas bajo el árbol (x / y / w en % del contenedor del árbol)
const GIFTS = [
  { x: '-4%', y: '0%', w: '28%', wrap: '#c8243a', ribbon: '#f2c14e' },
  { x: '22%', y: '4%', w: '26%', wrap: '#2a8a55', ribbon: '#fffafc' },
  { x: '47%', y: '-2%', w: '26%', wrap: '#ff6f91', ribbon: '#fffafc' },
  { x: '71%', y: '3%', w: '27%', wrap: '#5b3a8a', ribbon: '#ffd6e1' }
];

// Lo que sale de las cajas: los 3 primeros en orden aleatorio y el que tiene `ultimo`
// (los Robux) siempre al final, sin importar qué caja abra.
const SYMBOLIC = [
  {
    titulo: 'Squishies',
    texto: 'Para que tengas algo suavecito que apretar cuando te estreses… y te acuerdes de mí cada vez que lo aplastes.',
    art: () => squishiesArt()
  },
  {
    titulo: 'Una cocinita de juguete',
    texto: 'Para que vayas practicando tus recetas… y algún día cocinemos juntos de verdad.',
    art: () => kitchenArt()
  },
  {
    titulo: 'Un unicornio de peluche',
    texto: 'Para que lo abraces fuerte en las noches que yo no pueda estar ahí.',
    art: () => unicornArt()
  },
  {
    titulo: 'Un código de Robux',
    texto: 'Para que te compres algo bonito en Roblox, como en los tiempos en que empezamos a jugar juntos 🎮. Canjéalo en roblox.com/redeem',
    // El código va en base64 solo para que no quede a simple vista en el archivo
    // (no es una protección real: cualquiera que abra la página puede verlo).
    codigo: 'Tjk2VVItRldXTUQtM0dLRUE=',
    ultimo: true,
    art: () => robuxArt()
  }
];

// Librería (viewBox 300x520). Cada repisa se llena de izquierda a derecha desde x = 22.
// Los objetos con `book` son los 3 libros que se pueden abrir (uno por repisa).
const SHELVES = [
  { bottom: 128, items: [
    { w: 18, h: 84, c: '#8f1f3a' }, { book: 1, w: 22, h: 92, c: '#1f3b5c' }, { w: 16, h: 76, c: '#2a5a45' },
    { w: 20, h: 88, c: '#c8a24e' }, { w: 14, h: 70, c: '#3d2a5c' }, { w: 18, h: 80, c: '#b2455e' },
    { w: 22, h: 86, c: '#1f3b5c' }, { gap: 12 }, { deco: 'plant', w: 36 } // a la derecha quedan los peluches
  ] },
  { bottom: 248, items: [
    { book: 2, w: 24, h: 94, c: '#8f1f3a' }, { w: 16, h: 80, c: '#c8a24e' }, { w: 22, h: 88, c: '#2a5a45' },
    { w: 18, h: 84, c: '#3d2a5c' }, { w: 20, h: 76, c: '#b2455e' }, { lean: true, w: 16, h: 82, c: '#1f3b5c' },
    { gap: 6 }, { deco: 'frame', w: 56 }, { gap: 8 }, { deco: 'stack', w: 48 }
  ] },
  { bottom: 368, items: [
    { deco: 'stack', w: 52 }, { gap: 6 }, { w: 18, h: 82, c: '#b2455e' }, { book: 3, w: 22, h: 90, c: '#2a5a45' },
    { w: 16, h: 74, c: '#c8a24e' }, { w: 20, h: 86, c: '#8f1f3a' }, { w: 18, h: 78, c: '#3d2a5c' },
    { gap: 10 }, { deco: 'candle', w: 28 }, { gap: 10 }, { w: 20, h: 84, c: '#1f3b5c' }, { w: 16, h: 76, c: '#b2455e' }
  ] }
];

// Los 2 cajones de abajo. El 1 tiene la grabadora (audio: music/grabacion.m4a);
// `say` es lo que aparece al abrir un cajón sin sorpresa.
const DRAWERS = [
  { drawer: 1, x: 22, y: 384, w: 126, h: 100, recorder: true },
  { drawer: 2, x: 152, y: 384, w: 126, h: 100, mp3: true }
];

// Guirnaldas doradas del árbol: curvas cuadráticas [x0, y0, cx, cy, x1, y1]
const TREE_GARLANDS = [
  [130, 188, 200, 214, 268, 180],
  [110, 300, 200, 336, 290, 292],
  [88, 420, 200, 462, 312, 410]
];

const screens = [...document.querySelectorAll('.screen')];
const music = document.getElementById('bgMusic');
const intro = document.getElementById('intro');
const room = document.getElementById('room');
const hint = document.getElementById('roomHint');
const bubble = document.getElementById('bubble');
const giftReveal = document.getElementById('giftReveal');
const prefersReducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
// Modo liviano para celulares y compus con pocos núcleos: menos nieve, sin
// desenfoques y lucecitas que se redibujan menos veces (ver .lite en style.css)
const LITE = matchMedia('(pointer: coarse)').matches || (navigator.hardwareConcurrency || 8) <= 4;
document.documentElement.classList.toggle('lite', LITE);

let introTimer;
let bubbleTimer;
let hintTimers = [];
let opening = false;
let openedCount = 0;
const symbolicOrder = SYMBOLIC.map((_, i) => i).filter(i => !SYMBOLIC[i].ultimo);
for (let i = symbolicOrder.length - 1; i > 0; i--) {
  const j = Math.floor(Math.random() * (i + 1));
  [symbolicOrder[i], symbolicOrder[j]] = [symbolicOrder[j], symbolicOrder[i]];
}
symbolicOrder.push(...SYMBOLIC.map((_, i) => i).filter(i => SYMBOLIC[i].ultimo));
const lineIndex = {};

/* ---------- Construcción de la escena ---------- */

function svgEl(tag, attrs) {
  const el = document.createElementNS(SVG_NS, tag);
  Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
  return el;
}

function buildStars() {
  const stars = document.getElementById('stars');
  for (let i = 0; i < 90; i++) {
    const star = svgEl('circle', {
      cx: Math.random() * 1600,
      cy: Math.random() * 560,
      r: 0.6 + Math.random() * 1.6,
      fill: '#fffafc',
      class: 'star'
    });
    star.style.animationDelay = `${-Math.random() * 3}s`;
    stars.appendChild(star);
  }
}

function buildRoofLights() {
  const group = document.getElementById('roofLights');
  let i = 0;
  for (let x = 622; x <= 980; x += 26) {
    if (Math.abs(x - 800) < 14) continue;
    const light = svgEl('circle', {
      cx: x,
      cy: 458 + Math.abs(x - 800) * 0.87,
      r: 5,
      fill: LIGHT_COLORS[i % LIGHT_COLORS.length],
      class: 'roof-light'
    });
    light.style.animationDelay = `${(i % 3) * 0.45}s`;
    group.appendChild(light);
    i++;
  }
}

function buildSnow() {
  const snowfall = document.getElementById('snowfall');
  for (let i = 0; i < (LITE ? 30 : 70); i++) {
    const flake = document.createElement('span');
    const size = 2 + Math.random() * 4;
    flake.className = 'flake';
    flake.style.left = `${Math.random() * 100}%`;
    flake.style.width = flake.style.height = `${size}px`;
    flake.style.opacity = 0.4 + Math.random() * 0.5;
    flake.style.animationDuration = `${6 + Math.random() * 6}s`;
    flake.style.animationDelay = `${-Math.random() * 12}s`;
    flake.style.setProperty('--drift', `${-40 + Math.random() * 80}px`);
    snowfall.appendChild(flake);
  }
}

function buildGarland() {
  const sag = x => 12 + 62 * Math.sin(Math.PI * ((x * 3) % 1));
  const points = [];
  for (let i = 0; i <= 100; i++) points.push(`${i * 10},${sag(i / 100).toFixed(1)}`);
  const d = `M${points.join(' L')}`;
  document.getElementById('garlandPath').setAttribute('d', d);
  document.getElementById('garlandShine').setAttribute('d', d);

  const lights = document.getElementById('garlandLights');
  const count = 18;
  for (let i = 0; i < count; i++) {
    const x = (i + 0.5) / count;
    const light = document.createElement('span');
    light.className = 'garland-light';
    light.style.left = `${x * 100}%`;
    light.style.top = `${sag(x)}%`;
    light.style.setProperty('--c', LIGHT_COLORS[i % LIGHT_COLORS.length]);
    light.style.animationDelay = `${(i % 3) * 0.45}s`;
    lights.appendChild(light);
  }
}

// Adornos colgando del techo: x en % del ancho, largo del hilo en svh.
// `desk` = solo en pantallas grandes (en celular no caben todos).
const HANGINGS = [
  { x: 5, len: 12, type: 'star' },
  { x: 15, len: 19, type: 'ball', color: '#e0314f', desk: true },
  { x: 33, len: 10, type: 'snow', desk: true },
  { x: 47, len: 6, type: 'mistletoe' },
  { x: 63, len: 13, type: 'ball', color: '#f2c14e' },
  { x: 76, len: 8, type: 'snow' },
  { x: 90, len: 17, type: 'star', desk: true },
  { x: 95, len: 6, type: 'ball', color: '#ff6f91' }
];

const HANGING_SVG = {
  star: () => '<svg viewBox="0 0 40 40"><path d="M20 2 L25 15 L39 15 L28 24 L32 38 L20 30 L8 38 L12 24 L1 15 L15 15Z" fill="#ffd166" stroke="#fff3b0" stroke-width="1.5"/></svg>',
  ball: c => `<svg viewBox="0 0 40 46"><rect x="15" y="0" width="10" height="7" rx="2" fill="#c8a24e"/><circle cx="20" cy="26" r="18" fill="${c}"/>
    <path d="M4 24 Q20 32 36 24" stroke="#fffafc" stroke-width="2.5" fill="none" opacity=".7"/><ellipse cx="13" cy="18" rx="4" ry="6" fill="#fff" opacity=".35"/></svg>`,
  snow: () => '<svg viewBox="0 0 40 40"><g stroke="#fffafc" stroke-width="3" stroke-linecap="round"><path d="M20 2 V38 M4 11 L36 29 M4 29 L36 11"/><path d="M15 6 L20 10 L25 6 M15 34 L20 30 L25 34" fill="none"/></g></svg>',
  mistletoe: () => `<svg viewBox="0 0 40 44"><path d="M20 0 V12" stroke="#c8243a" stroke-width="3"/>
    <path d="M20 12 l-8 -6 l1 8z M20 12 l8 -6 l-1 8z" fill="#e0314f"/>
    <ellipse cx="11" cy="26" rx="6" ry="12" fill="#2a8a55" transform="rotate(35 11 26)"/><ellipse cx="29" cy="26" rx="6" ry="12" fill="#1f6b43" transform="rotate(-35 29 26)"/>
    <ellipse cx="20" cy="30" rx="6" ry="12" fill="#2a8a55"/><circle cx="16" cy="18" r="3" fill="#fffafc"/><circle cx="22" cy="17" r="3" fill="#fffafc"/><circle cx="19" cy="22" r="3" fill="#fffafc"/></svg>`
};

// `slots` = cuántos banderines caben a lo ancho (las letras quedan centradas)
function buildBanner(id, text, slots = text.length) {
  const colors = ['#c8243a', '#1f6b43', '#f2c14e'];
  const slotW = 600 / slots;
  const flagW = slotW * 0.86;
  const offset = (slots - text.length) / 2;
  let flags = '<path d="M0 10 Q300 50 600 10" fill="none" stroke="#f2c14e" stroke-width="2"/>';
  [...text].forEach((letter, i) => {
    if (letter === ' ') return;
    const t = (i + offset + 0.5) / slots;
    const x = t * 600;
    const y = 10 + 40 * t * (1 - t) * 2;
    flags += `<g class="banner-flag" style="animation-delay:${-i * 0.3}s">
      <path d="M${x - flagW / 2} ${y} H${x + flagW / 2} L${x} ${y + flagW * 1.3}Z" fill="${colors[i % colors.length]}"/>
      <text x="${x}" y="${y + flagW * 0.58}" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="800"
        font-size="${flagW * 0.5}" fill="#fffafc">${letter}</text>
    </g>`;
  });
  document.getElementById(id).innerHTML = flags;
}

function buildCabinDecor() {
  document.getElementById('hangings').innerHTML = HANGINGS.map((h, i) => `
    <div class="hanging ${h.desk ? 'desk-only' : ''}" style="--x:${h.x}%;--len:${h.len}svh;--speed:${3 + (i % 3)}s;animation-delay:${-i * 0.7}s">
      <span class="string"></span>${HANGING_SVG[h.type](h.color)}
    </div>`).join('');

  // Banderines "FELIZ NAVIDAD" colgando de un hilo curvo (en celular, en dos filas)
  buildBanner('banner', 'FELIZ NAVIDAD');
  buildBanner('bannerTop', 'FELIZ', 7);
  buildBanner('bannerBottom', 'NAVIDAD', 7);

  // Hojas de las coronas (pared y ventana)
  let leaves = '';
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const x = 50 + Math.cos(a) * 32;
    const y = 50 + Math.sin(a) * 32;
    leaves += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="11" ry="7" fill="${i % 2 ? '#1f6b43' : '#2a8a55'}"
      transform="rotate(${(a * 180 / Math.PI + 90).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`;
    if (i % 3 === 0) leaves += `<circle cx="${(50 + Math.cos(a + 0.2) * 36).toFixed(1)}" cy="${(50 + Math.sin(a + 0.2) * 36).toFixed(1)}" r="3.5" fill="#e0314f"/>`;
  }
  document.getElementById('wreathLeaves').innerHTML = leaves;
  document.querySelector('.window-wreath .wreath-ring').innerHTML = leaves;
}

function buildTreeDecor() {
  const garlands = document.getElementById('treeGarlands');
  const lights = document.getElementById('treeLights');
  let n = 0;
  TREE_GARLANDS.forEach(([x0, y0, cx, cy, x1, y1]) => {
    garlands.appendChild(svgEl('path', { d: `M${x0} ${y0} Q${cx} ${cy} ${x1} ${y1}` }));
    for (let t = 0.08; t < 1; t += 0.14) {
      const u = 1 - t;
      const light = svgEl('circle', {
        cx: u * u * x0 + 2 * u * t * cx + t * t * x1,
        cy: u * u * y0 + 2 * u * t * cy + t * t * y1 + 4,
        r: 4.5,
        fill: LIGHT_COLORS[n % LIGHT_COLORS.length],
        class: 'tree-light'
      });
      light.style.animationDelay = `${(n % 4) * 0.3}s`;
      lights.appendChild(light);
      n++;
    }
  });
}

function spine(x, y, w, h, c, bands = true) {
  const gold = bands
    ? `<rect x="${x}" y="${y + 8}" width="${w}" height="3" fill="#f2c14e" opacity=".75"/>
       <rect x="${x}" y="${y + h - 12}" width="${w}" height="3" fill="#f2c14e" opacity=".75"/>`
    : '';
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${c}"/>${gold}
    <rect x="${x + w * 0.25}" y="${y + h * 0.35}" width="${w * 0.5}" height="${h * 0.22}" rx="1.5" fill="#fffafc" opacity=".18"/>`;
}

function shelfDeco(type, x, b, w) {
  const cx = x + w / 2;
  switch (type) {
    case 'globe':
      return `<rect x="${x + 8}" y="${b - 14}" width="${w - 16}" height="14" rx="3" fill="#6b3f26"/>
        <circle cx="${cx}" cy="${b - 33}" r="19" fill="#cfe6ff" fill-opacity=".3" stroke="#fffafc" stroke-opacity=".5" stroke-width="2"/>
        <path d="M${cx} ${b - 46} L${cx + 9} ${b - 22} H${cx - 9}Z" fill="#1f6b43"/>
        <circle cx="${cx - 8}" cy="${b - 40}" r="1.5" fill="#fff"/><circle cx="${cx + 7}" cy="${b - 36}" r="1.5" fill="#fff"/>
        <path d="M${cx - 12} ${b - 40} Q${cx - 10} ${b - 48} ${cx - 3} ${b - 49}" stroke="#fff" stroke-opacity=".7" stroke-width="2" fill="none"/>`;
    case 'plant': {
      const petals = [0, 72, 144, 216, 288].map(a =>
        `<ellipse cx="${cx}" cy="${b - 44}" rx="6" ry="13" fill="#c8243a" transform="rotate(${a} ${cx} ${b - 34})"/>`).join('');
      return `<path d="M${x + 6} ${b - 22} H${x + w - 6} L${x + w - 10} ${b} H${x + 10}Z" fill="#b2455e"/>
        ${petals}<circle cx="${cx}" cy="${b - 34}" r="4" fill="#f2c14e"/>`;
    }
    case 'frame':
      return `<rect x="${x}" y="${b - 70}" width="${w}" height="70" rx="3" fill="#c8a24e"/>
        <rect x="${x + 6}" y="${b - 64}" width="${w - 12}" height="58" fill="#ffd6e1"/>
        <path d="M${cx} ${b - 22} C${cx - 16} ${b - 32} ${cx - 12} ${b - 46} ${cx - 5} ${b - 46} C${cx - 2} ${b - 46} ${cx} ${b - 43} ${cx} ${b - 41} C${cx} ${b - 43} ${cx + 2} ${b - 46} ${cx + 5} ${b - 46} C${cx + 12} ${b - 46} ${cx + 16} ${b - 32} ${cx} ${b - 22}Z" fill="#ff6f91"/>`;
    case 'stack':
      return `<rect x="${x + 2}" y="${b - 12}" width="${w - 2}" height="12" rx="2" fill="#8f1f3a"/>
        <rect x="${x + 5}" y="${b - 24}" width="${w - 8}" height="12" rx="2" fill="#c8a24e"/>
        <rect x="${x}" y="${b - 36}" width="${w - 4}" height="12" rx="2" fill="#2a5a45"/>`;
    case 'candle':
      return `<ellipse cx="${cx}" cy="${b - 3}" rx="${w / 2}" ry="4" fill="#c8a24e"/>
        <rect x="${cx - 6}" y="${b - 38}" width="12" height="35" rx="2" fill="#fffafc"/>
        <circle cx="${cx}" cy="${b - 46}" r="12" fill="#ffd166" opacity=".25"/>
        <path class="flame" d="M${cx} ${b - 38} C${cx - 6} ${b - 42} ${cx - 3} ${b - 50} ${cx} ${b - 54} C${cx + 3} ${b - 50} ${cx + 6} ${b - 42} ${cx} ${b - 38}Z" fill="#ffd166"/>`;
  }
  return '';
}

/* Peluches sorpresa: salen de la flor de Pascua y se quedan en la repisa de arriba.
   Se guardan en el navegador (localStorage), así que siguen ahí al volver a entrar. */
const PLUSH_KEY = 'navidad-peluches';
let plushiesOut = false;
try {
  // index.html?reiniciar vuelve a esconder los peluches (para probar la sorpresa otra vez)
  if (new URLSearchParams(location.search).has('reiniciar')) localStorage.removeItem(PLUSH_KEY);
  plushiesOut = localStorage.getItem(PLUSH_KEY) === '1';
} catch (e) {}

const PLUSH_FLOWER_X = 182; // centro de la flor en la librería (viewBox 300x520)
const PLUSHIES = [
  {
    nombre: 'princesita Sofía', x: 204, y: 58,
    svg: `
      <path d="M5 30 C3 12 35 12 33 30 V48 C33 52 5 52 5 48Z" fill="#8a4a2e" stroke="#5b2e1c" stroke-width="1.5"/>
      <circle cx="8" cy="50" r="4" fill="#f6c9a8"/><circle cx="30" cy="50" r="4" fill="#f6c9a8"/>
      <path d="M8 44 L4 68 Q19 72 34 68 L30 44Z" fill="#b48be6" stroke="#8a62c4" stroke-width="1.5"/>
      <path d="M12 50 L10 66 M19 48 V69 M26 50 L28 66" stroke="#9b6fd6" stroke-width="1.2"/>
      <rect x="12" y="39" width="14" height="10" rx="3" fill="#c9a7ff" stroke="#8a62c4" stroke-width="1.2"/>
      <circle cx="19" cy="27" r="12" fill="#f6c9a8" stroke="#d9a383" stroke-width="1"/>
      <path d="M7 26 C8 14 30 14 31 26 C26 20 20 19 19 22 C17 19 11 21 7 26Z" fill="#8a4a2e"/>
      <path d="M13 15 L15 9 L17 14 L19 7 L21 14 L23 9 L25 15Z" fill="#f2c14e" stroke="#c98a1c" stroke-width="1"/>
      <circle cx="19" cy="9" r="1.3" fill="#ff6f91"/>
      <circle cx="15" cy="28" r="1.9" fill="#2a1620"/><circle cx="23" cy="28" r="1.9" fill="#2a1620"/>
      <circle cx="15.6" cy="27.3" r=".6" fill="#fff"/><circle cx="23.6" cy="27.3" r=".6" fill="#fff"/>
      <ellipse cx="12" cy="32" rx="2.6" ry="1.5" fill="#ff8fb1" opacity=".6"/><ellipse cx="26" cy="32" rx="2.6" ry="1.5" fill="#ff8fb1" opacity=".6"/>
      <path d="M17 33 q2 2 4 0" stroke="#9b3a3a" stroke-width="1.2" fill="none" stroke-linecap="round"/>
      <circle cx="19" cy="41" r="2.4" fill="#ff6f91" stroke="#f2c14e" stroke-width="1"/>`
  },
  {
    nombre: 'Olaf', x: 244, y: 58,
    svg: `
      <path d="M19 8 V1 M19 6 L15 2 M19 6 L23 3" stroke="#5b3a29" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M11 40 L2 33 M4 34.5 L1.5 30 M27 40 L36 33 M34 34.5 L36.5 30" stroke="#5b3a29" stroke-width="2" stroke-linecap="round"/>
      <ellipse cx="13" cy="68.5" rx="4.5" ry="2.2" fill="#fffafc" stroke="#cfd6f0" stroke-width="1"/>
      <ellipse cx="25" cy="68.5" rx="4.5" ry="2.2" fill="#fffafc" stroke="#cfd6f0" stroke-width="1"/>
      <ellipse cx="19" cy="57" rx="14" ry="12" fill="#fffafc" stroke="#cfd6f0" stroke-width="1.5"/>
      <ellipse cx="19" cy="41" rx="9" ry="8" fill="#fffafc" stroke="#cfd6f0" stroke-width="1.5"/>
      <ellipse cx="19" cy="20" rx="12" ry="13" fill="#fffafc" stroke="#cfd6f0" stroke-width="1.5"/>
      <path d="M12 13.5 l4 -1.5 M26 13.5 l-4 -1.5" stroke="#3a2230" stroke-width="1.2" stroke-linecap="round"/>
      <circle cx="15" cy="18" r="1.9" fill="#2a1620"/><circle cx="23" cy="18" r="1.9" fill="#2a1620"/>
      <circle cx="15.6" cy="17.3" r=".6" fill="#fff"/><circle cx="23.6" cy="17.3" r=".6" fill="#fff"/>
      <path d="M19 21.5 L31 24 L19 25Z" fill="#ff8a3d"/>
      <path d="M12.5 27 Q19 34 25.5 27Z" fill="#3a2230"/>
      <rect x="17.5" y="27" width="3" height="2.6" rx=".6" fill="#fff"/>
      <circle cx="19" cy="38.5" r="1.4" fill="#2a1620"/><circle cx="19" cy="43" r="1.4" fill="#2a1620"/><circle cx="19" cy="54" r="1.6" fill="#2a1620"/>`
  }
];

// `pop` = recién salidos: hacen la animación de saltar desde la flor
function plushiesMarkup(pop) {
  return PLUSHIES.map(p => `
    <g transform="translate(${p.x} ${p.y})" aria-label="Peluche de ${p.nombre}">
      <g class="plushie ${pop ? 'pop' : ''}" style="--from:${PLUSH_FLOWER_X - (p.x + 19)}px">${p.svg}</g>
    </g>`).join('');
}

function releasePlushies(flower) {
  burst(flower, 14, ['✨', '♥', '⭐', '💜'], 0.45);
  flower.classList.remove('tapped');
  void flower.offsetWidth;
  flower.classList.add('tapped');
  if (plushiesOut) {
    // ya salieron: solo dan un saltito de alegría
    document.querySelectorAll('.plushie').forEach(p => {
      p.classList.remove('hop');
      void p.getBoundingClientRect();
      p.classList.add('hop');
    });
    return;
  }
  plushiesOut = true;
  try { localStorage.setItem(PLUSH_KEY, '1'); } catch (e) {}
  flower.classList.add('used');
  document.querySelector('#shelfCloseup > svg').insertAdjacentHTML('beforeend', plushiesMarkup(true));
  document.getElementById('shelfButton').innerHTML = bookshelfMarkup(false);
}

function drawerFront(x, y, w, h) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="#6b3f26"/>
    <rect x="${x + 10}" y="${y + 10}" width="${w - 20}" height="${h - 20}" rx="3" fill="#5b3423"/>
    <rect x="${x + w / 2 - 16}" y="${y + h / 2 - 5}" width="32" height="10" rx="5" fill="#c8a24e"/>`;
}

// Posición en % dentro de la librería (viewBox 300x520)
const pct = ({ x, y, w, h }) => `--x:${x / 3}%;--y:${y / 5.2}%;--w:${w / 3}%;--h:${h / 5.2}%`;

// Dibuja la librería. En la sala es un solo dibujo; en la vista de cerca (`interactive`)
// los 3 libros especiales y los cajones son botones que se pueden tocar.
function bookshelfMarkup(interactive) {
  const items = [];
  const books = [];
  const frames = [];
  const flowers = [];
  let n = 0;
  SHELVES.forEach(({ bottom: b, items: list }) => {
    let x = 22;
    list.forEach(item => {
      if (item.gap) {
        x += item.gap;
        return;
      }
      if (item.deco === 'frame' && interactive) {
        frames.push({ x, y: b - 70, w: item.w, h: 70 });
      } else if (item.deco === 'plant' && interactive) {
        flowers.push({ x, y: b - 60, w: item.w, h: 60 });
      } else if (item.deco) {
        items.push(shelfDeco(item.deco, x, b, item.w));
      } else if (item.lean) {
        items.push(`<g transform="rotate(16 ${x} ${b})">${spine(x, b - item.h, item.w, item.h, item.c)}</g>`);
        x += 18;
      } else if (item.book && interactive) {
        books.push({ ...item, x, y: b - item.h });
      } else {
        items.push(spine(x, b - item.h, item.w, item.h, item.c, item.book || n++ % 3 !== 1));
      }
      x += item.w;
    });
  });

  DRAWERS.forEach(d => {
    items.push(`<rect x="${d.x}" y="${d.y}" width="${d.w}" height="${d.h}" fill="#140806"/>`);
    if (!interactive) items.push(drawerFront(d.x, d.y, d.w, d.h));
  });

  const lights = [];
  for (let i = 0; i < 9; i++) {
    const t = (i + 0.5) / 9;
    const local = (t * 2) % 1;
    lights.push(`<circle class="shelf-light" cx="${-4 + t * 308}" cy="${25 + 52 * local * (1 - local)}" r="4"
      fill="${LIGHT_COLORS[i % LIGHT_COLORS.length]}" style="animation-delay:${(i % 3) * 0.4}s"/>`);
  }

  const svg = `<svg viewBox="0 0 300 520" aria-hidden="true">
    <rect x="0" y="10" width="300" height="510" rx="6" fill="#5b3423"/>
    <rect x="16" y="26" width="268" height="470" fill="#2e1712"/>
    <rect x="16" y="26" width="40" height="470" fill="#000" opacity=".2"/>
    <rect x="244" y="26" width="40" height="470" fill="#000" opacity=".2"/>
    <rect x="10" y="128" width="280" height="12" fill="#6b3f26"/>
    <rect x="10" y="248" width="280" height="12" fill="#6b3f26"/>
    <rect x="10" y="368" width="280" height="12" fill="#6b3f26"/>
    <rect x="0" y="488" width="300" height="32" rx="4" fill="#6b3f26"/>
    ${items.join('')}
    ${plushiesOut ? plushiesMarkup(false) : ''}
    <rect x="-8" y="0" width="316" height="22" rx="5" fill="#7a4a2e"/>
    <path d="M-4 20 Q75 46 150 20 Q225 46 304 20" fill="none" stroke="#1f6b43" stroke-width="8" stroke-linecap="round"/>
    ${lights.join('')}
  </svg>`;
  if (!interactive) return svg;

  const bookButtons = books.map(bk => `
    <button class="book hotspot" data-say="book" data-book="${bk.book}" aria-label="Libro" style="${pct(bk)}">
      <svg viewBox="0 0 ${bk.w} ${bk.h}" preserveAspectRatio="none" aria-hidden="true">${spine(0, 0, bk.w, bk.h, bk.c)}</svg>
    </button>`);

  const drawerButtons = DRAWERS.map(d => `
    <button class="drawer hotspot" data-drawer="${d.drawer}" aria-label="Cajón ${d.drawer}" style="${pct(d)}">
      <svg viewBox="0 0 ${d.w} ${d.h}" preserveAspectRatio="none" aria-hidden="true">
        <path class="drawer-inside" d="M4 0 H${d.w - 4} L${d.w - 12} ${d.h * 0.55} H12Z" fill="#7a4a2e"/>
        <g class="drawer-front">${drawerFront(0, 0, d.w, d.h)}</g>
      </svg>
    </button>`);

  // El portarretrato: al tocarlo se ve la foto de libros/3/foto.jpg
  const frameButtons = frames.map(f => `
    <button id="shelfFrame" class="frame-btn hotspot" aria-label="Portarretrato" style="${pct(f)}">
      <svg viewBox="0 0 ${f.w} ${f.h}" preserveAspectRatio="none" aria-hidden="true">${shelfDeco('frame', 0, f.h, f.w)}</svg>
    </button>`);

  // La flor de Pascua: al tocarla salen los peluches
  const flowerButtons = flowers.map(f => `
    <button id="shelfFlower" class="flower-btn hotspot ${plushiesOut ? 'used' : ''}" aria-label="Flor de Pascua" style="${pct(f)}">
      <svg viewBox="0 0 ${f.w} ${f.h}" aria-hidden="true">${shelfDeco('plant', 0, f.h, f.w)}</svg>
    </button>`);

  return svg + bookButtons.join('') + drawerButtons.join('') + frameButtons.join('') + flowerButtons.join('');
}

function buildBookshelf() {
  document.getElementById('shelfButton').innerHTML = bookshelfMarkup(false);
  document.getElementById('shelfCloseup').innerHTML = bookshelfMarkup(true);
}

function giftSVG() {
  return `<svg viewBox="0 0 100 100" aria-hidden="true">
    <ellipse class="gift-shadow" cx="50" cy="96" rx="44" ry="5"/>
    <g class="gift-box">
      <rect class="wrap" x="12" y="42" width="76" height="54" rx="4"/>
      <rect class="shade" x="12" y="42" width="76" height="9"/>
      <rect class="ribbon" x="44" y="42" width="12" height="54"/>
    </g>
    <g class="gift-lid">
      <rect class="wrap" x="6" y="30" width="88" height="16" rx="4"/>
      <rect class="ribbon" x="44" y="30" width="12" height="16"/>
      <path class="ribbon" d="M50 31 C34 6 12 20 30 31Z M50 31 C66 6 88 20 70 31Z"/>
    </g>
  </svg>`;
}

function renderGifts() {
  document.getElementById('gifts').innerHTML = GIFTS.map(g => `
    <button class="gift hotspot" aria-label="Regalo"
      style="--x:${g.x};--y:${g.y};--w:${g.w};--wrap:${g.wrap};--ribbon:${g.ribbon}"
    >${giftSVG()}</button>`).join('');
}

/* ---------- Dibujos de los regalos simbólicos ---------- */

const INK = '#3a2230';

function kawaiiFace(cx, cy, happy) {
  const eyes = happy
    ? `<path d="M${cx - 15} ${cy} q5 -6 10 0 M${cx + 5} ${cy} q5 -6 10 0" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`
    : `<circle cx="${cx - 10}" cy="${cy}" r="4" fill="${INK}"/><circle cx="${cx + 10}" cy="${cy}" r="4" fill="${INK}"/>
       <circle cx="${cx - 9}" cy="${cy - 1.5}" r="1.3" fill="#fff"/><circle cx="${cx + 11}" cy="${cy - 1.5}" r="1.3" fill="#fff"/>`;
  return `${eyes}
    <path d="M${cx - 5} ${cy + 8} q5 5 10 0" stroke="${INK}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <ellipse cx="${cx - 18}" cy="${cy + 8}" rx="6" ry="3.5" fill="#ff6f91" opacity=".45"/>
    <ellipse cx="${cx + 18}" cy="${cy + 8}" rx="6" ry="3.5" fill="#ff6f91" opacity=".45"/>`;
}

function sparkles(points) {
  return points.map(([x, y, s]) =>
    `<path class="sparkle" d="M${x} ${y - s} Q${x} ${y} ${x + s} ${y} Q${x} ${y} ${x} ${y + s} Q${x} ${y} ${x - s} ${y} Q${x} ${y} ${x} ${y - s}Z" fill="#ffd166"/>`).join('');
}

function squishiesArt() {
  return `<svg viewBox="0 0 200 160">
    <g class="squish">
      <ellipse cx="62" cy="108" rx="42" ry="36" fill="#ffb3c7"/>
      <ellipse cx="50" cy="92" rx="14" ry="8" fill="#fff" opacity=".35"/>
      <path d="M62 73 q10 -16 26 -12 q-8 16 -26 12z" fill="#7bd389"/>
      ${kawaiiFace(62, 108, false)}
    </g>
    <g class="squish">
      <ellipse cx="140" cy="112" rx="40" ry="32" fill="#ffe08a"/>
      <ellipse cx="128" cy="98" rx="12" ry="7" fill="#fff" opacity=".4"/>
      ${kawaiiFace(140, 110, true)}
    </g>
    <g class="squish">
      <ellipse cx="100" cy="134" rx="28" ry="22" fill="#a8ecd0"/>
      <ellipse cx="92" cy="124" rx="8" ry="5" fill="#fff" opacity=".4"/>
      ${kawaiiFace(100, 132, false)}
    </g>
    ${sparkles([[24, 40, 8], [178, 50, 7], [104, 30, 6]])}
  </svg>`;
}

function kitchenArt() {
  return `<svg viewBox="0 0 200 170">
    <path class="steam" d="M66 20 q-4 -6 0 -12 q4 -6 0 -10" stroke="#fffafc" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/>
    <path class="steam" d="M80 20 q-4 -6 0 -12 q4 -6 0 -10" stroke="#fffafc" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/>
    <rect x="46" y="24" width="108" height="32" rx="8" fill="#ffe3ec"/>
    <circle cx="70" cy="40" r="7" fill="#ff6f91"/><circle cx="100" cy="40" r="7" fill="#7cc6ff"/><circle cx="130" cy="40" r="7" fill="#ffd166"/>
    <rect x="40" y="60" width="120" height="100" rx="10" fill="#ffc2d4"/>
    <rect x="34" y="52" width="132" height="14" rx="6" fill="#fffafc"/>
    <rect x="56" y="78" width="88" height="62" rx="8" fill="#fffafc" stroke="#ff9ab5" stroke-width="4"/>
    <rect x="66" y="92" width="68" height="38" rx="6" fill="#2a1540" opacity=".85"/>
    <path d="M74 98 l12 0 l-16 22" stroke="#fff" stroke-width="3" opacity=".35" fill="none"/>
    <rect x="76" y="83" width="48" height="5" rx="2.5" fill="#ff6f91"/>
    <rect x="48" y="158" width="14" height="8" rx="3" fill="#c8243a"/><rect x="138" y="158" width="14" height="8" rx="3" fill="#c8243a"/>
    <rect x="54" y="28" width="38" height="26" rx="5" fill="#7cc6ff"/>
    <rect x="46" y="34" width="10" height="5" rx="2.5" fill="#5aa9e6"/><rect x="90" y="34" width="10" height="5" rx="2.5" fill="#5aa9e6"/>
    <ellipse cx="73" cy="28" rx="21" ry="4.5" fill="#5aa9e6"/><circle cx="73" cy="23" r="3.5" fill="#5aa9e6"/>
    <ellipse cx="126" cy="52" rx="23" ry="6" fill="#4a4458"/>
    <rect x="146" y="49" width="28" height="5" rx="2.5" fill="#4a4458"/>
    <ellipse cx="124" cy="49" rx="12" ry="4" fill="#fff"/><circle cx="126" cy="48" r="4" fill="#ffc94d"/>
    ${sparkles([[20, 70, 7], [182, 96, 8]])}
  </svg>`;
}

function unicornArt() {
  return `<svg viewBox="0 0 200 200">
    <g class="plush">
      <circle cx="156" cy="150" r="12" fill="#c9a7ff"/><circle cx="166" cy="164" r="10" fill="#a8d8ff"/><circle cx="160" cy="178" r="9" fill="#ffb3c7"/>
      <ellipse cx="100" cy="150" rx="52" ry="40" fill="#fff5fb"/>
      <ellipse cx="52" cy="146" rx="13" ry="19" fill="#fff5fb" transform="rotate(20 52 146)"/>
      <ellipse cx="148" cy="146" rx="13" ry="19" fill="#fff5fb" transform="rotate(-20 148 146)"/>
      <ellipse cx="72" cy="182" rx="17" ry="12" fill="#fff5fb"/><ellipse cx="128" cy="182" rx="17" ry="12" fill="#fff5fb"/>
      <ellipse cx="72" cy="185" rx="9" ry="6" fill="#ffc2d4"/><ellipse cx="128" cy="185" rx="9" ry="6" fill="#ffc2d4"/>
      <path d="M120 54 L134 26 L144 60Z" fill="#fff5fb"/><path d="M126 52 L134 36 L139 56Z" fill="#ffc2d4"/>
      <path d="M92 50 L100 8 L108 50Z" fill="#ffd166"/>
      <path d="M95 38 L106 34 M96 28 L104 25 M98 19 L102 17" stroke="#f2a93b" stroke-width="2.5" stroke-linecap="round"/>
      <circle cx="100" cy="90" r="46" fill="#fff5fb"/>
      <ellipse cx="100" cy="110" rx="26" ry="17" fill="#ffe3ef"/>
      <ellipse cx="92" cy="110" rx="2.5" ry="3.5" fill="#e79ab8"/><ellipse cx="108" cy="110" rx="2.5" ry="3.5" fill="#e79ab8"/>
      <circle cx="80" cy="52" r="15" fill="#c9a7ff"/><circle cx="64" cy="64" r="15" fill="#ffb3c7"/>
      <circle cx="56" cy="82" r="13" fill="#a8d8ff"/><circle cx="58" cy="100" r="11" fill="#b8f0d0"/>
      <circle cx="96" cy="48" r="11" fill="#ffb3c7"/>
      <path d="M78 90 q6 -7 12 0 M110 90 q6 -7 12 0" stroke="${INK}" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <ellipse cx="74" cy="102" rx="7" ry="4" fill="#ff8fb1" opacity=".55"/><ellipse cx="126" cy="102" rx="7" ry="4" fill="#ff8fb1" opacity=".55"/>
      <path d="M94 120 q6 5 12 0" stroke="${INK}" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    </g>
    ${sparkles([[30, 40, 8], [172, 70, 7], [168, 22, 6]])}
  </svg>`;
}

function robuxArt() {
  return `<svg viewBox="0 0 200 150">
    <defs>
      <linearGradient id="robuxCard" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#2b2f3a"/><stop offset="1" stop-color="#14161c"/>
      </linearGradient>
      <linearGradient id="robuxCoin" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#ffe27a"/><stop offset="1" stop-color="#f2a93b"/>
      </linearGradient>
    </defs>
    <g class="plush">
      <rect x="22" y="22" width="156" height="104" rx="14" fill="url(#robuxCard)" transform="rotate(-6 100 74)"/>
      <rect x="22" y="22" width="156" height="104" rx="14" fill="none" stroke="#fffafc" stroke-opacity=".25" stroke-width="2" transform="rotate(-6 100 74)"/>
      <text x="118" y="112" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="800" font-size="18" letter-spacing="3" fill="#fffafc" transform="rotate(-6 100 74)">ROBUX</text>
      <rect x="64" y="34" width="56" height="56" rx="12" fill="url(#robuxCoin)" stroke="#c98a1c" stroke-width="3" transform="rotate(12 92 62)"/>
      <rect x="76" y="46" width="32" height="32" rx="6" fill="none" stroke="#c98a1c" stroke-width="4" transform="rotate(12 92 62)"/>
      <text x="92" y="70" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="800" font-size="18" fill="#8a5a10" transform="rotate(12 92 62)">R$</text>
    </g>
    ${sparkles([[24, 24, 8], [184, 36, 7], [176, 130, 6]])}
  </svg>`;
}

/* ---------- Navegación ---------- */

function showScreen(id, updateHash = true) {
  if (id !== 'intro') clearTimeout(introTimer);
  if (id !== 'sala') clearHints();
  screens.forEach(screen => screen.classList.toggle('active', screen.id === id));
  window.scrollTo(0, 0);
  if (updateHash) history.pushState({ screen: id }, '', `#${id}`);
}

// Los navegadores no dejan sonar música hasta que la persona toca la pantalla,
// así que empieza con el primer toque (por ejemplo, en "Saltar" o en la sala).
// Suenan dos cosas en loop: la música navideña y, más bajito, la fogata.
const fire = document.getElementById('fireSound');
const AMBIENT = [music, fire];
music.volume = 0.6;
fire.volume = 0.22;

// En iPhone/iPad no se puede cambiar `volume` (siempre suena al 100%), así que ahí
// el volumen se baja con Web Audio. Solo funciona con la página publicada (https).
const volumeIsFixed = (() => { const a = new Audio(); a.volume = 0.5; return a.volume !== 0.5; })();
let ambientGainReady = false;
function setupAmbientGain() {
  if (ambientGainReady || !volumeIsFixed || !location.protocol.startsWith('http')) return;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;
  ambientGainReady = true;
  const ctx = new Ctx();
  [[music, 0.6], [fire, 0.22]].forEach(([el, level]) => {
    const gain = ctx.createGain();
    gain.gain.value = level;
    ctx.createMediaElementSource(el).connect(gain).connect(ctx.destination);
  });
  ctx.resume();
}

let musicStarted = false;
function startMusic() {
  if (musicStarted) return;
  musicStarted = true;
  setupAmbientGain();
  AMBIENT.forEach(a => a.play().catch(() => { musicStarted = false; }));
}

// La grabadora y los videos del álbum pausan el ambiente y luego lo devuelven
function pauseAmbient() {
  if (AMBIENT.some(a => !a.paused)) musicWasPlaying = true;
  AMBIENT.forEach(a => a.pause());
}

function startIntro() {
  startMusic();
  if (prefersReducedMotion) return enterRoom(false);
  showScreen('intro', false);
  intro.classList.remove('play');
  void intro.offsetWidth; // reinicia las animaciones
  intro.classList.add('play');
  introTimer = setTimeout(enterRoom, INTRO_DURATION);
}

function enterRoom(updateHash = true) {
  showScreen('sala', updateHash);
  intro.classList.remove('play');
  closeShelf(false);
  closeReveal();
  resetPassage();
  stopDisc();
  room.classList.remove('enter');
  void room.offsetWidth;
  room.classList.add('enter');
  startHints();
}

/* ---------- La librería de cerca ---------- */

// La cámara se acerca: la sala se agranda hasta que la librería queda justo donde
// está la librería de la vista de cerca, y en ese momento aparece esa vista.
function openShelf(updateHash = true) {
  if (room.classList.contains('shelf-open')) return;
  bubble.hidden = true;
  const stage = room.querySelector('.stage');
  stage.getAnimations().forEach(a => a.finish()); // por si aún está el acercamiento de entrada
  const base = stage.getBoundingClientRect();
  const from = document.getElementById('shelfButton').getBoundingClientRect();
  const to = document.getElementById('shelfCloseup').getBoundingClientRect();
  const k = to.height / from.height;
  const dx = (to.left - base.left) - k * (from.left - base.left);
  const dy = (to.top - base.top) - k * (from.top - base.top);
  stage.style.transform = `translate(${dx}px, ${dy}px) scale(${k})`;
  room.classList.add('shelf-open');
  if (updateHash) history.pushState({ screen: 'libreria' }, '', '#libreria');
}

function closeShelf(updateHash = true) {
  if (!room.classList.contains('shelf-open')) return;
  bubble.hidden = true;
  closeRecorder();
  closeMp3();
  document.getElementById('frameView').classList.remove('show');
  room.querySelector('.stage').style.transform = '';
  room.classList.remove('shelf-open');
  room.querySelectorAll('.drawer.open').forEach(d => d.classList.remove('open'));
  if (updateHash) history.pushState({ screen: 'sala' }, '', '#sala');
}

function toggleDrawer(drawer) {
  const isOpen = drawer.classList.toggle('open');
  if (!isOpen) return (bubble.hidden = true);
  const config = DRAWERS.find(d => d.drawer === Number(drawer.dataset.drawer));
  if (config.recorder) return openRecorder();
  if (config.mp3) return openMp3();
  setTimeout(() => showBubble(drawer, config.say), 250);
}

/* ---------- El reproductor MP3 del cajón 2 (letra en cancion/letra.js) ---------- */

const mp3Audio = document.getElementById('mp3Audio');
const mp3 = document.getElementById('mp3');
const mp3View = document.getElementById('mp3View');
const mp3Lyrics = document.getElementById('mp3Lyrics');
const mp3PlayBtn = document.getElementById('mp3Play');
let mp3Lines = [];   // { t: segundos o null, text, el }
let mp3Current = -1;
let mp3Primed = null;

// Lee la letra: "[m:ss.x] texto" por línea; las líneas sin tiempo se reparten solas
function parseLyrics(raw) {
  const lines = [];
  String(raw || '').split(/\r?\n/).forEach(row => {
    const stamps = [...row.matchAll(/\[(\d+):(\d+(?:[.,]\d+)?)\]/g)];
    const [text, sub = ''] = row.replace(/\[[^\]]*\]/g, '').split('|').map(s => s.trim());
    if (!stamps.length) {
      if (text) lines.push({ t: null, text, sub });
      return;
    }
    stamps.forEach(m => lines.push({ t: Number(m[1]) * 60 + Number(m[2].replace(',', '.')), text, sub }));
  });
  lines.sort((a, b) => (a.t ?? Infinity) - (b.t ?? Infinity));
  // Si ninguna tiene tiempo se ordenan tal cual vinieron
  return lines;
}

function buildMp3() {
  const song = typeof CANCION !== 'undefined' ? CANCION : {};
  if (song.titulo) document.getElementById('mp3Title').textContent = song.titulo;
  if (song.artista) document.getElementById('mp3Artist').textContent = song.artista;
  mp3Lines = parseLyrics(song.letra);
  if (!mp3Lines.length) mp3Lines = [{ t: 0, text: '♪ ♪ ♪' }];
  mp3Lyrics.innerHTML = '';
  mp3Lines.forEach(line => {
    line.el = document.createElement('p');
    line.el.className = line.text ? 'mp3-line' : 'mp3-line gap';
    line.el.textContent = line.text || '♪';
    if (line.sub) {
      const sub = document.createElement('small');
      sub.textContent = line.sub;
      line.el.appendChild(sub);
    }
    mp3Lyrics.appendChild(line.el);
  });
  mp3Current = -1;
}

// Tiempos de las líneas: las que no tienen se reparten a lo largo de la canción
function mp3Times() {
  if (mp3Lines.every(l => l.t !== null)) return mp3Lines.map(l => l.t);
  const total = mp3Audio.duration || 0;
  return mp3Lines.map((l, i) => l.t ?? (total * i) / mp3Lines.length);
}

function syncLyrics(force = false) {
  const now = mp3Audio.currentTime;
  const times = mp3Times();
  let idx = -1;
  times.forEach((t, i) => { if (now + 0.15 >= t) idx = i; });
  if (idx === mp3Current && !force) return;
  mp3Current = idx;
  mp3Lines.forEach((l, i) => {
    l.el.classList.toggle('now', i === idx);
    l.el.classList.toggle('past', i < idx);
  });
  const target = mp3Lines[Math.max(idx, 0)].el;
  const top = target.offsetTop - mp3Lyrics.clientHeight / 2 + target.offsetHeight / 2;
  mp3Lyrics.scrollTo({ top: Math.max(0, top), behavior: force ? 'auto' : 'smooth' });
}

function primeMp3() {
  if (mp3Primed) return mp3Primed;
  mp3Audio.muted = true;
  mp3Primed = mp3Audio.play()
    .then(() => { mp3Audio.pause(); mp3Audio.currentTime = 0; })
    .catch(() => {})
    .finally(() => { mp3Audio.muted = false; });
  return mp3Primed;
}

function playMp3() {
  primeMp3().then(() => {
    stopDisc();
    pauseAmbient();
    mp3Audio.play().catch(() => {});
  });
}

function openMp3() {
  bubble.hidden = true;
  if (!mp3Lines.length) buildMp3();
  primeMp3();
  setTimeout(() => { mp3View.classList.add('show'); syncLyrics(true); }, 450);
  setTimeout(playMp3, 1500);
}

function closeMp3() {
  if (!mp3View.classList.contains('show')) return;
  mp3Audio.pause();
  mp3View.classList.remove('show');
  resumeMusic();
}

function seekMp3(seconds, absolute = false) {
  if (!mp3Audio.duration) return;
  const t = absolute ? seconds : mp3Audio.currentTime + seconds;
  mp3Audio.currentTime = Math.min(Math.max(0, t), mp3Audio.duration - 0.1);
  syncLyrics(true);
}

mp3Audio.addEventListener('play', () => {
  mp3.classList.add('playing');
  mp3PlayBtn.textContent = '❚❚';
  mp3PlayBtn.setAttribute('aria-label', 'Pausar');
});
mp3Audio.addEventListener('pause', () => {
  mp3.classList.remove('playing');
  mp3PlayBtn.textContent = '▶';
  mp3PlayBtn.setAttribute('aria-label', 'Reproducir');
});
mp3Audio.addEventListener('ended', () => {
  mp3Audio.currentTime = 0;
  syncLyrics(true);
  resumeMusic();
});
mp3Audio.addEventListener('timeupdate', () => {
  const total = mp3Audio.duration || 0;
  document.getElementById('mp3Bar').style.width = total ? `${(mp3Audio.currentTime / total) * 100}%` : '0';
  document.getElementById('mp3Now').textContent = formatTime(mp3Audio.currentTime);
  document.getElementById('mp3Total').textContent = total ? formatTime(total) : '–:––';
  syncLyrics();
});
mp3Audio.addEventListener('error', () => {
  document.getElementById('mp3Total').textContent = 'sin canción';
});

/* ---------- La grabadora del cajón ---------- */

const voice = document.getElementById('voiceNote');
const recorder = document.getElementById('recorder');
const recorderView = document.getElementById('recorderView');
const tapePlay = document.getElementById('tapePlay');
let primePromise = null;
let musicWasPlaying = false;

const formatTime = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

// En iPhone el audio solo puede sonar si se "desbloquea" dentro del mismo toque:
// se reproduce en silencio un instante y se pausa, para luego poder darle play solo.
function primeVoice() {
  if (primePromise) return primePromise;
  voice.muted = true;
  primePromise = voice.play()
    .then(() => { voice.pause(); voice.currentTime = 0; })
    .catch(() => {})
    .finally(() => { voice.muted = false; });
  return primePromise;
}

function playVoice() {
  primeVoice().then(() => {
    pauseAmbient();
    voice.play().catch(() => {}); // si el navegador no deja, ella puede tocar ▶
  });
}

function resumeMusic() {
  if (musicWasPlaying) AMBIENT.forEach(a => a.play().catch(() => {}));
  musicWasPlaying = false;
}

function openRecorder() {
  bubble.hidden = true;
  primeVoice();
  setTimeout(() => recorderView.classList.add('show'), 450);
  setTimeout(playVoice, 1500); // la tecla ▶ se aprieta sola cuando termina de subir
}

function closeRecorder() {
  if (!recorderView.classList.contains('show')) return;
  voice.pause();
  recorderView.classList.remove('show');
  resumeMusic();
}

voice.addEventListener('play', () => {
  recorder.classList.add('playing');
  recorder.classList.remove('paused');
  tapePlay.textContent = '❚❚';
  tapePlay.setAttribute('aria-label', 'Pausar');
});
voice.addEventListener('pause', () => {
  recorder.classList.remove('playing');
  recorder.classList.toggle('paused', !voice.ended && voice.currentTime > 0);
  tapePlay.textContent = '▶';
  tapePlay.setAttribute('aria-label', 'Reproducir');
});
voice.addEventListener('ended', () => {
  voice.currentTime = 0;
  resumeMusic();
});
voice.addEventListener('timeupdate', () => {
  const total = voice.duration || 0;
  document.getElementById('tapeBar').style.width = total ? `${(voice.currentTime / total) * 100}%` : '0';
  document.getElementById('tapeTime').textContent =
    `${formatTime(voice.currentTime)} / ${total ? formatTime(total) : '–:––'}`;
});

function seekVoice(event) {
  const bar = event.target.closest('.tape-progress');
  if (!voice.duration) return;
  const rect = bar.getBoundingClientRect();
  voice.currentTime = ((event.clientX - rect.left) / rect.width) * voice.duration;
}

/* ---------- La búsqueda del regalo ---------- */

function startHints() {
  clearHints();
  if (openedCount > 0) return updateHint();
  hint.textContent = 'Algo en esta sala es para ti… búscalo ✨';
  hintTimers.push(setTimeout(() => {
    hint.textContent = 'Pista: los regalos del árbol se pueden abrir 🎁';
  }, 25000));
  hintTimers.push(setTimeout(() => {
    room.querySelectorAll('.gift').forEach(g => g.classList.add('glow'));
  }, 60000));
}

function clearHints() {
  hintTimers.forEach(clearTimeout);
  hintTimers = [];
}

function updateHint() {
  const left = GIFTS.length - openedCount;
  hint.textContent =
    left > 1 ? `Te quedan ${left} regalos por abrir 🎁` :
    left === 1 ? 'Te queda un último regalo… 🎁' :
    '¡Feliz Navidad! ❤️';
}

function say(el, key) {
  const lines = LINES[key];
  const i = lineIndex[key] = ((lineIndex[key] ?? -1) + 1) % lines.length;
  showBubble(el, lines[i]);
}

function showBubble(el, text) {
  bubble.textContent = text;
  bubble.hidden = false;
  bubble.classList.remove('pop');
  void bubble.offsetWidth;
  bubble.classList.add('pop');

  const rect = el.getBoundingClientRect();
  const half = bubble.offsetWidth / 2 + 12;
  const x = Math.min(Math.max(rect.left + rect.width / 2, half), innerWidth - half);
  const y = Math.max(rect.top + 8, bubble.offsetHeight + 16);
  bubble.style.left = `${x}px`;
  bubble.style.top = `${y}px`;

  clearTimeout(bubbleTimer);
  bubbleTimer = setTimeout(() => { bubble.hidden = true; }, 2600);
}

function react(el) {
  el.classList.remove('tapped');
  void el.offsetWidth;
  el.classList.add('tapped');
}

function burst(el, count = 22, symbols = ['♥', '✨', '❄', '♥', '⭐'], spread = 1) {
  const rect = el.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height * 0.4;
  for (let i = 0; i < count; i++) {
    const p = document.createElement('span');
    const angle = Math.random() * Math.PI * 2;
    const dist = (80 + Math.random() * 140) * spread;
    p.className = 'particle';
    p.textContent = symbols[i % symbols.length];
    p.style.left = `${cx}px`;
    p.style.top = `${cy}px`;
    p.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
    p.style.setProperty('--dy', `${Math.sin(angle) * dist - 60}px`);
    p.style.animationDelay = `${Math.random() * 0.15}s`;
    p.addEventListener('animationend', () => p.remove());
    document.body.appendChild(p);
  }
}

// Primera vez que se toca una caja: se abre y decide qué contiene según cuántas
// se han abierto (las 3 primeras al azar, la última siempre los Robux).
function openGift(gift) {
  if (opening) return;
  if (gift.dataset.content) return showGiftContent(gift);

  const content = String(symbolicOrder[openedCount]);
  openedCount++;
  gift.dataset.content = content;
  gift.dataset.number = openedCount;

  opening = true;
  clearHints();
  bubble.hidden = true;
  room.querySelectorAll('.gift.glow').forEach(g => g.classList.remove('glow'));
  gift.classList.add('opening');
  burst(gift);

  const peek = document.createElement('span');
  peek.className = 'gift-peek';
  peek.innerHTML = SYMBOLIC[content].art();
  gift.appendChild(peek);

  setTimeout(() => {
    opening = false;
    showGiftContent(gift);
    updateHint();
  }, 800);
}

function showGiftContent(gift) {
  const item = SYMBOLIC[gift.dataset.content];
  const left = GIFTS.length - openedCount;
  document.getElementById('revealCount').textContent = `REGALO ${gift.dataset.number} DE ${GIFTS.length}`;
  document.getElementById('revealArt').innerHTML = item.art();
  document.getElementById('revealTitle').textContent = item.titulo;
  document.getElementById('revealText').textContent = item.texto;
  const codeBox = document.getElementById('revealCode');
  codeBox.hidden = !item.codigo;
  if (item.codigo) {
    document.getElementById('revealCodeText').textContent = atob(item.codigo);
    document.getElementById('revealCopy').textContent = 'Copiar código';
  }
  document.getElementById('revealClose').textContent =
    left > 1 ? `Seguir abriendo (quedan ${left}) 🎁` :
    left === 1 ? 'Falta el último… 🎁' :
    'Cerrar';
  giftReveal.classList.add('show');
}

function closeReveal() {
  giftReveal.classList.remove('show');
}

function copyCode() {
  const code = document.getElementById('revealCodeText');
  const button = document.getElementById('revealCopy');
  const copied = () => { button.textContent = '¡Copiado! ✓'; };
  const selectIt = () => {
    // si el navegador no deja copiar, al menos deja el código seleccionado
    const range = document.createRange();
    range.selectNodeContents(code);
    getSelection().removeAllRanges();
    getSelection().addRange(range);
    button.textContent = 'Mantén presionado para copiar';
  };
  if (navigator.clipboard) navigator.clipboard.writeText(code.textContent).then(copied, selectIt);
  else selectIt();
}

/* ---------- El libro abierto ---------- */

const reader = document.getElementById('reader');
const sheetLeft = document.getElementById('sheetLeft');
const sheetRight = document.getElementById('sheetRight');
const singlePageQuery = matchMedia('(max-width: 760px), (max-aspect-ratio: 1/1)');
// Celular de lado: una sola página ancha (foto/dibujo a un lado, texto al otro)
const widePageQuery = matchMedia('(orientation: landscape) and (max-height: 500px)');

function setReaderMode() {
  reader.classList.toggle('wide', widePageQuery.matches);
  reader.classList.toggle('single', widePageQuery.matches || singlePageQuery.matches);
}
let currentBook = null;
let spreadIndex = 0;
let turning = false;
// Páginas del libro abierto: `spreads` = pares izquierda/derecha (computadora),
// `singles` = una página a la vez (celular). El índice 0 es la portada en ambos.
let bookPages = { spreads: [], singles: [] };

const escapeHTML = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function shuffled(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function coverPages(book) {
  const cover = `<p class="page-kicker">${book.etiqueta}</p>
    <h2 class="cover-title">${escapeHTML(book.titulo)}</h2>
    <p class="cover-sub">${escapeHTML(book.subtitulo)}</p>
    <div class="cover-heart">♥</div>`;
  const intro = `<p class="cover-intro">${escapeHTML(book.intro)}</p>
    <p class="cover-hint">PASA LA PÁGINA →</p>`;
  return {
    spread: { left: `<div class="page-inner center">${cover}</div>`, right: `<div class="page-inner center">${intro}</div>` },
    single: `<div class="page-inner center">${cover}${intro}</div>`
  };
}

const photoImg = (src, alt) => `<img src="${src}" alt="${escapeHTML(alt)}"
  onload="this.parentNode.classList.add('has-img'); fitPages()" onerror="this.remove()">`;

// Libro de historia: cada página tiene foto (izquierda) y texto (derecha)
function storyPages(n, book) {
  const cover = coverPages(book);
  const spreads = [cover.spread];
  const singles = [cover.single];
  book.paginas.forEach((page, idx) => {
    const i = idx + 1;
    const src = page.imagen || `libros/${n}/${String(i).padStart(2, '0')}.jpg`;
    const photo = `<figure class="polaroid" style="--tilt:${i % 2 ? -2 : 2}deg">
        <span class="tape"></span>
        <div class="photo" data-label="📷 Foto ${i}">${photoImg(src, page.titulo)}</div>
        <figcaption>${escapeHTML(page.titulo)}</figcaption>
      </figure>`;
    const text = `<p class="page-kicker">${book.etiqueta} · ${i} DE ${book.paginas.length}</p>
      <h2 class="page-title">${escapeHTML(page.titulo)}</h2>
      <div class="page-text">${page.texto.map(p => `<p>${escapeHTML(p)}</p>`).join('')}</div>
      <p class="page-number">— ${i} —</p>`;
    spreads.push({ left: `<div class="page-inner">${photo}</div>`, right: `<div class="page-inner">${text}</div>` });
    singles.push(`<div class="page-inner">${photo}<div class="page-col">${text}</div></div>`);
  });
  return { spreads, singles };
}

// Álbum: fotos en orden aleatorio (cambia cada vez que se abre), varias por página.
// La foto larga va sola en su página, dentro de un marco que se desliza arriba/abajo.
function albumPages(book) {
  const cover = coverPages(book);
  const perPage = book.porPagina || 2;
  const items = shuffled([
    ...book.fotos.map(file => ({ file })),
    ...(book.videos || []).map(file => ({ file, video: true }))
  ]);
  const pages = [];
  for (let i = 0; i < items.length; i += perPage) {
    const figures = items.slice(i, i + perPage).map(({ file, video }) => {
      const tilt = (Math.random() * 7 - 3.5).toFixed(1);
      const src = `${book.carpeta}/${file}`;
      const media = video
        ? `<div class="photo has-img is-video"><video src="${src}#t=0.1" controls playsinline preload="metadata"></video></div>`
        : `<div class="photo" data-label="📷">${photoImg(src, 'Foto')}</div>`;
      return `<figure class="polaroid" style="--tilt:${tilt}deg">
          <span class="tape"></span>
          ${media}
          <figcaption>${video ? '▶ ♥' : '♥'}</figcaption>
        </figure>`;
    }).join('');
    pages.push(`<div class="page-inner album-page">${figures}</div>`);
  }
  if (book.larga) {
    const long = `<div class="page-inner album-long">
        <p class="page-kicker">DESLIZA HACIA ABAJO ↓</p>
        <div class="long-scroll"><img src="${book.carpeta}/${book.larga}" alt="Dibujo largo"></div>
      </div>`;
    pages.splice(1 + Math.floor(Math.random() * pages.length), 0, long);
  }
  const end = '<div class="page-inner center"><div class="cover-heart">♥</div><p class="cover-sub">Y faltan muchas más…</p></div>';
  if (pages.length % 2) pages.push(end);

  const spreads = [cover.spread];
  for (let i = 0; i < pages.length; i += 2) spreads.push({ left: pages[i], right: pages[i + 1] });
  return { spreads, singles: [cover.single, ...pages] };
}

/* Dibujitos tipo cuento del libro III (viewBox 200x120, colores pastel con contorno) */
const LINE = `stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"`;
const heartPath = (cx, cy, s) =>
  `M${cx} ${cy + s * 0.9} C${cx - s * 1.5} ${cy - s * 0.1} ${cx - s * 0.75} ${cy - s * 1.2} ${cx} ${cy - s * 0.4} ` +
  `C${cx + s * 0.75} ${cy - s * 1.2} ${cx + s * 1.5} ${cy - s * 0.1} ${cx} ${cy + s * 0.9}Z`;
const heart = (cx, cy, s, fill = '#ff6f91') => `<path d="${heartPath(cx, cy, s)}" fill="${fill}" ${LINE}/>`;
const happyEyes = (x1, x2, y) => `<path d="M${x1 - 5} ${y} q5 -6 10 0 M${x2 - 5} ${y} q5 -6 10 0" fill="none" ${LINE}/>`;
const blush = (x1, x2, y) => `<ellipse cx="${x1}" cy="${y}" rx="6" ry="3.5" fill="#ff8fb1" opacity=".55"/><ellipse cx="${x2}" cy="${y}" rx="6" ry="3.5" fill="#ff8fb1" opacity=".55"/>`;

const DOODLES = {
  regalo: () => `
    <rect x="62" y="52" width="76" height="56" rx="6" fill="#ff8fb1" ${LINE}/>
    <rect x="56" y="40" width="88" height="18" rx="5" fill="#ffb3c7" ${LINE}/>
    <rect x="93" y="40" width="14" height="68" fill="#fff3b0" ${LINE}/>
    <path d="M100 40 C84 16 62 26 80 40Z M100 40 C116 16 138 26 120 40Z" fill="#fff3b0" ${LINE}/>
    ${happyEyes(78, 122, 80)}${blush(76, 124, 90)}
    <circle cx="34" cy="70" r="3" fill="#a8d8ff"/><circle cx="170" cy="72" r="3" fill="#a8d8ff"/><circle cx="160" cy="104" r="2.5" fill="#a8d8ff"/>
    ${sparkles([[38, 36, 8], [162, 32, 8], [30, 100, 6]])}`,
  lapiz: () => `
    <g transform="rotate(-6 90 64)">
      <rect x="48" y="14" width="84" height="94" rx="5" fill="#fffafc" ${LINE}/>
      <path d="M60 34 H120 M60 48 H120 M60 62 H108" stroke="#e9c9d6" stroke-width="3" stroke-linecap="round"/>
      ${heart(90, 86, 12)}
    </g>
    <g transform="rotate(35 146 62)">
      <rect x="138" y="14" width="16" height="70" rx="3" fill="#ffd166" ${LINE}/>
      <rect x="138" y="14" width="16" height="11" fill="#ff8fb1" ${LINE}/>
      <path d="M138 84 L146 102 L154 84Z" fill="#f3d9b1" ${LINE}/>
    </g>
    ${heart(30, 40, 7, '#ffb3c7')}${heart(176, 98, 6, '#c9a7ff')}`,
  sol: () => `
    <g stroke="#f2a93b" stroke-width="4" stroke-linecap="round"><path d="M124 6 V14 M158 20 L152 26 M170 50 H162 M90 20 L96 26"/></g>
    <circle cx="124" cy="48" r="26" fill="#ffd166" ${LINE}/>
    ${happyEyes(118, 134, 42)}
    <path d="M46 94 a18 18 0 0 1 6 -32 a24 24 0 0 1 44 -8 a18 18 0 0 1 26 18 a14 14 0 0 1 -4 22Z" fill="#fffafc" ${LINE}/>
    ${happyEyes(70, 92, 80)}${blush(64, 98, 88)}
    ${heart(58, 108, 5)}${heart(86, 112, 5, '#c9a7ff')}${heart(110, 106, 5)}`,
  montana: () => `
    <path d="M100 110 L148 50 L196 110Z" fill="#a8d8ff" ${LINE}/>
    <path d="M8 110 L84 24 L160 110Z" fill="#c9a7ff" ${LINE}/>
    <path d="M84 24 L100 42 L92 38 L84 46 L76 38 L68 42Z" fill="#fffafc" ${LINE}/>
    <path d="M84 24 V2" ${LINE} fill="none"/>
    ${heart(96, 8, 8)}
    <circle cx="52" cy="72" r="5" fill="#fffafc" ${LINE}/>
    <path d="M52 77 V90 M52 82 L60 76 M52 82 L44 86 M52 90 L58 98 M52 90 L46 98" fill="none" ${LINE}/>
    ${sparkles([[150, 22, 7], [30, 30, 6]])}`,
  avion: () => `
    <path d="M30 92 C60 104 76 66 104 66" fill="none" stroke="${INK}" stroke-width="2.5" stroke-dasharray="4 7" stroke-linecap="round"/>
    ${heart(24, 92, 8)}
    <g transform="rotate(-10 142 60)">
      <path d="M132 60 L118 32 H130 L152 60Z" fill="#a8d8ff" ${LINE}/>
      <ellipse cx="142" cy="62" rx="40" ry="13" fill="#fffafc" ${LINE}/>
      <path d="M132 64 L118 92 H130 L152 64Z" fill="#a8d8ff" ${LINE}/>
      <path d="M108 58 L100 40 H108 L118 56Z" fill="#ff8fb1" ${LINE}/>
      <circle cx="150" cy="60" r="3" fill="#a8d8ff"/><circle cx="160" cy="60" r="3" fill="#a8d8ff"/><circle cx="170" cy="60" r="3" fill="#a8d8ff"/>
    </g>
    <path d="M52 30 a8 8 0 0 1 12 -6 a10 10 0 0 1 18 4 a7 7 0 0 1 -2 12 H54Z" fill="#fffafc" ${LINE}/>`,
  corona: () => `
    <path d="M56 92 L48 40 L76 62 L100 28 L124 62 L152 40 L144 92Z" fill="#ffd166" ${LINE}/>
    <rect x="54" y="88" width="92" height="14" rx="4" fill="#f2c14e" ${LINE}/>
    <circle cx="48" cy="38" r="5" fill="#ff8fb1" ${LINE}/><circle cx="100" cy="26" r="5" fill="#ff8fb1" ${LINE}/><circle cx="152" cy="38" r="5" fill="#ff8fb1" ${LINE}/>
    ${heart(100, 72, 9)}
    <circle cx="74" cy="80" r="4.5" fill="#a8d8ff" ${LINE}/><circle cx="126" cy="80" r="4.5" fill="#b8f0d0" ${LINE}/>
    ${sparkles([[26, 30, 8], [176, 30, 8], [30, 96, 6], [172, 96, 6]])}`,
  montanaRusa: () => `
    <path d="M30 110 V74 M76 110 V64 M120 110 V96 M166 110 V58" stroke="#e9c9d6" stroke-width="3" stroke-linecap="round"/>
    <path d="M8 96 C38 30 70 30 92 74 S142 116 192 40" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>
    <path class="inner" d="M8 96 C38 30 70 30 92 74 S142 116 192 40" fill="none" stroke="#ff8fb1" stroke-width="4.5" stroke-linecap="round"/>
    <rect x="38" y="24" width="34" height="15" rx="5" fill="#c9a7ff" ${LINE}/>
    <circle cx="45" cy="41" r="3.5" fill="${INK}"/><circle cx="65" cy="41" r="3.5" fill="${INK}"/>
    ${heart(48, 18, 7)}${heart(63, 18, 7, '#ffb3c7')}
    ${sparkles([[150, 22, 7], [110, 50, 5]])}`,
  luna: () => `
    <circle cx="96" cy="60" r="44" fill="#fff3b0" ${LINE}/>
    <circle cx="122" cy="48" r="40" fill="#fbf3e6"/>
    <path d="M66 58 q5 -6 10 0" fill="none" ${LINE}/>
    <path d="M70 76 q6 5 12 0" fill="none" ${LINE}/>
    <ellipse cx="66" cy="68" rx="6" ry="3.5" fill="#ff8fb1" opacity=".55"/>
    <g fill="${INK}">
      <ellipse cx="146" cy="76" rx="7" ry="5" transform="rotate(-20 146 76)"/><path d="M151 74 V40 L166 46 V52 L153 47Z" fill="${INK}"/>
      <ellipse cx="170" cy="90" rx="6" ry="4.5" transform="rotate(-20 170 90)"/><path d="M175 88 V62" stroke="${INK}" stroke-width="3"/>
    </g>
    ${sparkles([[150, 16, 7], [40, 20, 6], [184, 34, 5], [24, 96, 6]])}`,
  guante: () => `
    <path d="M70 40 C70 22 90 16 110 18 C134 20 146 34 146 54 C146 74 132 86 112 86 H86 C74 86 66 76 66 64Z" fill="#ff8fb1" ${LINE}/>
    <path d="M70 56 C58 56 54 70 66 76" fill="#ff8fb1" ${LINE}/>
    <rect x="78" y="84" width="40" height="22" rx="5" fill="#fffafc" ${LINE}/>
    ${heart(112, 48, 10, '#fffafc')}
    <path d="M156 28 L164 20 M162 54 H174 M156 80 L166 88" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
    ${sparkles([[178, 36, 7], [182, 74, 6], [40, 30, 6]])}`,
  lagrimas: () => `
    <circle cx="100" cy="60" r="42" fill="#ffe08a" ${LINE}/>
    ${happyEyes(84, 116, 52)}
    <path d="M84 70 Q100 92 116 70Z" fill="#c8243a" ${LINE}/>
    <path d="M76 58 q-9 13 0 18 q9 -5 0 -18Z M124 58 q-9 13 0 18 q9 -5 0 -18Z" fill="#7cc6ff" ${LINE}/>
    ${blush(72, 128, 74)}
    ${heart(30, 34, 7)}${heart(170, 40, 7, '#c9a7ff')}${heart(166, 100, 5, '#ffb3c7')}`,
  paris: () => `
    <path d="M100 8 L107 40 L115 70 L132 110 H118 Q100 84 82 110 H68 L85 70 L93 40Z" fill="#c9a7ff" ${LINE}/>
    <path d="M90 40 H110 M80 70 H120" ${LINE} fill="none"/>
    <rect x="96" y="2" width="8" height="8" rx="2" fill="#ffd166" ${LINE}/>
    ${heart(152, 40, 12)}${heart(46, 56, 8, '#ffb3c7')}
    <text x="152" y="96" text-anchor="middle" font-family="Caveat, cursive" font-weight="600" font-size="22" fill="#c8243a">París</text>
    ${sparkles([[40, 24, 6], [176, 70, 5]])}`,
  telefono: () => `
    <path d="M58 40 q-12 20 0 40 M46 32 q-18 28 0 56 M142 40 q12 20 0 40 M154 32 q18 28 0 56" fill="none" stroke="#ff8fb1" stroke-width="4" stroke-linecap="round"/>
    <rect x="76" y="12" width="48" height="96" rx="10" fill="${INK}"/>
    <rect x="81" y="22" width="38" height="72" rx="4" fill="#ffd6e1"/>
    <circle cx="100" cy="101" r="3" fill="#fbf3e6"/>
    ${heart(100, 56, 10)}
    ${heart(26, 60, 5, '#c9a7ff')}${heart(174, 60, 5, '#c9a7ff')}`,
  abrazo: () => `
    <path d="M36 112 C32 72 46 42 74 42 C102 42 114 72 110 112Z" fill="#ffb3c7" ${LINE}/>
    <path d="M90 112 C86 74 100 46 126 46 C154 46 166 74 162 112Z" fill="#c9a7ff" ${LINE}/>
    <path d="M110 88 Q94 82 84 92" fill="none" stroke="${INK}" stroke-width="12" stroke-linecap="round"/>
    <path class="inner" d="M110 88 Q94 82 84 92" fill="none" stroke="#c9a7ff" stroke-width="7" stroke-linecap="round"/>
    <path d="M92 82 Q112 72 124 86" fill="none" stroke="${INK}" stroke-width="12" stroke-linecap="round"/>
    <path class="inner" d="M92 82 Q112 72 124 86" fill="none" stroke="#ffb3c7" stroke-width="7" stroke-linecap="round"/>
    ${happyEyes(62, 82, 66)}${happyEyes(118, 138, 70)}
    ${blush(58, 86, 76)}
    ${heart(100, 22, 11)}
    ${sparkles([[60, 20, 6], [146, 24, 6]])}`,
  corazon: () => `
    ${heart(100, 70, 44)}
    ${happyEyes(84, 116, 66)}
    <path d="M94 80 q6 6 12 0" fill="none" ${LINE}/>
    ${blush(78, 122, 78)}
    <g transform="translate(70 4) rotate(-14 20 14) scale(.5)">
      <path d="M8 52 L0 12 L22 30 L40 0 L58 30 L80 12 L72 52Z" fill="#ffd166" ${LINE}/>
    </g>
    ${sparkles([[30, 30, 8], [172, 30, 8], [24, 92, 6], [178, 92, 6], [150, 110, 5]])}`
};

const doodleSVG = key => (DOODLES[key]
  ? `<svg class="doodle" viewBox="0 0 200 120" aria-hidden="true"><g filter="url(#inkWobble)">${DOODLES[key]()}</g></svg>`
  : '');

// Libro-carta tipo cuento: dibujito arriba y texto abajo. En computadora van dos páginas por pliego.
function letterPages(book) {
  const cover = coverPages(book);
  const total = book.paginas.length;
  const pages = book.paginas.map((page, i) => `
    <div class="page-inner letter-inner">
      ${doodleSVG(page.dibujo)}
      <div class="page-col">
        <div class="page-text ${i === 0 ? 'first' : ''}">${page.texto.map(p => `<p>${escapeHTML(p)}</p>`).join('')}</div>
        <p class="page-number">${i === total - 1 ? '♥' : `— ${i + 1} —`}</p>
      </div>
    </div>`);
  if (pages.length % 2) pages.push('<div class="page-inner center"><div class="cover-heart">♥</div></div>');
  const spreads = [cover.spread];
  for (let i = 0; i < pages.length; i += 2) spreads.push({ left: pages[i], right: pages[i + 1] });
  return { spreads, singles: [cover.single, ...pages] };
}

const isSingle = () => reader.classList.contains('single');
const spread = i => bookPages.spreads[i];
const singleHTML = i => bookPages.singles[i];
const lastPage = () => (isSingle() ? bookPages.singles : bookPages.spreads).length - 1;

// Letra lo más grande posible: si el texto no cabe en la página, se achica de a poco.
// En celular, si aun así no cabe, la página se desliza hacia abajo.
function fitPages() {
  const wide = reader.classList.contains('wide');
  const minSize = isSingle() && !wide ? 15 : 14;
  reader.querySelectorAll('.page-inner').forEach(inner => {
    const text = inner.querySelector('.page-text');
    if (!text) return;
    // en la página ancha, el texto va en su propia columna (que es la que se desborda)
    const box = wide ? (text.closest('.page-col') || inner) : inner;
    text.style.fontSize = '';
    let size = parseFloat(getComputedStyle(text).fontSize);
    while (box.scrollHeight > box.clientHeight + 1 && size > minSize) {
      size -= 0.5;
      text.style.fontSize = `${size}px`;
    }
  });
}

function renderSpread() {
  const total = lastPage();
  spreadIndex = Math.min(spreadIndex, total);
  if (isSingle()) {
    sheetRight.innerHTML = singleHTML(spreadIndex);
  } else {
    const s = spread(spreadIndex);
    sheetLeft.innerHTML = s.left;
    sheetRight.innerHTML = s.right;
  }
  fitPages();
  document.getElementById('readerCounter').textContent = spreadIndex === 0 ? 'Portada' : `${spreadIndex} / ${total}`;
  document.getElementById('readerPrev').disabled = spreadIndex === 0;
  document.getElementById('readerNext').disabled = spreadIndex === total;
  prefetchPages(total);
}

// Descarga de antemano las fotos de la página siguiente y la anterior,
// así al pasar la hoja ya están listas y no se ve el hueco mientras cargan
const prefetched = new Set();
function prefetchPages(total) {
  [spreadIndex + 1, spreadIndex + 2, spreadIndex - 1].forEach(i => {
    if (i < 0 || i > total) return;
    const html = isSingle() ? singleHTML(i) : (({ left, right }) => left + right)(spread(i));
    for (const [, src] of html.matchAll(/<img src="([^"]+)"/g)) {
      if (prefetched.has(src)) continue;
      prefetched.add(src);
      new Image().src = src;
    }
  });
}

function makeLeaf(side, front, back) {
  const leaf = document.createElement('div');
  leaf.className = `leaf ${isSingle() ? '' : `from-${side}`}`;
  const frontSide = side === 'right' ? 'pg-right' : 'pg-left';
  const backSide = side === 'right' ? 'pg-left' : 'pg-right';
  leaf.innerHTML = `<div class="face front ${frontSide}">${front}</div><div class="face back ${backSide}">${back}</div>`;
  reader.appendChild(leaf);
  fitPages();
  return leaf;
}

function afterTurn(leaf, done) {
  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    done();
    leaf.remove();
    turning = false;
  };
  leaf.addEventListener('transitionend', finish, { once: true });
  setTimeout(finish, 1000);
}

// Si suena un video del álbum, la música de fondo se pausa y vuelve al terminar
const pauseBookVideos = () => reader.querySelectorAll('video').forEach(v => v.pause());
reader.addEventListener('play', e => {
  if (e.target.tagName !== 'VIDEO') return;
  pauseAmbient();
}, true);
['pause', 'ended'].forEach(type => reader.addEventListener(type, e => {
  if (e.target.tagName === 'VIDEO' && ![...reader.querySelectorAll('video')].some(v => !v.paused)) resumeMusic();
}, true));

function turnPage(dir) {
  const total = lastPage();
  const target = spreadIndex + dir;
  if (turning || target < 0 || target > total) return;
  turning = true;
  pauseBookVideos();

  if (isSingle()) {
    if (dir > 0) {
      // la página actual gira hacia la izquierda y deja ver la siguiente
      sheetRight.innerHTML = singleHTML(target);
      const leaf = makeLeaf('right', singleHTML(spreadIndex), '');
      void leaf.offsetWidth;
      leaf.classList.add('turned');
      afterTurn(leaf, () => { spreadIndex = target; renderSpread(); });
    } else {
      // la página anterior vuelve desde la izquierda y tapa la actual
      const leaf = makeLeaf('right', singleHTML(target), '');
      leaf.classList.add('turned');
      void leaf.offsetWidth;
      leaf.classList.remove('turned');
      afterTurn(leaf, () => { spreadIndex = target; renderSpread(); });
    }
    return;
  }

  const current = spread(spreadIndex);
  const next = spread(target);
  if (dir > 0) {
    sheetRight.innerHTML = next.right;
    const leaf = makeLeaf('right', current.right, next.left);
    void leaf.offsetWidth;
    leaf.classList.add('turned');
    afterTurn(leaf, () => { spreadIndex = target; renderSpread(); });
  } else {
    sheetLeft.innerHTML = next.left;
    const leaf = makeLeaf('left', current.left, next.right);
    void leaf.offsetWidth;
    leaf.classList.add('turned');
    afterTurn(leaf, () => { spreadIndex = target; renderSpread(); });
  }
}

function openBook(n, updateHash = true) {
  currentBook = n;
  spreadIndex = 0;
  turning = false;
  reader.querySelectorAll('.leaf').forEach(l => l.remove());
  setReaderMode();
  const book = BOOKS[n];
  bookPages = book.tipo === 'album' ? albumPages(book)
    : book.tipo === 'carta' ? letterPages(book)
    : storyPages(n, book);
  document.getElementById('readerLabel').textContent = book.etiqueta;
  renderSpread();
  bubble.hidden = true;
  showScreen('libro', false);
  if (updateHash) history.pushState({ screen: 'libro' }, '', `#libro-${n}`);
}

function closeBook() {
  pauseBookVideos();
  showScreen('sala', false);
  history.pushState({ screen: 'libreria' }, '', '#libreria');
  if (!room.classList.contains('shelf-open')) openShelf(false);
  startHints();
}

[singlePageQuery, widePageQuery].forEach(q => q.addEventListener('change', () => {
  if (!currentBook) return;
  setReaderMode();
  renderSpread();
}));

let resizeTimer;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => { if (currentBook && !turning) fitPages(); }, 150);
});

document.getElementById('readerPrev').addEventListener('click', () => turnPage(-1));
document.getElementById('readerNext').addEventListener('click', () => turnPage(1));
document.getElementById('readerClose').addEventListener('click', closeBook);

let swipeStart = null;
let swiped = false;
reader.addEventListener('pointerdown', e => { swipeStart = e.clientX; swiped = false; });
reader.addEventListener('pointerup', e => {
  if (swipeStart === null) return;
  const dx = e.clientX - swipeStart;
  swipeStart = null;
  if (Math.abs(dx) > 40) {
    swiped = true;
    turnPage(dx < 0 ? 1 : -1);
  }
});

// Tocar una foto la abre en grande (para leer bien los chats)
const photoZoom = document.getElementById('photoZoom');
reader.addEventListener('click', e => {
  const img = e.target.closest('.has-img img');
  if (!img || swiped || turning) return;
  document.getElementById('photoZoomImg').src = img.src;
  photoZoom.hidden = false;
});
photoZoom.addEventListener('click', () => { photoZoom.hidden = true; });

document.addEventListener('keydown', e => {
  if (!document.getElementById('libro').classList.contains('active')) return;
  if (!photoZoom.hidden) {
    if (e.key === 'Escape') photoZoom.hidden = true;
    return;
  }
  if (e.key === 'ArrowRight') turnPage(1);
  if (e.key === 'ArrowLeft') turnPage(-1);
  if (e.key === 'Escape') closeBook();
});

/* ---------- Easter egg: el unicornio escondido ---------- */

const uni = document.getElementById('easterUni');
const uniBar = document.getElementById('uniBar');
const UNI_FOOD = ['🥕', '🍎', '🍪', '🍓', '🧁'];
const UNI_MAX_LOVE = 5;
const UNI_MOODS = ['eating', 'happy', 'playing', 'sleeping', 'sniff'];
let uniState = 'hidden'; // hidden → coming → out
let uniLove = 0;
let uniBusy = false; // haciendo algo (comiendo, durmiendo…): no pasea
let uniMoodTimer;
let uniWalkTimer;
let uniWanderTimer;

const uniStage = () => room.querySelector('.stage');
const isNarrowRoom = () => { const s = uniStage(); return s.clientWidth <= s.clientHeight; };

function uniPosition() {
  const cs = getComputedStyle(uni); // durante una transición da la posición actual
  return { x: parseFloat(cs.left), y: parseFloat(cs.bottom) };
}

function uniPlaceAt(x, y) {
  uni.style.transition = 'none';
  uni.style.left = `${x}px`;
  uni.style.bottom = `${y}px`;
  void uni.offsetWidth;
  uni.style.transition = '';
}

// Camina (trotando) hasta x/y en px dentro de la sala, mirando hacia donde va
function uniWalkTo(x, y, speed, onArrive) {
  const from = uniPosition();
  const duration = Math.max(0.5, Math.hypot(x - from.x, y - from.y) / speed);
  if (Math.abs(x - from.x) > 4) uni.classList.toggle('face-left', x < from.x);
  uni.classList.add('walking');
  uni.style.transition = `left ${duration}s linear, bottom ${duration}s linear, opacity .45s ease`;
  uni.style.left = `${x}px`;
  uni.style.bottom = `${y}px`;
  clearTimeout(uniWalkTimer);
  uniWalkTimer = setTimeout(() => {
    uni.classList.remove('walking');
    if (onArrive) onArrive();
  }, duration * 1000);
}

function uniStop() {
  clearTimeout(uniWalkTimer);
  clearTimeout(uniWanderTimer);
  const { x, y } = uniPosition();
  uni.classList.remove('walking');
  uniPlaceAt(x, y);
}

function uniBesideSanta() {
  const stage = uniStage().getBoundingClientRect();
  const santa = document.querySelector('.santa-wrap').getBoundingClientRect();
  const w = uni.offsetWidth;
  const x = isNarrowRoom()
    ? santa.left - stage.left + santa.width * 0.25 - w / 2
    : santa.left - stage.left + santa.width * 0.06 - w * 0.85;
  return { x, y: stage.height * (isNarrowRoom() ? 0.015 : 0.03) };
}

// Pasea solo: cada pocos segundos trota a un lugar al azar del piso
function uniScheduleWander(delay = 2500 + Math.random() * 3500) {
  clearTimeout(uniWanderTimer);
  uniWanderTimer = setTimeout(uniWander, delay);
}

function uniWander() {
  const visible = document.getElementById('sala').classList.contains('active') && !room.classList.contains('shelf-open');
  if (uniState !== 'out' || uniBusy || !visible) return uniScheduleWander();
  const stage = uniStage();
  const w = uni.offsetWidth;
  const minX = isNarrowRoom() ? 6 : stage.clientWidth * 0.3;
  const maxX = stage.clientWidth - w - 6;
  const x = minX + Math.random() * (maxX - minX);
  const y = stage.clientHeight * (0.008 + Math.random() * 0.045);
  uniWalkTo(x, y, 80 + Math.random() * 50, () => {
    if (Math.random() < 0.35) uniMood('sniff', 1400);
    uniScheduleWander();
  });
}

function uniComeOut() {
  uniState = 'coming';
  bubble.hidden = true;
  const start = uniPosition();
  uni.classList.remove('peeking');
  uni.classList.add('out');
  uni.setAttribute('aria-label', 'Unicornio');
  uniPlaceAt(start.x, start.y);
  const target = uniBesideSanta();
  uniWalkTo(target.x, target.y, 140, () => {
    uniState = 'out';
    uniMood('happy', 1800);
    burst(uni, 8, ['✨', '♥', '✨'], 0.4);
    uniBar.hidden = false;
    updateUniLove();
    uniScheduleWander(5000);
  });
}

function updateUniLove() {
  document.getElementById('uniLove').textContent = '💖'.repeat(uniLove) + '🤍'.repeat(UNI_MAX_LOVE - uniLove);
}

// Hace una reacción y, al terminar, vuelve a pasear
function uniMood(mood, ms) {
  uni.classList.remove(...UNI_MOODS);
  void uni.offsetWidth;
  uni.classList.add(mood);
  clearTimeout(uniMoodTimer);
  uniMoodTimer = setTimeout(() => {
    uni.classList.remove(mood);
    if (uniBusy) {
      uniBusy = false;
      uniScheduleWander(3000);
    }
  }, ms);
}

function floatingEmoji(className, text, x, y) {
  const el = document.createElement('span');
  el.className = className;
  el.textContent = text;
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  el.addEventListener('animationend', () => el.remove());
  document.body.appendChild(el);
  return el;
}

function uniAction(action) {
  if (uniState !== 'out') return;
  uniStop();
  uniBusy = true;
  const head = uni.querySelector('.uni-head').getBoundingClientRect();
  const headX = head.left + head.width * 0.6;
  const headY = head.top + head.height * 0.4;

  if (action === 'comer') {
    const food = UNI_FOOD[Math.floor(Math.random() * UNI_FOOD.length)];
    const from = uniBar.querySelector('[data-uni="comer"]').getBoundingClientRect();
    const x0 = from.left + from.width / 2;
    const fly = floatingEmoji('fly-emoji', food, x0, from.top);
    fly.animate([
      { transform: 'translate(-50%, -50%) scale(1)' },
      { transform: `translate(calc(-50% + ${(headX - x0) / 2}px), calc(-50% + ${(headY - from.top) / 2 - 70}px)) scale(1.3)` },
      { transform: `translate(calc(-50% + ${headX - x0}px), calc(-50% + ${headY - from.top}px)) scale(.3)`, opacity: 0.3 }
    ], { duration: 700, easing: 'ease-in-out' }).finished.then(() => {
      fly.remove();
      uniMood('eating', 2000);
      burst(uni, 4, ['✨'], 0.3);
    });
  } else if (action === 'acariciar') {
    floatingEmoji('pet-hand', '🤚', headX - 10, head.top - 6);
    uniMood('happy', 1900);
    burst(uni, 6, ['♥', '💕', '♥'], 0.35);
  } else if (action === 'jugar') {
    uniMood('playing', 1300);
    burst(uni, 10, ['✨', '⭐', '🌈'], 0.5);
  } else if (action === 'dormir') {
    uniMood('sleeping', 5000);
    [0, 900, 1800, 2700].forEach(delay => setTimeout(() => {
      const h = uni.querySelector('.uni-head').getBoundingClientRect();
      floatingEmoji('zzz', 'z', h.left + h.width * 0.6, h.top);
    }, delay));
  }

  if (uniLove < UNI_MAX_LOVE) {
    uniLove++;
    updateUniLove();
    if (uniLove === UNI_MAX_LOVE) setTimeout(() => burst(uni, 24, ['💖', '🦄', '✨', '🌈']), 2000);
  }
}

/* ---------- La media de los dulces ---------- */

// Dibujos de los dulces (viewBox 40x40). `peso` = qué tan seguido sale: casi todo son chocolates.
const CANDIES = [
  { peso: 5, svg: `<g transform="rotate(-10 20 20)"><rect x="8" y="6" width="24" height="28" rx="2" fill="#5b3423"/>
      <path d="M8 13 H32 M8 20 H32 M20 6 V20" stroke="#3e2216" stroke-width="1.5"/>
      <rect x="8" y="20" width="24" height="14" fill="#c8243a"/><rect x="8" y="25" width="24" height="3" fill="#f2c14e"/></g>` },
  { peso: 5, svg: `<path d="M9 20 L1 13 L2 27Z M31 20 L39 13 L38 27Z" fill="#f2c14e"/>
      <circle cx="20" cy="20" r="12" fill="#6b3f26"/><circle cx="16" cy="16" r="3.5" fill="#8a5a35"/>` },
  { peso: 4, svg: `<path d="M20 5 C25 14 32 22 32 28 C32 34 26 36 20 36 C14 36 8 34 8 28 C8 22 15 14 20 5Z" fill="#c9ccd6"/>
      <path d="M14 30 C14 22 18 14 20 9" stroke="#eef0f5" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      <path d="M20 5 L26 1 L28 4 L21 7Z" fill="#fffafc"/>` },
  { peso: 4, svg: `<path d="${'M20 34 C6 25 5 14 12 11 C16 9 19 12 20 15 C21 12 24 9 28 11 C35 14 34 25 20 34Z'}" fill="#5b3423"/>
      <path d="M13 17 Q15 13 18 15" stroke="#8a5a35" stroke-width="2" fill="none" stroke-linecap="round"/>
      <rect x="15" y="31" width="10" height="5" rx="1" fill="#f2c14e"/>` },
  { peso: 2, svg: `<path d="M10 20 L2 12 L3 28Z M30 20 L38 12 L37 28Z" fill="#ff6f91"/>
      <ellipse cx="20" cy="20" rx="11" ry="9" fill="#ffb3c7"/><path d="M13 15 L27 25 M13 23 L20 28" stroke="#fffafc" stroke-width="2.5"/>` },
  { peso: 1, svg: `<path d="M16 36 V14 q0 -10 9 -10 q9 0 9 9" fill="none" stroke="#fffafc" stroke-width="6" stroke-linecap="round"/>
      <path d="M16 36 V14 q0 -10 9 -10 q9 0 9 9" fill="none" stroke="#e0314f" stroke-width="6" stroke-dasharray="4 5"/>` }
];
const CANDY_BAG = CANDIES.flatMap(c => Array(c.peso).fill(c.svg));

function throwCandies(stocking) {
  stocking.classList.remove('shake');
  void stocking.getBoundingClientRect();
  stocking.classList.add('shake');

  const from = stocking.getBoundingClientRect();
  const stage = room.querySelector('.stage').getBoundingClientRect();
  const x0 = from.left + from.width * 0.45;
  const y0 = from.top + from.height * 0.2;
  const unit = stage.height / 100; // 1svh de la sala

  for (let i = 0; i < 36; i++) {
    const candy = document.createElement('div');
    const size = 22 + Math.random() * 16;
    candy.className = 'candy';
    candy.style.width = candy.style.height = `${size}px`;
    candy.style.left = `${x0}px`;
    candy.style.top = `${y0}px`;
    candy.innerHTML = `<svg viewBox="0 0 40 40">${CANDY_BAG[Math.floor(Math.random() * CANDY_BAG.length)]}</svg>`;
    document.body.appendChild(candy);

    // Sale hacia arriba y cae al piso de la cabaña, girando
    const dx = (Math.random() * 2 - 1) * stage.width * 0.28;
    const peak = -(60 + Math.random() * 140);
    const floorY = stage.bottom - unit * (3 + Math.random() * 14) - y0;
    const spin = (Math.random() * 2 - 1) * 540;
    const delay = i * 28 + Math.random() * 120;
    candy.animate([
      { transform: 'translate(-50%, -50%) scale(.3) rotate(0deg)', opacity: 0 },
      { transform: `translate(calc(-50% + ${dx * 0.45}px), calc(-50% + ${peak}px)) scale(1) rotate(${spin * 0.5}deg)`, opacity: 1, offset: 0.4, easing: 'ease-in' },
      { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${floorY}px)) scale(1) rotate(${spin}deg)`, opacity: 1, offset: 0.9, easing: 'ease-out' },
      { transform: `translate(calc(-50% + ${dx * 1.04}px), calc(-50% + ${floorY - 10}px)) scale(1) rotate(${spin}deg)`, opacity: 1 }
    ], { duration: 1300, delay, easing: 'ease-out', fill: 'forwards' }).finished
      .then(() => candy.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, delay: 2600, fill: 'forwards' }).finished)
      .then(() => candy.remove());
  }
}

/* ---------- Contador de toques en la chimenea ---------- */

// Cada toque muestra un numerito (1, 2, 3…); si deja de tocar un momento, vuelve a empezar.
const FIRE_RESET_MS = 1200;
let fireTaps = 0;
let fireTapTimer;

function countFireTap(event, fireplace) {
  if (passageOpen) return;
  fireTaps++;
  clearTimeout(fireTapTimer);
  fireTapTimer = setTimeout(() => { fireTaps = 0; }, FIRE_RESET_MS);

  let x = event.clientX;
  let y = event.clientY;
  if (!event.detail) { // con teclado no hay posición del toque
    const r = fireplace.getBoundingClientRect();
    x = r.left + r.width / 2;
    y = r.top + r.height * 0.6;
  }
  // El número salta en curva: uno hacia la izquierda, el siguiente hacia la derecha
  const count = document.createElement('span');
  count.className = 'tap-count';
  count.textContent = fireTaps;
  count.style.left = `${x}px`;
  count.style.top = `${y}px`;
  count.style.fontSize = `${Math.min(0.8 + fireTaps * 0.02, 1.2)}rem`;
  if (fireTaps === SECRET_TAPS) count.classList.add('secret');
  document.body.appendChild(count);

  const dir = fireTaps % 2 ? -1 : 1;
  const side = dir * (28 + Math.random() * 18);
  const high = 44 + Math.random() * 16;
  count.animate([
    { transform: 'translate(-50%, -50%) scale(.6)', opacity: 0 },
    { transform: `translate(calc(-50% + ${side * 0.5}px), calc(-50% - ${high}px)) scale(1.15) rotate(${dir * 8}deg)`, opacity: 1, offset: 0.4, easing: 'ease-in' },
    { transform: `translate(calc(-50% + ${side}px), calc(-50% - 8px)) scale(1) rotate(${dir * 14}deg)`, opacity: 1, offset: 0.75, easing: 'ease-out' },
    { transform: `translate(calc(-50% + ${side * 1.15}px), calc(-50% - 18px)) scale(.9) rotate(${dir * 16}deg)`, opacity: 0 }
  ], { duration: 900, easing: 'ease-out', fill: 'forwards' }).finished.then(() => count.remove());

  react(fireplace); // la chimenea se mueve
  fireplace.classList.remove('poke');
  void fireplace.offsetWidth;
  fireplace.classList.add('poke');

  if (fireTaps === SECRET_TAPS) openPassage(fireplace);
}

/* ---------- Pasillo secreto y sótano ---------- */

const SECRET_TAPS = 67;
let passageOpen = false;
let descendTimer;

// La chimenea se corre de lado y deja ver el pasillo; luego la cámara baja sola
function openPassage(fireplace) {
  passageOpen = true;
  fireTaps = 0;
  clearTimeout(fireTapTimer);
  bubble.hidden = true;
  burst(fireplace, 16, ['✨', '⭐', '✨'], 0.6);
  setTimeout(() => room.classList.add('passage-open'), 500);
  descendTimer = setTimeout(descend, 3200);
}

function descend() {
  clearTimeout(descendTimer);
  if (!passageOpen || room.classList.contains('descending')) return;
  const stage = room.querySelector('.stage');
  stage.getAnimations().forEach(a => a.finish());
  const base = stage.getBoundingClientRect();
  const door = document.getElementById('secretPassage').getBoundingClientRect();
  const k = 5;
  const cx = door.left - base.left + door.width * 0.5;
  const cy = door.top - base.top + door.height * 0.62;
  stage.style.transition = 'transform 1.5s cubic-bezier(.55, 0, .85, .5)';
  stage.style.transform = `translate(${base.width / 2 - cx * k}px, ${base.height / 2 - cy * k}px) scale(${k})`;
  room.classList.add('descending');
  setTimeout(() => enterBasement(), 1500);
}

function resetPassage() {
  clearTimeout(descendTimer);
  passageOpen = false;
  fireTaps = 0;
  const stage = room.querySelector('.stage');
  stage.style.transition = 'none';
  stage.style.transform = '';
  room.classList.remove('passage-open', 'descending');
  void stage.offsetWidth;
  stage.style.transition = '';
}

const basement = document.getElementById('basement');

function enterBasement(updateHash = true) {
  showScreen('sotano', updateHash);
  bubble.hidden = true;
  basement.classList.remove('enter');
  void basement.offsetWidth;
  basement.classList.add('enter');
}

// Líneas de la habitación en perspectiva (viewBox 100x100). Pared del fondo: x 16–84, y 9–72.
// Todas las líneas que van "hacia el fondo" apuntan al mismo punto de fuga, eso da la profundidad.
function buildBasementShell() {
  const L = (d, stroke, w, extra = '') =>
    `<path class="ln" d="${d}" stroke="${stroke}" stroke-width="${w}" ${extra}/>`;
  const f = n => n.toFixed(2);
  const toBack = x => 16 + x * 0.68; // de un punto del borde de la pantalla a la pared del fondo
  let out = '';

  // Vigas del techo
  [8, 30, 50, 70, 92].forEach(x => {
    out += `<path d="M${x - 2.5} 0 H${x + 2.5} L${f(toBack(x + 2.5))} 9 H${f(toBack(x - 2.5))}Z" fill="#3a2216"/>`;
    out += L(`M${x - 2.5} 0 L${f(toBack(x - 2.5))} 9`, '#24140d', 1.5);
  });

  // Ladrillos de la pared del fondo
  for (let y = 9, row = 0; y < 72; y += 3.6, row++) {
    out += L(`M16 ${f(y)} H84`, 'rgba(0,0,0,.35)', 2);
    for (let x = 16 + (row % 2 ? 3 : 0); x < 84; x += 6) {
      out += L(`M${f(x)} ${f(y)} V${f(Math.min(y + 3.6, 72))}`, 'rgba(0,0,0,.28)', 2);
    }
  }

  // Ladrillos de las paredes de los lados (las hileras se juntan hacia el fondo)
  for (let t = 0.04; t < 1; t += 0.05) {
    out += L(`M0 ${f(100 * t)} L16 ${f(9 + 63 * t)}`, 'rgba(0,0,0,.4)', 2);
    out += L(`M100 ${f(100 * t)} L84 ${f(9 + 63 * t)}`, 'rgba(0,0,0,.4)', 2);
  }

  // Tablas del piso: van hacia el punto de fuga; las uniones se juntan más hacia el fondo
  for (let i = 0; i <= 16; i++) {
    const xb = (i / 16) * 100;
    out += L(`M${f(xb)} 100 L${f(toBack(xb))} 72`, 'rgba(0,0,0,.45)', 2);
  }
  for (let k = 1; k < 9; k++) {
    const y = 72 + 28 * Math.pow(k / 9, 1.7);
    const s = (y - 72) / 28;
    out += L(`M${f(16 - 16 * s)} ${f(y)} H${f(84 + 16 * s)}`, 'rgba(0,0,0,.3)', 1.5);
  }

  // Zócalo y sombras en las esquinas (donde se juntan las superficies)
  out += `<rect x="16" y="70.6" width="68" height="1.4" fill="#1f130d"/>`;
  const corners = 'M16 9 V72 M84 9 V72 M16 9 H84 M16 72 H84 M0 0 L16 9 M100 0 L84 9 M0 100 L16 72 M100 100 L84 72';
  out += L(corners, 'rgba(0,0,0,.45)', 12);
  out += L(corners, 'rgba(0,0,0,.6)', 3);

  document.getElementById('bsLines').innerHTML = out;
}

// Efecto 3D: el sótano se mueve un poquito con el mouse o al inclinar el celular
function setBasementTilt(x, y) {
  basement.style.setProperty('--px', Math.max(-1, Math.min(1, x)).toFixed(3));
  basement.style.setProperty('--py', Math.max(-1, Math.min(1, y)).toFixed(3));
}
basement.addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse') return;
  const r = basement.getBoundingClientRect();
  setBasementTilt((e.clientX - r.left) / r.width * 2 - 1, (e.clientY - r.top) / r.height * 2 - 1);
});
basement.addEventListener('pointerleave', () => setBasementTilt(0, 0));
window.addEventListener('deviceorientation', e => {
  if (e.gamma === null || !document.getElementById('sotano').classList.contains('active')) return;
  // de lado, "izquierda-derecha" es beta y "arriba-abajo" es gamma
  const landscape = Math.abs(window.orientation || 0) === 90 || innerWidth > innerHeight;
  setBasementTilt((landscape ? e.beta : e.gamma) / 25, (landscape ? -e.gamma - 45 : e.beta - 45) / 25);
});

function buildBasement() {
  // escalones del pasillo: cada uno más angosto y oscuro hacia el fondo
  let steps = '';
  for (let i = 0; i < 6; i++) {
    const y = 256 - i * 20;
    const half = 74 - i * 10;
    const shade = 60 - i * 8;
    steps += `<path d="M${150 - half} ${y} H${150 + half} L${150 + half - 6} ${y - 12} H${150 - half + 6}Z"
      fill="rgb(${shade + 30}, ${shade}, ${shade - 10})"/>`;
  }
  document.getElementById('passSteps').innerHTML = steps;

  buildBasementShell();

  // escalera de madera del sótano en 3D: costado de atrás, escalones con su ancho (hacia el
  // fondo, D = desplazamiento hacia el punto de fuga) y costado de adelante
  const D = [18, -11];
  let path = 'M0 20';
  let steps3d = '';
  for (let i = 0; i < 9; i++) {
    const x0 = 22 * i, x1 = 22 * (i + 1), y0 = 20 + 35 * i, y1 = 20 + 35 * (i + 1);
    path += ` H${x1} V${y1}`;
    // contrahuella (la cara vertical del escalón) y huella (donde se pisa)
    steps3d += `<path d="M${x1} ${y0} L${x1 + D[0]} ${y0 + D[1]} V${y1 + D[1]} L${x1} ${y1}Z" fill="#4a2a1d"/>`;
    steps3d += `<path d="M${x0} ${y0} H${x1} L${x1 + D[0]} ${y0 + D[1]} H${x0 + D[0]}Z" fill="#a8764e"/>`;
    steps3d += `<path d="M${x0} ${y0} H${x1}" stroke="#c8935f" stroke-width="2"/>`;
  }
  document.getElementById('basementStairs').innerHTML = `
    <path d="${path} H0Z" fill="#2e1a12" transform="translate(${D[0]} ${D[1]})"/>
    ${steps3d}
    <path d="${path} H0Z" fill="#5b3423"/>
    <path d="${path}" fill="none" stroke="#3e2216" stroke-width="2"/>
    <path d="M6 -14 L212 296" stroke="#3e2216" stroke-width="6" stroke-linecap="round"/>
    ${[0, 2, 4, 6, 8].map(i => {
      const x = 22 * i + 11;
      const railY = -14 + (x - 6) * (310 / 206); // altura del pasamanos en esa x
      return `<path d="M${x} ${20 + 35 * i} V${railY.toFixed(1)}" stroke="#3e2216" stroke-width="4"/>`;
    }).join('')}`;

  // telarañas
  let web = '';
  [0, 22, 45, 68, 90].forEach(a => {
    const r = a * Math.PI / 180;
    web += `<path d="M0 0 L${(Math.cos(r) * 100).toFixed(1)} ${(Math.sin(r) * 100).toFixed(1)}"/>`;
  });
  [30, 55, 80].forEach(d => { web += `<path d="M${d} 0 Q${d * 0.62} ${d * 0.3} ${d * 0.7} ${d * 0.7} Q${d * 0.3} ${d * 0.62} 0 ${d}"/>`; });
  document.querySelectorAll('.b-cobweb').forEach(svg => {
    svg.innerHTML = `<g fill="none" stroke="#d9d2e6" stroke-opacity=".45" stroke-width="1.2">${web}</g>`;
  });

  // polvito flotando en la luz
  const dust = document.getElementById('basementDust');
  for (let i = 0; i < 24; i++) {
    const d = document.createElement('span');
    d.style.left = `${35 + Math.random() * 35}%`;
    d.style.top = `${15 + Math.random() * 55}%`;
    d.style.animationDuration = `${6 + Math.random() * 6}s`;
    d.style.animationDelay = `${-Math.random() * 10}s`;
    dust.appendChild(d);
  }
}

/* ---------- Mueble con repisas, la tele y decoración ---------- */

const BOOK_COLORS = ['#8f1f3a', '#1f3b5c', '#2a5a45', '#c8a24e', '#3d2a5c', '#b2455e', '#6b4228', '#2c5585'];

// Fila de libros (viewBox 100x60): anchos y alturas variados, alguno inclinado
function bookRow(seed, from = 6, to = 94) {
  let x = from, i = seed, out = '';
  while (x < to - 6) {
    const w = 5 + ((i * 7) % 5);
    const h = 34 + ((i * 13) % 20);
    const c = BOOK_COLORS[i % BOOK_COLORS.length];
    if (i % 6 === 4 && x + w + 10 < to) {
      out += `<g transform="rotate(18 ${x} 58)"><rect x="${x}" y="${58 - h}" width="${w}" height="${h}" rx="1" fill="${c}"/>
        <rect x="${x}" y="${58 - h + 5}" width="${w}" height="2" fill="#f2c14e" opacity=".7"/></g>`;
      x += w + 12;
    } else {
      out += `<rect x="${x}" y="${58 - h}" width="${w}" height="${h}" rx="1" fill="${c}"/>
        <rect x="${x}" y="${58 - h + 5}" width="${w}" height="2" fill="#f2c14e" opacity=".7"/>
        <rect x="${x}" y="${58 - 9}" width="${w}" height="2" fill="#f2c14e" opacity=".7"/>`;
      x += w + 0.6;
    }
    i++;
  }
  return out;
}

const UNIT_ITEMS = {
  books1: () => bookRow(1, 6, 68), // a la derecha va el libro "ARCHIVO" (botón aparte)
  books2: () => bookRow(4, 6, 60) + `
    <rect x="66" y="48" width="28" height="10" rx="1" fill="#2a5a45"/><rect x="68" y="40" width="24" height="8" rx="1" fill="#c8a24e"/>
    <circle cx="80" cy="31" r="9" fill="#cfe6ff" fill-opacity=".35" stroke="#e9e4ff" stroke-width="1.5"/>
    <path d="M80 24 L85 36 H75Z" fill="#2a8a55"/><circle cx="76" cy="28" r="1" fill="#fff"/><circle cx="84" cy="30" r="1" fill="#fff"/>`,
  books3: () => bookRow(9, 30, 94) + `
    <rect x="6" y="20" width="20" height="38" rx="2" fill="#c8a24e"/><rect x="9" y="23" width="14" height="32" fill="#ffd6e1"/>
    <path d="M16 46 C10 41 11 34 14 34 C15 34 16 35 16 36 C16 35 17 34 18 34 C21 34 22 41 16 46Z" fill="#ff6f91"/>`,
  // capibara de peluche (le encantan) junto a unos libros
  capy: () => bookRow(13, 62, 96) + `
    <ellipse cx="32" cy="57" rx="26" ry="3" fill="#000" opacity=".3"/>
    <ellipse cx="32" cy="44" rx="24" ry="14" fill="#a87a52"/>
    <ellipse cx="50" cy="36" rx="12" ry="10" fill="#b8885c"/>
    <rect x="56" y="34" width="8" height="8" rx="3" fill="#8a603e"/>
    <circle cx="44" cy="28" r="3" fill="#8a603e"/>
    <path d="M46 36 q3 -3 6 0" stroke="#2a1620" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    <ellipse cx="45" cy="40" rx="3" ry="1.8" fill="#ff8fb1" opacity=".6"/>
    <rect x="14" y="52" width="6" height="6" rx="2" fill="#8a603e"/><rect x="40" y="52" width="6" height="6" rx="2" fill="#8a603e"/>
    <circle cx="40" cy="24" r="4" fill="#ff9f1c"/><path d="M40 20 l2 -3" stroke="#2a8a55" stroke-width="1.5"/>`,
  // maceta con hiedra que cuelga
  ivy: () => `
    <path d="M30 58 H70 L66 36 H34Z" fill="#b2455e"/><rect x="32" y="33" width="36" height="5" rx="2" fill="#c8586f"/>
    <g fill="#3a9a4f">
      ${[[40, 30], [50, 26], [60, 30], [45, 22], [56, 20]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="5" ry="3.5"/>`).join('')}
    </g>
    <path d="M36 36 C30 46 24 52 20 62 M64 36 C72 44 78 54 80 62" stroke="#2f7a3e" stroke-width="1.5" fill="none"/>
    <g fill="#3a9a4f">${[[33, 42], [28, 50], [23, 58], [68, 42], [74, 50], [79, 58]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="3.5" ry="2.5"/>`).join('')}</g>
    <rect x="80" y="40" width="10" height="18" rx="2" fill="#fffafc"/>
    <path class="flame" d="M85 40 C81 37 83 31 85 28 C87 31 89 37 85 40Z" fill="#ffd166"/>
    <circle cx="85" cy="35" r="7" fill="#ffd166" opacity=".2"/>`,
  // carrito de juguete (le gustan los carros) y una cajita
  car: () => `
    <rect x="6" y="34" width="26" height="24" rx="2" fill="#ff8fb1"/><rect x="6" y="40" width="26" height="4" fill="#fffafc"/>
    <path d="M40 46 H86 Q92 46 92 52 V54 H38 V50 Q38 46 40 46Z" fill="#c8243a"/>
    <path d="M50 46 L56 36 H72 L80 46Z" fill="#c8243a"/>
    <path d="M54 45 L58 38 H64 V45Z M67 45 V38 H71 L76 45Z" fill="#a8d8ff"/>
    <circle cx="50" cy="55" r="5" fill="#1d1418"/><circle cx="50" cy="55" r="2" fill="#c9ccd6"/>
    <circle cx="80" cy="55" r="5" fill="#1d1418"/><circle cx="80" cy="55" r="2" fill="#c9ccd6"/>
    <path d="M42 50 H88" stroke="#f2c14e" stroke-width="1.5"/>`,
  // repisa de arriba del centro: arbolito de Navidad, fotos, reloj y velita
  top: () => `
    <path d="M18 58 L4 58 L11 46 L6 46 L13 34 L9 34 L18 18 L27 34 L23 34 L30 46 L25 46 L32 58Z" fill="#2f7a3e"/>
    <path d="M18 14 l2 4 4 .5 -3 3 1 4 -4 -2 -4 2 1 -4 -3 -3 4 -.5z" fill="#ffd166"/>
    <g fill="#ff6f91"><circle cx="14" cy="42" r="1.6"/><circle cx="22" cy="50" r="1.6"/><circle cx="20" cy="32" r="1.6"/></g>
    <g fill="#f2c14e"><circle cx="21" cy="40" r="1.6"/><circle cx="12" cy="52" r="1.6"/></g>
    <rect x="40" y="28" width="20" height="30" rx="1.5" fill="#fffafc"/><rect x="43" y="31" width="14" height="20" fill="#a8d8ff"/>
    <circle cx="50" cy="40" r="4" fill="#ffd6e1"/><path d="M44 51 Q50 44 56 51Z" fill="#7cc6ff"/>
    <circle cx="74" cy="44" r="12" fill="#c8a24e"/><circle cx="74" cy="44" r="9" fill="#fbf3e6"/>
    <path d="M74 44 V38 M74 44 L78 46" stroke="#3a2230" stroke-width="1.5" stroke-linecap="round"/>
    <rect x="68" y="55" width="12" height="3" rx="1" fill="#c8a24e"/>
    <rect x="88" y="44" width="7" height="14" rx="1.5" fill="#fffafc"/>
    <path class="flame" d="M91.5 44 C88.5 41 90.5 36 91.5 33 C92.5 36 94.5 41 91.5 44Z" fill="#ffd166"/>`
};

function buildMediaUnit() {
  document.querySelectorAll('#mediaUnit .u-cell[data-items]').forEach(cell => {
    cell.innerHTML = `<svg viewBox="0 0 100 60" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      ${UNIT_ITEMS[cell.dataset.items]()}</svg>`;
  });
  // la tele va dentro del hueco central del mueble
  document.getElementById('unitTv').appendChild(document.getElementById('basementTv'));

  // el libro especial: el archivo de recuerdos
  document.querySelector('#mediaUnit .u-cell[data-items="books1"]').insertAdjacentHTML('beforeend', `
    <button id="archiveBook" class="archive-book hotspot" aria-label="Archivo de recuerdos">
      <svg viewBox="0 0 30 70" preserveAspectRatio="none" aria-hidden="true">
        <rect x="1" y="1" width="28" height="68" rx="2" fill="#6e1730"/>
        <rect x="1" y="1" width="5" height="68" fill="#4f0f22"/>
        <rect x="1" y="7" width="28" height="3" fill="#f2c14e"/><rect x="1" y="60" width="28" height="3" fill="#f2c14e"/>
        <text x="17" y="35" text-anchor="middle" dominant-baseline="middle" font-family="Montserrat, sans-serif" font-weight="800"
          font-size="6" letter-spacing="1" fill="#f2c14e" transform="rotate(-90 17 35)">ARCHIVO</text>
        <path d="M17 50 C13 47 13.5 43.5 15.5 43.5 C16.3 43.5 17 44.2 17 45 C17 44.2 17.7 43.5 18.5 43.5 C20.5 43.5 21 47 17 50Z" fill="#ffd6e1"/>
      </svg>
    </button>`);

  // guirnalda con luces en el borde de arriba del mueble
  let g = '<path d="M0 2 Q12.5 9 25 2 T50 2 T75 2 T100 2" fill="none" stroke="#1f6b43" stroke-width="2.4" vector-effect="non-scaling-stroke"/>';
  document.getElementById('unitGarland').innerHTML = g;
  const garland = document.querySelector('#mediaUnit .u-top');
  for (let i = 0; i < 12; i++) {
    const t = (i + 0.5) / 12;
    const local = (t * 4) % 1;
    const bulb = document.createElement('span');
    bulb.className = 'u-bulb';
    bulb.style.left = `${t * 100}%`;
    bulb.style.top = `${(2 + 14 * local * (1 - local)) * 10}%`;
    bulb.style.setProperty('--c', LIGHT_COLORS[i % LIGHT_COLORS.length]);
    bulb.style.animationDelay = `${(i % 3) * 0.4}s`;
    garland.appendChild(bulb);
  }

  // lucecitas colgando en la pared del fondo (por encima del mueble)
  const lights = document.getElementById('basementLights');
  let wire = 'M0 3';
  for (let s = 0; s < 5; s++) wire += ` Q${s * 20 + 10} 16 ${s * 20 + 20} 3`;
  let bulbs = '';
  for (let i = 0; i < 25; i++) {
    const x = (i + 0.5) * 4;
    const seg = (x % 20) / 20;
    const y = 3 + 13 * 4 * seg * (1 - seg) * 0.95;
    bulbs += `<ellipse class="b-bulb-light" cx="${x.toFixed(1)}" cy="${(y + 1.6).toFixed(1)}" rx=".55" ry="1.4"
      fill="${['#ffd27a', '#ff8fb1', '#fff3c4'][i % 3]}" style="animation-delay:${(i % 4) * 0.35}s"/>`;
  }
  lights.innerHTML = `<path d="${wire}" fill="none" stroke="#3a2a2a" stroke-width="1.2" vector-effect="non-scaling-stroke"/>${bulbs}`;
}

/* ---------- Tocadiscos ---------- */

const discAudio = document.getElementById('discAudio');
const turntable = document.getElementById('turntable');
const nowPlaying = document.getElementById('nowPlaying');
let currentDisc = null;
let currentTrack = 0;

function buildCrate() {
  // Cajón en 3D (viewBox 110x100): adentro oscuro detrás de los discos; frente y lado izquierdo delante
  document.getElementById('recordCrate').innerHTML = `
    <svg class="crate-back" viewBox="0 0 110 100" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 40 H92 L110 52 H18Z" fill="#2a1810"/>
      <path d="M0 40 H92 V44 H0Z" fill="#6b4228"/>
    </svg>
    <svg class="crate-box" viewBox="0 0 110 100" preserveAspectRatio="none" aria-hidden="true">
      <path d="M18 52 L0 40 V88 L18 100Z" fill="#5b3a22"/>
      <path d="M2 56 L16 66 M2 72 L16 82" stroke="#4a2c18" stroke-width="2"/>
      <rect x="18" y="52" width="92" height="48" fill="#8a5a35"/>
      <path d="M18 68 H110 M18 84 H110" stroke="#6b4228" stroke-width="2.5"/>
      <path d="M18 52 H110 M0 40 L18 52" stroke="#a8764e" stroke-width="3"/>
      <rect x="54" y="62" width="20" height="5" rx="2.5" fill="#3e2216"/>
    </svg>
    ${DISCS.map((d, i) => `
      <button class="record-sleeve" data-disc="${i}" aria-label="Disco ${escapeHTML(d.titulo)} de ${escapeHTML(d.artista)}"
        style="--i:${i}"><img src="${d.portada}" alt=""></button>`).join('')}`;
}

function playDisc(index) {
  const disc = DISCS[index];
  if (currentDisc !== index) {
    currentDisc = index;
    currentTrack = 0;
    document.getElementById('ttLabel').setAttribute('href', disc.portada);
    document.querySelectorAll('.record-sleeve').forEach(s => s.classList.toggle('chosen', Number(s.dataset.disc) === index));
    turntable.classList.remove('has-record', 'drop');
    void turntable.offsetWidth;
    turntable.classList.add('has-record', 'drop');
  }
  loadTrack(currentTrack);
}

function loadTrack(n) {
  const disc = DISCS[currentDisc];
  if (!disc.canciones.length) {
    showBubble(turntable, '🎵 Este disco todavía no tiene canciones');
    return;
  }
  currentTrack = (n + disc.canciones.length) % disc.canciones.length;
  const track = disc.canciones[currentTrack];
  document.getElementById('npCover').src = disc.portada;
  document.getElementById('npTitle').textContent = `${disc.titulo} · ${disc.artista}`;
  document.getElementById('npTrack').textContent = `${currentTrack + 1}. ${track.titulo}`;
  document.getElementById('npBar').style.width = '0';
  nowPlaying.hidden = false;
  basement.classList.add('music-on');
  discAudio.src = track.archivo;
  pauseAmbient();
  discAudio.play().catch(() => {});
}

function stopDisc() {
  if (discAudio.paused && !turntable.classList.contains('playing')) return;
  discAudio.pause();
  resumeMusic();
}

discAudio.addEventListener('play', () => {
  turntable.classList.add('playing');
  document.getElementById('npPlay').textContent = '❚❚';
});
discAudio.addEventListener('pause', () => {
  turntable.classList.remove('playing');
  document.getElementById('npPlay').textContent = '▶';
});
discAudio.addEventListener('timeupdate', () => {
  if (discAudio.duration) document.getElementById('npBar').style.width = `${(discAudio.currentTime / discAudio.duration) * 100}%`;
});
discAudio.addEventListener('ended', () => {
  const disc = DISCS[currentDisc];
  if (currentTrack < disc.canciones.length - 1) return loadTrack(currentTrack + 1);
  turntable.classList.remove('playing');
  resumeMusic();
});
discAudio.addEventListener('error', () => {
  if (currentDisc === null || !discAudio.getAttribute('src')) return;
  const disc = DISCS[currentDisc];
  showBubble(turntable, `🎵 Falta la canción "${disc.canciones[currentTrack].titulo}"`);
  turntable.classList.remove('playing');
  resumeMusic();
});

/* ---------- Tele antigua ---------- */

// Si pones un video en esta ruta (por ejemplo una escena del dorama), la tele lo muestra
// en vez del dibujo. Déjalo vacío ('') para usar el dibujo.
const TV_VIDEO = 'videos/mandarinas.mp4';
const tv = document.getElementById('basementTv');
const tvVideo = document.getElementById('tvVideo');
const tvZoom = document.getElementById('tvZoom');
let tvTimer;

// la vista de cerca usa la misma escena dibujada que la tele chica
document.getElementById('tvBig').prepend(tv.querySelector('.tv-scene').cloneNode(true));

function openTvZoom() {
  tvZoom.classList.add('show');
  if (!TV_VIDEO) return;
  if (tvVideo.getAttribute('src') !== TV_VIDEO) tvVideo.src = TV_VIDEO;
  tvVideo.hidden = false;
  stopDisc();
  pauseAmbient();
  tvVideo.play().catch(() => {});
}

function closeTvZoom() {
  tvZoom.classList.remove('show');
  if (!tvVideo.paused) {
    tvVideo.pause();
    resumeMusic();
  }
}

// Tocar la tele: si está apagada se prende (estática → canal) y se ve de cerca
function toggleTv() {
  clearTimeout(tvTimer);
  if (tv.classList.contains('on')) return openTvZoom();
  tv.classList.add('on');
  tvTimer = setTimeout(() => {
    tv.classList.add('tuned');
    openTvZoom();
  }, 700);
}

function turnOffTv() {
  clearTimeout(tvTimer);
  closeTvZoom();
  tv.classList.remove('on', 'tuned');
}

tvVideo.addEventListener('playing', () => tvVideo.classList.add('playing'));
tvVideo.addEventListener('error', () => {
  tvVideo.hidden = true; // si el video no está, queda el dibujo
  resumeMusic();
});

/* ---------- Archivo de recuerdos ---------- */

const archiveView = document.getElementById('archiveView');
const archiveIndex = document.getElementById('archiveIndex');
const archiveLetter = document.getElementById('archiveLetter');

const archivePages = item => item.imagen
  ? [item.imagen]
  : Array.from({ length: item.paginas }, (_, i) => i + 1)
    .filter(n => !(item.omitir || []).includes(n))
    .map(n => `${item.carpeta}/${String(n).padStart(2, '0')}.jpg`);

function buildArchive() {
  archiveIndex.innerHTML = ARCHIVE.map((item, i) => `
    <button class="archive-folder" data-letter="${i}" style="--c:${item.color};--tilt:${(i % 2 ? 1.5 : -1.5)}deg">
      <span class="folder-tab">${String(i + 1).padStart(2, '0')}</span>
      <span class="folder-body">
        <img src="${archivePages(item)[0]}" alt="" loading="lazy">
        <span class="folder-label">
          <strong>${escapeHTML(item.titulo)}</strong>
          <small>${escapeHTML(item.sub)}</small>
          <em>${item.de === 'tuyo' ? 'de ti para mí ♥' : 'de mí para ti ♥'} · ${archivePages(item).length} ${archivePages(item).length === 1 ? 'hoja' : 'hojas'}</em>
        </span>
      </span>
    </button>`).join('');
}

function showArchiveIndex() {
  archiveLetter.hidden = true;
  archiveLetter.innerHTML = '';
  archiveIndex.hidden = false;
  document.getElementById('archiveTitle').textContent = 'Todas nuestras cartas';
  document.getElementById('archiveCount').textContent = `${ARCHIVE.length} cartas`;
  document.getElementById('archiveBack').textContent = '✕ Cerrar';
}

function openArchive() {
  stopDisc();
  showArchiveIndex();
  archiveView.hidden = false;
  archiveIndex.scrollTop = 0;
}

function openLetterFile(i) {
  const item = ARCHIVE[i];
  const pages = archivePages(item);
  archiveIndex.hidden = true;
  archiveLetter.hidden = false;
  archiveLetter.innerHTML = pages.map((src, n) => `
    <figure class="letter-sheet">
      <img src="${src}" alt="${escapeHTML(item.titulo)}, hoja ${n + 1}" loading="${n < 2 ? 'eager' : 'lazy'}">
      ${pages.length > 1 ? `<figcaption>${n + 1} / ${pages.length}</figcaption>` : ''}
    </figure>`).join('') + '<p class="letter-end">♥</p>';
  archiveLetter.scrollTop = 0;
  document.getElementById('archiveTitle').textContent = item.titulo;
  document.getElementById('archiveCount').textContent = item.sub;
  document.getElementById('archiveBack').textContent = '← Archivo';
}

archiveView.addEventListener('click', event => {
  event.stopPropagation();
  if (event.target.closest('#archiveBack')) {
    if (!archiveLetter.hidden) return showArchiveIndex();
    archiveView.hidden = true;
    return;
  }
  const folder = event.target.closest('.archive-folder');
  if (folder) return openLetterFile(Number(folder.dataset.letter));
  // tocar una hoja la abre en grande (se puede hacer zoom con los dedos)
  const sheet = event.target.closest('.letter-sheet img');
  if (sheet) {
    document.getElementById('photoZoomImg').src = sheet.src;
    document.getElementById('photoZoom').hidden = false;
  }
});

const BASEMENT_LINES = {
  mouse: ['🐭 ¡Ñic, ñic!', '🐭 ¡Shhh! Este es mi escondite.', '🐭 ¿Trajiste queso?']
};
const basementIndex = {};

basement.addEventListener('click', event => {
  if (event.target.closest('#basementBack')) {
    stopDisc();
    turnOffTv();
    archiveView.hidden = true;
    return enterRoom();
  }
  const sleeve = event.target.closest('.record-sleeve');
  if (sleeve) return playDisc(Number(sleeve.dataset.disc));
  if (event.target.closest('#npPrev')) return loadTrack(currentTrack - 1);
  if (event.target.closest('#npNext')) return loadTrack(currentTrack + 1);
  if (event.target.closest('#npPlay') || event.target.closest('#turntable')) {
    if (currentDisc === null) return showBubble(turntable, '💿 Elige un disco del cajón');
    if (discAudio.paused) {
      pauseAmbient();
      discAudio.play().catch(() => {});
    } else {
      stopDisc();
    }
    return;
  }
  if (event.target.closest('#archiveBook')) return openArchive();
  if (event.target.closest('#tvOff')) return turnOffTv();
  if (event.target === tvZoom) return closeTvZoom();
  if (event.target.closest('#basementTv')) return toggleTv();
  const spot = event.target.closest('#basementMouse');
  if (!spot) return;
  const key = 'mouse';
  const lines = BASEMENT_LINES[key];
  basementIndex[key] = ((basementIndex[key] ?? -1) + 1) % lines.length;
  showBubble(spot, lines[basementIndex[key]]);
  react(spot);
});

const frameView = document.getElementById('frameView');

room.addEventListener('click', event => {
  const uniButton = event.target.closest('[data-uni]');
  if (uniButton) return uniAction(uniButton.dataset.uni);
  if (event.target.closest('#uniBarClose')) return (uniBar.hidden = true);
  if (event.target.closest('#easterUni')) {
    if (uniState === 'hidden') return uniComeOut();
    if (uniState === 'out') {
      uniBar.hidden = false;
      uniAction('acariciar');
    }
    return;
  }
  const stocking = event.target.closest('#candyStocking');
  if (stocking) return throwCandies(stocking);
  if (event.target.closest('#secretPassage')) return descend();
  const fireplace = event.target.closest('.fireplace');
  if (fireplace) return countFireTap(event, fireplace);
  const flower = event.target.closest('#shelfFlower');
  if (flower) return releasePlushies(flower);
  if (event.target.closest('#shelfFrame')) {
    bubble.hidden = true;
    return frameView.classList.add('show');
  }
  if (event.target.closest('#frameClose') || event.target === frameView) return frameView.classList.remove('show');
  if (event.target.closest('#tapePlay')) return voice.paused ? playVoice() : voice.pause();
  if (event.target.closest('.tape-progress')) return seekVoice(event);
  if (event.target.closest('#recorderClose') || event.target === recorderView) return closeRecorder();
  if (event.target.closest('#mp3Play')) return mp3Audio.paused ? playMp3() : mp3Audio.pause();
  if (event.target.closest('#mp3Back')) return seekMp3(0, true);
  if (event.target.closest('#mp3Rew')) return seekMp3(-10);
  if (event.target.closest('#mp3Fwd')) return seekMp3(10);
  if (event.target.closest('.mp3-progress')) {
    const r = event.target.closest('.mp3-progress').getBoundingClientRect();
    return seekMp3(((event.clientX - r.left) / r.width) * (mp3Audio.duration || 0), true);
  }
  if (event.target.closest('.mp3-line') && mp3Audio.duration) {
    const i = mp3Lines.findIndex(l => l.el === event.target.closest('.mp3-line'));
    return seekMp3(mp3Times()[i], true);
  }
  if (event.target.closest('#mp3Close') || event.target === mp3View) return closeMp3();
  if (event.target.closest('#revealCopy')) return copyCode();
  if (event.target.closest('#revealClose') || event.target === giftReveal) return closeReveal();
  const bookButton = event.target.closest('[data-book]');
  if (bookButton && BOOKS[bookButton.dataset.book]) return openBook(Number(bookButton.dataset.book));
  const gift = event.target.closest('.gift');
  if (gift) return openGift(gift);
  if (event.target.closest('#shelfButton')) return openShelf();
  if (event.target.closest('#shelfBack')) return closeShelf();
  const drawer = event.target.closest('.drawer');
  if (drawer) return toggleDrawer(drawer);

  const spot = event.target.closest('[data-say]');
  if (!spot || opening) return;
  say(spot, spot.dataset.say);
  react(spot);
});

/* ---------- Inicio ---------- */

document.addEventListener('pointerdown', startMusic);
// Dentro de celular.html: con el primer toque pide pantalla completa horizontal (Android)
document.addEventListener('pointerdown', () => {
  try { if (window.parent !== window && window.parent.goLandscape) window.parent.goLandscape(); } catch (e) {}
}, { once: true });
document.getElementById('skipIntro').addEventListener('click', () => enterRoom());

document.addEventListener('click', event => {
  const control = event.target.closest('[data-go]');
  if (!control) return;
  if (control.dataset.go === 'sala') enterRoom();
  else showScreen(control.dataset.go);
});

function routeFromHash() {
  const hash = location.hash.replace('#', '');
  if (hash === 'sala' || hash === 'libreria') {
    if (!document.getElementById('sala').classList.contains('active')) enterRoom(false);
    return hash === 'libreria' ? openShelf(false) : closeShelf(false);
  }
  if (hash === 'sotano') return enterBasement(false);
  if (hash.startsWith('libro-') && BOOKS[hash.slice(6)]) return openBook(Number(hash.slice(6)), false);
  startIntro();
}

window.addEventListener('popstate', routeFromHash);

buildStars();
buildRoofLights();
buildSnow();
buildGarland();
buildTreeDecor();
buildCabinDecor();
buildBasement();
buildMediaUnit();
buildArchive();
buildCrate();
buildBookshelf();
renderGifts();
routeFromHash();

// Vista previa para revisar la intro en un segundo exacto: index.html?t=5
const previewTime = Number(new URLSearchParams(location.search).get('t'));
if (previewTime) {
  clearTimeout(introTimer);
  document.getAnimations().forEach(a => { a.pause(); a.currentTime = previewTime * 1000; });
}
