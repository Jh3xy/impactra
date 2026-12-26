import '../style/style.css';
import '../style/overrides.css';
import './utils.js'
import './videos.js'

console.log('[VITE] Status : 200 OK');

/* Nav dropdown: keeps the existing nav content, wraps it in a row and adds a panel under it */
const nav = document.querySelector('.nav');
const menuBtn = document.getElementById('menu-btn');
const icon = menuBtn.querySelector('.ms');
const bar = document.createElement('div');
bar.className = 'bar';
bar.append(...nav.childNodes);
nav.append(bar);
nav.insertAdjacentHTML('beforeend', `
  <div class="drop" id="drop"><div>
    <a class="l sm" href="#">Programs</a><a class="l sm" href="#">Dashboard</a>
    <a class="l" href="#">Plans</a><a class="l" href="#">Why Impactra</a><a class="l" href="#mission">Our mission</a>
    <div class="auth"><a class="l" href="#">Sign up</a><a class="l" href="#">Log in</a></div>
  </div></div>`);

nav.querySelector('.d').insertAdjacentHTML('afterend', '<span class="brand">Impactra</span>');

const setMenu = open => {
  nav.classList.toggle('open', open);
  menuBtn.setAttribute('aria-expanded', open);
  icon.textContent = open ? 'close' : 'menu';
};
setMenu(false);
menuBtn.setAttribute('aria-controls', 'drop');
menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
addEventListener('click', e => {
  if (!nav.contains(e.target) || e.target.closest('.drop a')) setMenu(false);
});
addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

/* Scroll cue: hide after 80px */
const cue = document.getElementById('cue');
const onScroll = () => cue.classList.toggle('gone', scrollY > 80);
addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* Arch behind the hero photo */
document.querySelector('.photo').insertAdjacentHTML('beforebegin', '<span class="arch" aria-hidden="true"></span>');
