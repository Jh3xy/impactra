import '../style/overrides.css';
import '../style/tweaks.css';

document.querySelector('.strip')?.remove();

/* ---------- Hero: torn paper edge + offset colours (works on any transparent cutout) ---------- */
const photo = document.querySelector('.photo');

async function paperEdge() {
  await photo.decode();
  const w = photo.naturalWidth, h = photo.naturalHeight;
  const s = w / 800;                       // scale effect sizes with the image
  const pad = Math.round(18 * s), W = w + pad * 2, H = h + pad;
  const make = () => Object.assign(document.createElement('canvas'), { width: W, height: H });
  const tint = (src, color) => {
    const c = make(), x = c.getContext('2d');
    x.drawImage(src, 0, 0);
    x.globalCompositeOperation = 'source-in';
    x.fillStyle = color; x.fillRect(0, 0, W, H);
    return c;
  };

  // 1. grow the silhouette
  const grown = make(), g = grown.getContext('2d');
  for (let a = 0; a < 32; a++) {
    const t = a / 32 * Math.PI * 2;
    g.drawImage(photo, pad + Math.cos(t) * 7 * s, pad + Math.sin(t) * 7 * s);
  }
  // 2. roughen its edge with seeded noise so it looks torn
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const cell = 7 * s, cols = Math.ceil(W / cell) + 2;
  const noise = Array.from({ length: cols * (Math.ceil(H / cell) + 2) }, () => rnd() - .5);
  const at = (x, y) => {
    const fx = x / cell, fy = y / cell, i = fx | 0, j = fy | 0, u = fx - i, v = fy - j;
    const n = (a, b) => noise[b * cols + a];
    return (n(i, j) * (1 - u) + n(i + 1, j) * u) * (1 - v) + (n(i, j + 1) * (1 - u) + n(i + 1, j + 1) * u) * v;
  };
  const src = g.getImageData(0, 0, W, H), out = g.createImageData(W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const n = at(x, y) * 5.5 * s + (rnd() - .5) * s;
    const sx = Math.max(0, Math.min(W - 1, Math.round(x + n)));
    const sy = Math.max(0, Math.min(H - 1, Math.round(y + n)));
    out.data[(y * W + x) * 4 + 3] = src.data[(sy * W + sx) * 4 + 3] > 110 ? 255 : 0;
  }
  g.putImageData(out, 0, 0);

  // 3. stack: green sliver, amber offset, paper, photo
  const c = make(), x = c.getContext('2d');
  x.drawImage(tint(grown, '#12A53A'), 5 * s, 1 * s);
  x.drawImage(tint(grown, '#FFAE12'), -10 * s, -4 * s);
  x.drawImage(tint(grown, '#FFFDF6'), 0, 0);
  x.drawImage(photo, pad, pad);
  photo.width = W; photo.height = H;
  photo.src = c.toDataURL();
}
paperEdge().catch(e => console.warn('paper edge skipped', e));

/* ---------- Hero: scribbles. Positions are for THIS photo; move them if it changes ---------- */
photo.insertAdjacentHTML('afterend', `
  <svg class="doodle" viewBox="0 0 834 390" aria-hidden="true">
    <path pathLength="1" d="M118 92 L88 76"/>
    <path pathLength="1" d="M124 64 L104 38"/>
    <path pathLength="1" d="M146 48 L142 22"/>
    <path pathLength="1" d="M530 92 C548 62 578 54 570 76 C562 96 544 66 586 44"/>
    <path pathLength="1" d="M572 42 L588 43 L582 58"/>
    <path pathLength="1" d="M322 56 C322 48 308 43 309 28 C310 14 320 7 332 8 C345 9 354 18 353 30 C352 44 339 48 340 56"/>
    <path pathLength="1" d="M322 63 L340 62"/>
    <path pathLength="1" d="M325 70 L337 69"/>
    <path pathLength="1" d="M325 55 L324 38 L331 44 L338 37 L337 55"/>
    <path pathLength="1" d="M298 14 L287 7"/>
    <path pathLength="1" d="M331 -6 L331 -18"/>
    <path pathLength="1" d="M365 16 L376 9"/>
    <path pathLength="1" d="M296 36 L283 38"/>
    <path pathLength="1" d="M367 38 L379 41"/>
  </svg>`);

/* ---------- Features section ---------- */
// Fill these in. cta/link: button under the description (cta: '' hides it). img: a path like '/src/assets/rent.jpg' (leave '' for the placeholder)
const features = [1, 2, 3, 4, 5].map(n => ({
  img: '',
  caption: `Card ${n}`,
  title: `Feature title ${n}`,
  text: `Placeholder text for feature ${n}. Replace this with two or three short sentences.`,
  cta: `Explore card ${n}`,
  link: '#'
}));

document.querySelector('.hero').insertAdjacentHTML('afterend', `
<section class="feat">
  <h2>Our programs</h2>
  <div class="cluster">${features.map((f, i) => `
    <button class="pola" data-i="${i}" aria-label="${f.title}">
      <span class="pic"${f.img ? ` style="background-image:url('${f.img}')"` : ''}></span>
      <span class="cap">${f.caption}</span>
    </button>`).join('')}
  </div>
  <div class="ctrl">
    <button class="arrow" data-step="-1" aria-label="Previous"><span class="ms">arrow_back</span></button>
    <div class="dots">${features.map((f, i) => `<button data-i="${i}" aria-label="Show ${f.title}"></button>`).join('')}</div>
    <button class="arrow" data-step="1" aria-label="Next"><span class="ms">arrow_forward</span></button>
  </div>
  <div class="info" aria-live="polite"><h3></h3><p></p><a class="fcta"></a></div>
</section>`);

/* ---------- Our Mission: sits between the hero and the features ---------- */
document.querySelector('.hero').insertAdjacentHTML('afterend', `
<section class="mission" id="mission">
  <h2>Our mission</h2>
  <p class="big">IMPACTRA is a humanitarian and social impact organization focused on transforming lives and building stronger communities. Through initiatives in community development, healthcare, youth and women empowerment, talent discovery, skills acquisition and humanitarian support for people to grow, thrive and reach their full potential.</p>
  <svg class="tgt" viewBox="0 0 200 180" aria-hidden="true">
    <path pathLength="1" d="M112 30 C152 30 180 60 179 98 C178 138 147 167 108 166 C68 165 40 136 41 97 C42 60 72 31 116 32"/>
    <path pathLength="1" d="M111 54 C136 53 156 73 155 98 C154 124 134 143 109 142 C84 141 65 122 66 97 C67 73 86 55 115 55"/>
    <path pathLength="1" d="M110 78 C122 77 132 87 131 99 C130 111 121 119 109 118 C97 117 89 108 90 97 C91 86 100 78 113 79"/>
    <path pathLength="1" d="M24 18 L108 97"/>
    <path pathLength="1" d="M24 18 L23 39 M24 18 L45 17 M38 31 L37 50 M38 31 L57 30"/>
    <path pathLength="1" d="M8 112 L106 99"/>
    <path pathLength="1" d="M8 112 L21 97 M8 112 L25 123 M25 110 L38 95 M25 110 L42 121"/>
  </svg>
</section>`);

/* ---------- Sponsors marquee: sits between the mission and the features ---------- */
// Fill these in. img: a path like '/sponsors/name.png' (files go in public/sponsors/). Leave '' for the placeholder mark
const sponsors = Array.from({ length: 10 }, (_, i) => ({ name: `Sponsor ${i + 1}`, img: '' }));
const marks = [
  '<circle cx="12" cy="12" r="9"/>',
  '<path d="M12 3l10 18H2z"/>',
  '<rect x="4" y="4" width="16" height="16" rx="4"/>',
  '<path d="M12 2l10 10-10 10L2 12z"/>'
];
const sponsorList = hidden => `<ul${hidden ? ' aria-hidden="true"' : ''}>${sponsors.map((s, i) => `
  <li>${s.img ? `<img src="${s.img}" alt="">` : `<svg viewBox="0 0 24 24" aria-hidden="true">${marks[i % marks.length]}</svg>`}${s.name}</li>`).join('')}</ul>`;
document.querySelector('.mission').insertAdjacentHTML('afterend',
  `<section class="mq" aria-label="Our sponsors">${sponsorList(false)}${sponsorList(true)}</section>`);

const feat = document.querySelector('.feat');
const cards = [...feat.querySelectorAll('.pola')];
const dots = [...feat.querySelectorAll('.dots button')];
const info = feat.querySelector('.info');
let order = features.map((_, i) => i), current = 0;

function show(i) {
  current = (i + features.length) % features.length;
  order = [current, ...order.filter(k => k !== current)];
  order.forEach((k, p) => cards[k].style.zIndex = features.length - p);
  cards.forEach((c, k) => { c.classList.toggle('on', k === current); c.setAttribute('aria-pressed', k === current); });
  dots.forEach((d, k) => d.setAttribute('aria-current', k === current));
  info.querySelector('h3').textContent = features[current].title;
  info.querySelector('p').textContent = features[current].text;
  const cta = info.querySelector('.fcta');
  cta.textContent = features[current].cta;
  cta.href = features[current].link;
  cta.hidden = !features[current].cta;
  info.classList.remove('in'); void info.offsetWidth; info.classList.add('in');
}
feat.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (b) show(b.dataset.step ? current + Number(b.dataset.step) : Number(b.dataset.i));
});
show(0);

/* ---------- Reveal on scroll: same rise as the hero headline ---------- */
// Split headings into words so they can rise one after another
let delay = 0;
document.querySelectorAll('.mission h2, .mission .big, .feat h2').forEach(el => {
  delay = 0;
  [...el.childNodes].forEach(node => {
    const parts = node.nodeType === 3
      ? node.textContent.split(/(\s+)/).filter(Boolean).map(t =>
          t.trim() ? Object.assign(document.createElement('span'), { textContent: t }) : document.createTextNode(t))
      : [node];
    parts.forEach(p => {
      if (p.nodeType !== 1) return;
      p.classList.add('rv', 'wr');
      p.style.setProperty('--i', delay++);
    });
    node.replaceWith(...parts);
  });
});
// Everything else in the programs section rises as one block
document.querySelectorAll('.cluster, .ctrl, .info h3, .info p').forEach(el => el.classList.add('rv'));

const seen = new IntersectionObserver(entries => entries.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.querySelectorAll('.wr').forEach(w => w.classList.add('seen'));
  e.target.classList.add('seen');
  seen.unobserve(e.target);
}), { threshold: .2 });
document.querySelectorAll('.mission h2, .mission .big, .tgt, .feat h2, .cluster, .ctrl, .info h3, .info p').forEach(el => seen.observe(el));

/* ---------- Headline pill: photo if public/faces.webp exists, otherwise the logo stays ---------- */
const faces = new Image();
faces.alt = '';
faces.onload = () => document.querySelector('h1 .chip')?.replaceChildren(faces);
faces.src = '/faces.webp';
