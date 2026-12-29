/* =========================================================
   saitama.js -- Hand-crafted 24x30 16-bit Pixel Art Saitama
   Sits discreetly in the bottom-right corner with subtle cape
   flutter, occasional deadpan blink, bald-head comic glint on
   hover, and his iconic quote bubble.
   ========================================================= */

const PALETTE = {
  O: '#16161A', // crisp pixel ink outline & eyes
  S: '#FAD5B8', // skin
  s: '#E0AE88', // skin shade / ears / chin
  H: '#FFFFFF', // bald head specular shine & sclera
  W: '#F4F3F0', // white hero cape
  w: '#CBCBD3', // cape fold shadow
  Y: '#F2C53D', // mustard-yellow hero jumpsuit
  y: '#CE991A', // jumpsuit shadow
  G: '#FBE07A', // gold belt buckle & chest zip
  R: '#C92E26', // crimson red gloves & boots (matches --seal)
  r: '#8F1B17', // crimson shade
  h: '#EA564B', // crimson highlight
  M: '#4E372D', // deadpan brows & flat mouth
  K: '#2C2C33', // cape collar clasps
};

// Base 24x30 pixel-art Saitama sprite (frame 0: calm breeze)
const BASE_SPRITE = [
  '........................', // 00
  '.........OOOOOO.........', // 01
  '.......OOHHSSSSOO.......', // 02
  '......OHHSSSSSSSsO......', // 03
  '......OHSSSSSSSSsO......', // 04
  '......OSSSSSSSSSsO......', // 05
  '.....OsSSMMSSMMSSsO.....', // 06
  '.....OsSSOHSSOHSSsO.....', // 07
  '......OSSOHSSOHSsO......', // 08
  '......OSSSSsSSSSsO......', // 09
  '......OSSSMMMMSSsO......', // 10
  '.......OOSssssSOO.......', // 11
  '.......OWKOOOOKWO.......', // 12
  '.....OOWWWYYYYWWWOO.....', // 13
  '....OWwOYYYGyYYYOwWO....', // 14
  '...OWwOYOYYYYYYOYOwWO...', // 15
  '..OWwOYYOYYGyYYOYYOwWO..', // 16
  '..OWwOhROYYYYYYORhOwWO..', // 17
  '..OWwORROYYYYYYORROwWO..', // 18
  '..OWwORrOOOGGOOOrROwWO..', // 19
  '..OWwwOOOYYYYYYOOOwwwO..', // 20
  '...OWwwOYYOWWOYYOwwwO...', // 21
  '...OWwwOYYOWWOYYOwwwO...', // 22
  '....OWwOhROWWOOhROwWO...', // 23
  '....OOWORROWWORROWOO....', // 24
  '.......ORrOOOOOrRO......', // 25
  '.......ORrO..OrRO.......', // 26
  '......ORrrO..OrrRO......', // 27
  '......OOOOO..OOOOO......', // 28
  '........................', // 29
];

// Subtle 1px wind flutter variation for the flowing white cape (rows 15..24)
const CAPE_GUST_LEFT = {
  15: '..OWwwOYOYYYYYYOYOwWO...',
  16: '.OWwwOYYOYYGyYYOYYOwO...',
  17: '.OWwwOhROYYYYYYORhOwO...',
  18: '.OWwwORROYYYYYYORROwO...',
  19: '.OWwwORrOOOGGOOOrROwO...',
  20: '.OWwwwOOOYYYYYYOOOwwO...',
  21: '..OWwwwOYYOWWOYYOwwO....',
  22: '..OWwwwOYYOWWOYYOwwO....',
  23: '...OWwwOhROWWOOhROwO....',
  24: '...OOWwORROWWORROWOO....',
};

const CAPE_GUST_RIGHT = {
  15: '...OWwOYOYYYYYYOYOwwWO..',
  16: '...OwOYYOYYGyYYOYYOwwWO.',
  17: '...OwOhROYYYYYYORhOwwWO.',
  18: '...OwORROYYYYYYORROwwWO.',
  19: '...OwORrOOOGGOOOrROwwWO.',
  20: '...OWwOOOYYYYYYOOOwwwWO.',
  21: '....OWwOYYOWWOYYOwwwWO..',
  22: '....OWwOYYOWWOYYOwwwWO..',
  23: '....OWwOhROWWOOhROwwWO..',
  24: '....OOWORROWWORROwWOO...',
};

export function initSaitamaCompanion() {
  const widget = document.getElementById('saitama-corner');
  const trigger = document.getElementById('saitama-trigger');
  const canvas = document.getElementById('saitama-canvas');
  if (!widget || !trigger || !canvas) return null;

  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const W = 24;
  const H = 30;
  const SCALE = 2;
  canvas.width = W * SCALE;
  canvas.height = H * SCALE;
  ctx.imageSmoothingEnabled = false;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let hovered = false;
  let capeFrame = 0;
  let blinkUntil = 0;
  let nextBlinkAt = performance.now() + 3400;
  let sparklePhase = 0;

  function drawPixel(x, y, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x * SCALE, y * SCALE, SCALE, SCALE);
  }

  function render(now) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Grounded subtle pixel shadow beneath red boots
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    ctx.fillStyle = isDark ? 'rgba(242, 242, 244, 0.14)' : 'rgba(18, 18, 19, 0.16)';
    ctx.fillRect(6 * SCALE, 29 * SCALE, 12 * SCALE, SCALE);

    const isBlinking = now < blinkUntil;
    const capeOverride = capeFrame === 1 ? CAPE_GUST_LEFT : capeFrame === 2 ? CAPE_GUST_RIGHT : null;

    for (let y = 0; y < H; y++) {
      let row = (capeOverride && capeOverride[y]) || BASE_SPRITE[y];
      if (isBlinking && y === 7) row = '.....OsSSSSSSSSSSsO.....';
      if (isBlinking && y === 8) row = '......OSSMMSSMMSSsO.....';

      for (let x = 0; x < W; x++) {
        const ch = row[x];
        if (!ch || ch === '.') continue;
        const col = PALETTE[ch];
        if (col) drawPixel(x, y, col);
      }
    }

    // Iconic comic bald-head glint sparkle when hovering over Saitama!
    if (hovered) {
      const bright = sparklePhase % 2 === 0;
      const glintColor = bright ? '#FFFFFF' : '#F2C53D';
      const gx = 5;
      const gy = 2;
      drawPixel(gx, gy, glintColor);
      drawPixel(gx - 1, gy, '#F2C53D');
      drawPixel(gx + 1, gy, '#F2C53D');
      drawPixel(gx, gy - 1, '#F2C53D');
      drawPixel(gx, gy + 1, '#F2C53D');
    }
  }

  // Hover + focus + mobile click toggle
  widget.addEventListener('pointerenter', () => {
    hovered = true;
    render(performance.now());
  });
  widget.addEventListener('pointerleave', () => {
    hovered = false;
    render(performance.now());
  });

  trigger.addEventListener('click', (e) => {
    e.stopPropagation();
    const open = widget.classList.toggle('is-open');
    trigger.setAttribute('aria-expanded', open ? 'true' : 'false');
    hovered = open;
    render(performance.now());
  });

  document.addEventListener('click', (e) => {
    if (widget.classList.contains('is-open') && !widget.contains(e.target)) {
      widget.classList.remove('is-open');
      trigger.setAttribute('aria-expanded', 'false');
      hovered = false;
      render(performance.now());
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && widget.classList.contains('is-open')) {
      widget.classList.remove('is-open');
      trigger.setAttribute('aria-expanded', 'false');
      hovered = false;
      render(performance.now());
    }
  });

  // Lightweight 260ms tick (near-zero CPU!) for pixel cape flutter & deadpan blink
  render(performance.now());
  if (!reducedMotion) {
    window.setInterval(() => {
      if (document.visibilityState === 'hidden') return;
      const now = performance.now();
      capeFrame = (capeFrame + 1) % 3;
      if (hovered) sparklePhase += 1;
      if (now >= nextBlinkAt) {
        blinkUntil = now + 180;
        nextBlinkAt = now + 3800 + Math.random() * 2600;
      }
      render(now);
    }, 280);
  }

  return {
    redraw: () => render(performance.now()),
  };
}
