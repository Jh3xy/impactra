import '../style/videos.css';

/* ---------- Testimonials: Cloudinary videos ---------- */
const CLOUD = 'https://res.cloudinary.com/uszw1lqe/video/upload/';
// [video ID, name, location, still image]. Names and places are demos: replace them before launch.
// Still image is optional: put it in public/stills/ and add '/stills/name.jpg' as the 4th value
const videos = [
  ['VID-20261226-WA0026', 'Community outreach', 'On the ground'],
  ['VID-20261226-WA0032', 'Adaeze O.', 'Enugu'],
  ['VID-20261226-WA0031', 'Ademide B.', 'Ibadan'],
  ['VID-20261226-WA0040', 'Blessing E.', 'Calabar'],
  ['VID-20261226-WA0023_1', 'Abasilove', 'Kano'],
  ['VID-20261226-WA0017', 'Coach Jennifer', 'Owerri'],
  ['VID-20261226-WA0020', 'Aishat Opeyemi', 'Lagos'],
  ['VID-20261226-WA0038', 'Angela', 'Port Harcourt']
];

document.querySelector('.feat').insertAdjacentHTML('afterend', `
<section class="vids">
  <h2>Testimonials</h2>
  <p>What people are saying</p>
  <ul class="vrow">${videos.map(([id, name, place, still]) => `
    <li>
      <div class="vc load" data-state="idle">
        <video data-src="${CLOUD}${id}.mp4#t=0.1" preload="metadata" playsinline loop></video>
        ${still ? `<img src="${still}" alt="">` : ''}
        <button aria-label="Play video: ${name}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg></button>
      </div>
      <b>${name}</b><span>${place}</span>
    </li>`).join('')}
  </ul>
  <div class="vnav">
    <button class="arrow" data-step="-1" aria-label="Previous videos"><span class="ms">arrow_back</span></button>
    <button class="arrow" data-step="1" aria-label="Next videos"><span class="ms">arrow_forward</span></button>
  </div>
</section>`);

const vcards = [...document.querySelectorAll('.vc')];
const vrow = document.querySelector('.vrow');
const offscreen = new IntersectionObserver(entries => entries.forEach(e => {
  if (e.intersectionRatio < .5) e.target.querySelector('video').pause();
}), { threshold: [0, .5] });

// fetch a card's first frame only when it is about to be seen
const nearby = new IntersectionObserver(entries => entries.forEach(e => {
  if (!e.isIntersecting) return;
  const v = e.target.querySelector('video');
  if (!v.src) v.src = v.dataset.src;
  nearby.unobserve(e.target);
}), { rootMargin: '200px' });

vcards.forEach(card => {
  const video = card.querySelector('video'), img = card.querySelector('img'), btn = card.querySelector('button');
  const set = state => card.dataset.state = state;

  // skeleton stays until there is something to show (or it fails)
  const ready = () => card.classList.remove('load');
  if (img) {
    img.onload = ready;
    img.onerror = () => { img.remove(); load(); };
    if (img.complete && img.naturalWidth) ready();
  } else {
    video.onloadeddata = video.onloadedmetadata = ready;
    nearby.observe(card);
  }
  function load() { if (!video.src) video.src = video.dataset.src; }

  btn.onclick = () => {
    if (!video.paused) return video.pause();
    vcards.forEach(c => c !== card && c.querySelector('video').pause());
    if (video.error) video.load();   // retry after a failed load
    load();
    set('busy');
    video.play().catch(() => { if (video.paused) set('idle'); });
  };
  video.onplaying = () => { card.classList.add('started'); ready(); set('playing'); };
  video.onwaiting = () => { if (!video.paused) set('busy'); };
  video.onpause = () => set('idle');
  video.onerror = () => { video.pause(); ready(); set('idle'); };
  offscreen.observe(card);
});

document.querySelector('.vnav').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (b) vrow.scrollBy({ left: Number(b.dataset.step) * vrow.clientWidth * .8, behavior: 'smooth' });
});

// same rise-in as the other sections
const vseen = new IntersectionObserver(entries => entries.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add('seen');
  vseen.unobserve(e.target);
}), { threshold: .1 });
document.querySelectorAll('.vids h2, .vids>p, .vrow').forEach(el => { el.classList.add('rv'); vseen.observe(el); });
