{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], root = document.documentElement;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, T = TRACKS;
const art = (k, n) => T[k].c.replace('600x600', `${n}x${n}`);
const img = (k, sizes, alt = '', lazy = true) => `<img ${lazy ? 'loading="lazy"' : ''} decoding="async" src="${art(k, 1200)}" srcset="${[600, 1200, 2000, 3000].map(n => art(k, n) + ` ${n}w`).join(',')}" sizes="${sizes}" alt="${esc(alt)}">`;
root.classList.add('js');

/* ---------- content ---------- */
const POR = 'https://is1-ssl.mzstatic.com/image/thumb/AMCArtistImages221/v4/cc/75/34/cc7534cf-7255-9711-0802-4df34b5e40b9/ami-identity-66cca7367521f1c71cddd520ba9f1380-2025-05-15T06-20-43.093Z_cropped.png/';
$('#portrait').srcset = [1600, 2600, 3840, 5464].map(n => `${POR}${n}x${n}bb-85.jpg ${n}w`).join(','); $('#portrait').sizes = '(max-aspect-ratio:1/1) 78vh, 74vw'; $('#portrait').src = POR + '2600x2600bb-85.jpg';

$('#chapters').innerHTML = CHAPTERS.map(c => `<article class="chap"><div class="cover ${c.logo ? 'logo' : ''}">${c.logo ? '<span class="sm" data-sm="after"></span>' : img(c.k, '30vw', 'Cover art: ' + T[c.k].al, false)}</div>
  <div class="txt"><span class="yr">${c.y}</span><h3>${esc(c.h)}</h3><p>${esc(c.p)}</p><button class="btn" data-k="${c.k}"><i class="ico"></i>${esc(T[c.k].t)}</button></div></article>`).join('');

const now = new Date(), today = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map(n => String(n).padStart(2, '0')).join('-');
const next = UPCOMING.filter(g => g.date >= today).sort((a, b) => a.date < b.date ? -1 : 1)[0];
$('#upcoming').innerHTML = next ? `<strong>${new Date(next.date + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</strong><br>${esc(next.venue)}, ${esc(next.city)}`
  : 'None listed as of 28 December 2026. New dates land on <a href="https://www.instagram.com/seedhemaut/">their Instagram</a> first.';
$('#shows').innerHTML = SHOWS.map((s, i) => `<li class="${s.big ? 'big' : ''}" style="transition-delay:${i * 70}ms"><b>${esc(s.n)}</b><small><strong>${s.d}, ${esc(s.v)}</strong>${esc(s.t)}</small></li>`).join('');
$('#turf').innerHTML = CITIES.map(c => `<div class="city"><b>${c.c}</b><div class="crowd" role="img" aria-label="${c.n} shows">${'<span class="sm" data-sm></span>'.repeat(c.n)}</div><small>${esc(c.v)}</small></div>`).join('');
$('#stops').innerHTML = STOPS.map(s => `<span>${s[0]}</span>`).join('');
$('#collabList').innerHTML = COLLABS.map((c, i) => `<li style="transition-delay:${i * 45}ms"><button data-i="${i}">${esc(c.n)}</button></li>`).join('');
$('#featGrid').innerHTML = FEATURES.map((k, i) => `<button class="tile" data-k="${k}" style="transition-delay:${(i % 8 + (i >> 3)) * 40}ms"><span class="im">${img(k, '(max-aspect-ratio:1/1) 25vw, 12vw')}<i class="ico"></i></span><strong>${esc(T[k].t)}</strong><small>${esc(T[k].a)}, ${T[k].y}</small></button>`).join('');
$('#globeList').innerHTML = ORBIT.map(k => `<li><button data-k="${k}">Play ${esc(T[k].t)}</button></li>`).join('');
$$('[data-sm]').forEach(e => SM.mount(e, e.dataset.sm || 'before'));

/* ---------- collabs ---------- */
const showCollab = i => {
  const c = COLLABS[i], a = $('#collabArt'); a.srcset = [1200, 2000, 3000].map(n => `${art(c.k, n)} ${n}w`).join(','); a.sizes = '38vw'; a.src = art(c.k, 1200);
  a.alt = 'Cover art: ' + T[c.k].al; $('#collabNote').textContent = c.t; const p = $('#collabPlay'); p.dataset.k = c.k; p.lastElementChild.textContent = T[c.k].t; p.classList.toggle('playing', Music.playing && Music.key === c.k); a.classList.remove('swap'); void a.offsetWidth; a.classList.add('swap');
  $$('#collabList button').forEach((b, j) => b.classList.toggle('on', j == i));
};
showCollab(0);
$('#collabList').addEventListener('click', e => { const b = e.target.closest('button'); if (b) showCollab(b.dataset.i); });

/* ---------- player ---------- */
let follow = false; // once a record is playing from the history deck, the next year puts its own record on
document.addEventListener('click', e => {
  if (e.target.closest('[data-toggle]')) return Music.toggle();
  const b = e.target.closest('[data-k]'); if (!b) return;
  follow = !!b.closest('.chap'); b.dataset.k === Music.key && Music.playing ? Music.pause() : Music.play(b.dataset.k);
});
const chef = $('#chef'), card = $('#chefCard'), menuOpen = o => { card.classList.toggle('open', o); card.inert = !o; chef.setAttribute('aria-expanded', o); };
$('#chefList').innerHTML = MENU.map(k => `<li><button data-k="${k}"><strong>${esc(T[k].t)}</strong><small>${esc(T[k].a)}</small><i class="ico"></i></button></li>`).join('');
menuOpen(false); chef.onclick = () => menuOpen(!card.classList.contains('open'));
document.addEventListener('click', e => { if (!e.target.closest('#chef,#chefCard')) menuOpen(false); });
$('#mute').onclick = () => Music.mute();
// the video plays on the stage screen; Watch takes you to a spot in the crowd facing it
window.Stage = { hold: false, start() {}, stop() {} };
const setHold = h => { Stage.hold = h; $('#fly').textContent = h ? 'Back to orbit' : 'Watch from the crowd'; $('#globe').classList.toggle('held', h); };
Stage.setHold = setHold;
$('#fly').onclick = () => setHold(!Stage.hold);
$('#tvBtn').onclick = () => { setHold(true); goTo(stops.findIndex(s => s.sec.id === 'globe')); };
addEventListener('blur', () => setTimeout(() => { if (document.activeElement?.tagName === 'IFRAME') { document.activeElement.blur(); focus(); } }, 60)); // keep the page keys working after a click on the video
let shown = '';
Music.on(({ key, playing, mode, muted }) => {
  const t = T[key]; if (shown !== key) { shown = key; $('#pArt').src = art(key, 300); }
  $('#pTitle').textContent = t.t; $('#pArtist').textContent = t.a; $('#tv').hidden = mode !== 'yt'; $$('.wing').forEach(w => { w.hidden = !SQUARE.includes(key); if (!w.hidden) w.style.setProperty('--art', `url("${art(key, 1000)}")`); });
  const m = $('#mute'); m.classList.toggle('muted', muted); m.setAttribute('aria-pressed', muted); m.setAttribute('aria-label', muted ? 'Unmute' : 'Mute'); m.title = muted ? 'Unmute' : 'Mute';
  $('#toggle').setAttribute('aria-label', playing ? 'Pause music' : 'Play music'); $('#cue').classList.toggle('gone', playing);
  $$('[data-toggle]').forEach(b => b.classList.toggle('playing', playing)); $$('[data-k]').forEach(b => b.classList.toggle('playing', playing && b.dataset.k === key));
});

/* ---------- hero letters fit edge to edge ---------- */
const h1 = $('h1'), words = $$('.word'), letters = $$('h1 b'), tall = matchMedia('(max-aspect-ratio:1/1)');
function fit() {
  const w = h1.clientWidth, stacked = tall.matches; h1.style.fontSize = '100px';
  const ws = words.map(x => [...x.children].reduce((s, b) => s + b.getBoundingClientRect().width, 0));
  const m = document.createElement('canvas').getContext('2d'); m.font = '800 100px "Anek Devanagari"';
  const q = m.measureText('H'), base = (66 + q.fontBoundingBoxAscent - q.fontBoundingBoxDescent) / 200;
  letters.forEach(b => { b.style.transformOrigin = `50% ${base}em`; });
  h1.style.bottom = `calc(var(--bar) + ${base - .66}em + ${stacked ? 14 : 0}px)`;
  h1.style.fontSize = (stacked ? w / Math.max(...ws) : w / (ws[0] + ws[1] + 22)) * 100 + 'px';
}

/* ---------- history turntable ---------- */
const hist = $('#history'), chaps = $$('.chap'), N = CHAPTERS.length, STEP = 45, table = $('#table'), platter = $('#platter'), arm = $('#arm'), disc = $('#label'), sides = [$('#labelA'), $('#labelB')];
hist.insertAdjacentHTML('beforeend', '<i class="snap"></i>'.repeat(N));
function sizeHist() { // whole pixels only, so every page after this one still lands dead on
  const h = Math.floor(innerHeight / 4) * 4, s = Math.round(h * STEP / 400) * 4; // multiples of 4 stay whole at 125/150/175% screen scaling; the player bar absorbs the remainder
  root.style.setProperty('--ph', h + 'px'); root.style.setProperty('--slack', innerHeight - h + 'px'); hist.style.height = h + (N - 1) * s + 'px'; $$('.snap').forEach((e, i) => { e.style.top = i * s + 'px'; });
}
sizeHist();
platter.innerHTML = CHAPTERS.map((c, i) => `<b data-i="${i}" style="transform:rotate(${i * 40}deg) translateX(calc(.9*var(--R)))"><span>${c.y}</span></b>`).join('')
  + Array.from({ length: 72 }, (_, i) => i % 8 && i % 8 !== 1 && i % 8 !== 7 ? `<i style="transform:rotate(${i * 5}deg) translateX(calc(.9*var(--R)))"></i>` : '').join('');
disc.insertAdjacentHTML('beforeend', '<span class="sm" id="labelLogo" style="position:absolute;inset:18%;color:#120606"></span>'); SM.mount($('#labelLogo'), 'after');
let step = -1, side = 0, swapAt = 0, followT;
function setStep(i) {
  if (i === step) return; step = i; const c = CHAPTERS[i]; swapAt = performance.now() + 750;
  chaps.forEach((a, j) => { a.classList.toggle('on', j === i); a.inert = j !== i; });
  platter.style.transform = `rotate(${-i * 40}deg)`; $$('#platter b').forEach((b, j) => b.classList.toggle('on', j === i));
  disc.classList.toggle('logo', !!c.logo); $('#labelLogo').style.opacity = c.logo ? 1 : 0;
  if (!c.logo) { side ^= 1; sides[side].src = art(c.k, 1200); sides.forEach((s, j) => s.classList.toggle('on', j === side)); }
  clearTimeout(followT); if (follow && Music.playing) followT = setTimeout(() => { if (follow && step === i && Music.playing) Music.play(c.k); }, 900);
}
platter.addEventListener('click', e => { const b = e.target.closest('b'); if (b) goTo(stops.findIndex(s => s.hist === +b.dataset.i)); });

/* ---------- paging: one press, one swipe or one wheel notch moves exactly one page ---------- */
const pages = $$('.page:not(.deck)'), names = [];
const stops = [...$$('main>*')].flatMap(s => s === hist ? $$('.snap').map((el, i) => ({ el, sec: s, hist: i })) : [{ el: s, sec: s }]);
$$('main>*').forEach((s, i) => names.push([s.dataset.name, stops.findIndex(x => x.sec === s)]));
$('#dots').innerHTML = names.map(([n, i]) => `<a href="#" data-go="${i}" aria-label="${n}" title="${n}"></a>`).join('');
$('#menuList').innerHTML = names.map(([n, i]) => `<li><a href="#" data-go="${i}">${n}</a></li>`).join('');
const free = () => root.classList.contains('free'), topOf = s => Math.round(s.el.getBoundingClientRect().top + scrollY);
const nearest = () => stops.reduce((b, s, i) => { const d = Math.abs(topOf(s) - scrollY); return d < b[1] ? [i, d] : b; }, [0, 1e9])[0];
let cur = 0, target = -1, glide = 0;
const jump = y => scrollTo({ top: y, behavior: 'instant' });
function goTo(i, instant) { // a timed glide; snapping is paused while it runs so it can't tug against it
  i = Math.max(0, Math.min(stops.length - 1, i)); target = i; const id = ++glide, from = scrollY, to = topOf(stops[i]), far = Math.abs(to - from) > innerHeight * 1.6;
  root.style.scrollSnapType = 'none';
  const done = () => { jump(topOf(stops[i])); target = -1; root.style.scrollSnapType = ''; onScroll(); };
  if (instant || calm || far || to === from) return done();
  const slow = Math.min(from, to) < topOf(stops[1]) - 2, ms = slow ? 1900 : 700, ez = slow ? k => k < .5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2 : k => 1 - (1 - k) ** 4; // leaving or returning to the landing page takes its time
  const t0 = performance.now(), run = () => { if (id !== glide) return; const k = Math.min(1, (performance.now() - t0) / ms); if (k === 1) return done(); jump(from + (to - from) * ez(k)); requestAnimationFrame(run); };
  requestAnimationFrame(run);
}
addEventListener('touchstart', () => { if (target >= 0) { glide++; target = -1; root.style.scrollSnapType = ''; } }, { passive: true });
const move = d => goTo((target < 0 ? nearest() : target) + d);
addEventListener('keydown', e => {
  if (root.classList.contains('intro')) return;
  if (e.key === 'Escape' && card.classList.contains('open')) { menuOpen(false); return chef.focus({ preventScroll: true }); }
  if (e.key === 'Escape' && menu.classList.contains('open')) return closeMenu();
  if (e.ctrlKey || e.metaKey || e.altKey || free() || menu.classList.contains('open')) return;
  const onBtn = e.target.closest?.('button,a,input'), d = { PageDown: 1, PageUp: -1, ArrowDown: 1, ArrowUp: -1 }[e.key] || (e.key === ' ' && !onBtn ? (e.shiftKey ? -1 : 1) : 0);
  if (d) { e.preventDefault(); move(d); } else if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); goTo(e.key === 'Home' ? 0 : 99); }
});
let lock = 0, lastW = 0, lastD = 0;
addEventListener('wheel', e => { // trackpads keep coasting after a flick; only a fresh push counts
  if (root.classList.contains('intro')) return e.preventDefault(); if (e.target.closest?.('#chefCard')) return; if (free() || e.ctrlKey) return; e.preventDefault(); if (menu.classList.contains('open')) return;
  const t = performance.now(), d = Math.abs(e.deltaY), fresh = t - lastW > 140 || d > lastD * 1.6 + 8; lastW = t; lastD = d;
  if (target >= 0 || t < lock || !fresh || d < 4) return; lock = t + 620; move(Math.sign(e.deltaY));
}, { passive: false });
document.addEventListener('click', e => { const a = e.target.closest('[data-go]'); if (!a) return; e.preventDefault(); const inMenu = a.closest('#menu'); goTo(+a.dataset.go, inMenu); if (inMenu) closeMenu(); });

let shownStop = -1;
function onScroll() {
  cur = nearest(); if (cur === shownStop) return; shownStop = cur; const s = stops[cur];
  document.body.dataset.tone = s.sec.classList.contains('sun') ? 'light' : 'dark';
  $$('#dots a').forEach((a, i) => { const on = stops[names[i][1]].sec === s.sec; a.classList.toggle('on', on); on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); });
  if (s.hist != null) setStep(s.hist); else if (step < 0) setStep(0);
}
addEventListener('scroll', onScroll, { passive: true });
function layout() {
  root.classList.toggle('free', innerHeight < 520); sizeHist(); fit();
  if (!free()) goTo(cur, true); onScroll(); drawBase();
}
let rz; addEventListener('resize', () => { fit(); clearTimeout(rz); rz = setTimeout(layout, 120); });

/* pages announce themselves */
const enter = { cities: s => $$('#cities .sm').forEach((l, i) => { SM.set(l, 'before'); setTimeout(() => s.classList.contains('in') && SM.slash(l, 1.3), 350 + i * 75); }), world: () => { worldT = performance.now(); }, globe: () => Stage.start(), end: () => setTimeout(() => SM.slash($('#endLogo .sm')), 450) };
const io = new IntersectionObserver(es => es.forEach(e => { const s = e.target; if (e.intersectionRatio > .5) { if (!s.classList.contains('in')) { s.classList.add('in'); enter[s.id]?.(s); } } else if (!e.isIntersecting && s.classList.contains('in')) { s.classList.remove('in'); if (s.id === 'globe') { setHold(false); Stage.stop(); } } }), { threshold: [0, .51] });
pages.forEach(p => io.observe(p));
$('#endLogo').onclick = () => SM.slash($('#endLogo .sm'));

/* ---------- logo menu ---------- */
const menu = $('#menu'), mb = $('#menuBtn'), logo = $('#menuBtn .sm'), roller = Object.assign(document.createElement('i'), { id: 'roller' }); document.body.append(roller);
let rx = 0, ry = 0, rr = 0, busy = false;
function roll(a, ms = 420, from) { // the head becomes the menu's pointer and rolls to whatever you look at
  const r = a.getBoundingClientRect(), s = roller.offsetWidth, x = r.left, y = r.top + (r.height - s) / 2, o = from || { x: rx, y: ry, k: 1 }, d = Math.hypot(x - o.x, y - o.y); rr += Math.max(180, d / s * 60) * (y < o.y ? -1 : 1);
  roller.animate([{ transform: `translate(${o.x}px,${o.y}px) scale(${o.k}) rotate(${rr - 360}deg)` }, { transform: `translate(${x}px,${y}px) rotate(${rr}deg)` }], { duration: calm ? 1 : ms, easing: 'cubic-bezier(.3,.7,.2,1)', fill: 'forwards' }); rx = x; ry = y;
}
async function openMenu() {
  if (busy) return; busy = true; const b = mb.getBoundingClientRect();
  root.style.setProperty('--cx', b.left + b.width / 2 + 'px'); root.style.setProperty('--cy', b.top + b.height / 2 + 'px');
  mb.classList.add('big'); mb.setAttribute('aria-expanded', 'true'); mb.setAttribute('aria-label', 'Close menu');
  await new Promise(r => setTimeout(r, calm ? 0 : 200)); await SM.slash(logo); await new Promise(r => setTimeout(r, calm ? 0 : 130));
  menu.inert = false; menu.setAttribute('aria-hidden', 'false'); menu.classList.add('open');
  const links = $$('#menuList a'), here = links.find(a => stops[a.dataset.go].sec === stops[cur].sec) || links[0], h = logo.querySelector('.head').getBoundingClientRect();
  roller.style.opacity = 1; roll(here, 900, { x: h.left, y: h.top, k: h.width / roller.offsetWidth });
  links.forEach((a, i) => a.animate([{ opacity: 0, transform: 'translateX(80px)' }, { opacity: 1, transform: 'none' }], { duration: calm ? 1 : 600, delay: calm ? 0 : 160 + i * 45, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }));
  setTimeout(() => { mb.classList.remove('big'); here.focus({ preventScroll: true }); busy = false; }, calm ? 0 : 800);
}
function closeMenu() {
  if (busy) return; menu.classList.remove('open'); menu.inert = true; menu.setAttribute('aria-hidden', 'true'); mb.setAttribute('aria-expanded', 'false'); mb.setAttribute('aria-label', 'Open menu');
  roller.style.opacity = 0; mb.focus({ preventScroll: true }); SM.heal(logo);
}
mb.onclick = () => menu.classList.contains('open') ? closeMenu() : openMenu();
$('#menuList').addEventListener('pointerover', e => { const a = e.target.closest('a'); if (a && !busy) roll(a); });
$('#menuList').addEventListener('focusin', e => { if (!busy) roll(e.target); });

/* ---------- world map ---------- */
const map = $('#map'), mx = map.getContext('2d'), base = document.createElement('canvas'), bx = base.getContext('2d'), TOP = 74, BOT = -48, DEL = [28.6, 77.2];
let mask = null, worldT = 0, W = 0, H = 0, ox = 0, oy = 0, mw = 0, mh = 0, lastStop = -1, dpr = 1;
const P = (la, lo) => [ox + (lo + 180) / 360 * mw, oy + (TOP - la) / (TOP - BOT) * mh];
function drawBase() {
  W = map.clientWidth; H = map.clientHeight; if (!W) return; dpr = Math.min(3, devicePixelRatio || 1); const ratio = 360 / (TOP - BOT) / 1.2;
  mw = Math.min(W, H * ratio); mh = mw / ratio; ox = (W - mw) / 2; oy = (H - mh) / 2; if (mw < W && !tall.matches) ox = 0;
  map.width = base.width = W * dpr; map.height = base.height = H * dpr; bx.setTransform(dpr, 0, 0, dpr, 0, 0); if (!mask) return;
  const st = mw > 700 ? 1.8 : 2.8; bx.fillStyle = '#120606';
  for (let la = TOP; la > BOT; la -= st) for (let lo = -180; lo < 180; lo += st) if (mask[(Math.floor((lo + 180) * 2) + Math.floor((90 - la) * 2) * 720) * 4] < 110) { const [x, y] = P(la, lo); bx.beginPath(); bx.arc(x, y, mw / 360 * st * .34, 0, 7); bx.fill(); }
}
const im = new Image(); im.crossOrigin = 'anonymous'; im.onload = () => { const c = document.createElement('canvas'); c.width = 720; c.height = 360; const x = c.getContext('2d'); x.drawImage(im, 0, 0, 720, 360); mask = x.getImageData(0, 0, 720, 360).data; drawBase(); };
im.src = 'https://cdn.jsdelivr.net/npm/three-globe@2.45.7/example/img/earth-water.png';
const ease = k => k < .5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2;
function drawWorld(t) {
  mx.setTransform(1, 0, 0, 1, 0, 0); mx.clearRect(0, 0, map.width, map.height); mx.drawImage(base, 0, 0); mx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const s = calm ? 99 : (t - worldT) / 1000, big = mw > 700, [dx, dy] = P(...DEL), lead = .5, gap = .11, fly = 1, intro = lead + STOPS.length * gap + fly, HOLD = 1.7;
  const n = s > intro ? Math.floor((s - intro) / HOLD) % STOPS.length : -1, k = s > intro ? (s - intro) % HOLD / HOLD : 0;
  const curve = ([, la, lo]) => { const [x, y] = P(la, lo); return [x, y, (x + dx) / 2, Math.min(y, dy) - Math.abs(x - dx) * .2]; };
  const at = (c, u) => { const v = 1 - u; return [v * v * dx + 2 * v * u * c[2] + u * u * c[0], v * v * dy + 2 * v * u * c[3] + u * u * c[1]]; };
  const trace = (c, u) => { mx.beginPath(); mx.moveTo(dx, dy); for (let i = 1; i <= 40; i++) mx.lineTo(...at(c, u * i / 40)); mx.stroke(); };
  const head = (x, y, r, a) => { mx.fillStyle = '#c4161c'; mx.beginPath(); mx.arc(x, y, r + 2.5, 0, 7); mx.fill(); mx.save(); mx.translate(x, y); mx.rotate(a); mx.fillStyle = '#120606'; mx.beginPath(); mx.arc(0, 0, r, 0, 7); mx.fill(); mx.fillStyle = '#fff4e6'; mx.fillRect(r * .1, -r * .35, r * .6, r * .26); mx.restore(); };
  mx.lineCap = 'round';
  STOPS.forEach((st, i) => {
    const u = Math.min(1, Math.max(0, (s - lead - i * gap) / fly)); if (!u) return; const c = curve(st), e = ease(u);
    mx.strokeStyle = '#c4161c'; mx.globalAlpha = n < 0 || n === i ? 1 : .45; mx.lineWidth = big ? 2 : 1.2; trace(c, e); mx.globalAlpha = 1;
    if (u < 1) head(...at(c, e), big ? 6 : 4, e * 14);
    else { const pop = Math.min(1, (s - lead - i * gap - fly) / .3); mx.fillStyle = '#c4161c'; mx.beginPath(); mx.arc(c[0], c[1], (big ? 5 : 3) * (1 + Math.sin(pop * Math.PI) * 1.2), 0, 7); mx.fill(); }
  });
  const tag = (txt, x, y, bg, a = 1) => { mx.globalAlpha = a; mx.font = `800 ${big ? 24 : 16}px "Anek Devanagari",sans-serif`; mx.textBaseline = 'middle'; const w = mx.measureText(txt).width + (big ? 24 : 16), h = big ? 36 : 26; x = Math.max(2, Math.min(W - w - 2, x - w / 2)); y -= h + (big ? 16 : 10); if (y < 2) y += h * 2 + 20; mx.fillStyle = bg; mx.beginPath(); mx.roundRect(x, y, w, h, h / 2); mx.fill(); mx.fillStyle = '#fff4e6'; mx.fillText(txt, x + (big ? 12 : 8), y + h / 2 + 2); mx.globalAlpha = 1; };
  const pulse = calm ? .5 : s % 1.6 / 1.6; mx.strokeStyle = '#c4161c'; mx.lineWidth = 2; mx.globalAlpha = 1 - pulse; mx.beginPath(); mx.arc(dx, dy, 8 + pulse * (big ? 30 : 16), 0, 7); mx.stroke(); mx.globalAlpha = 1;
  mx.fillStyle = '#c4161c'; mx.beginPath(); mx.arc(dx, dy, big ? 9 : 5, 0, 7); mx.fill();
  if (n < 0) tag('Delhi', dx, dy, '#120606', Math.min(1, s / .4));
  else { const c = curve(STOPS[n]), e = ease(Math.min(1, k / .45)); mx.strokeStyle = '#120606'; mx.lineWidth = big ? 4 : 2.5; trace(c, e); head(...at(c, e), big ? 9 : 6, e * 16); if (k > .4) tag(STOPS[n][0], c[0], c[1], '#120606', Math.min(1, (k - .4) / .08)); }
  if (n !== lastStop) { lastStop = n; $$('#stops span').forEach((x, i) => x.classList.toggle('on', i === n)); }
  const d = $('[data-count="23"]'); d.textContent = Math.round(23 * Math.min(1, Math.max(0, (s - .2) / 1.4)));
}

/* ---------- every frame ---------- */
const wave = $('#pWave'), wx = wave.getContext('2d'), mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`, sec = id => $('#' + id).classList.contains('in');
let spin = 0, spinV = 0, last = 0, armWas = '';
function frame(t) {
  requestAnimationFrame(frame); const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; const L = Music.levels, on = Music.playing, pos = Music.now(), len = Music.dur();
  if (sec('top') && !calm) letters.forEach((b, i) => { b.style.transform = `scaleY(${(1 + L[i * 2 + 1] * (tall.matches ? .1 : .55)).toFixed(3)})`; });
  $('#pBar').style.transform = `scaleX(${len ? pos / len : 0})`; const tm = len ? `${mmss(pos)} / ${mmss(len)}` : ''; if ($('#pTime').textContent !== tm) $('#pTime').textContent = tm;
  if (stops[cur].hist != null) {
    const mine = on && Music.key === CHAPTERS[step].k, down = mine && t > swapAt; spinV += ((on ? 30 : 0) - spinV) * .04; spin = (spin + spinV * dt) % 360; if (!calm) disc.style.transform = `rotate(${spin}deg)`;
    const a = down ? 2 + 13 * (len ? pos / len : 0) : -37, v = a.toFixed(1) + 'deg'; if (v !== armWas) { armWas = v; arm.style.setProperty('--arm', v); }
  }
  if (sec('world')) drawWorld(t);
  const w = wave.clientWidth, h = wave.clientHeight; if (!w) return;
  if (wave.width !== w * 2) { wave.width = w * 2; wave.height = h * 2; }
  wx.clearRect(0, 0, w * 2, h * 2); wx.fillStyle = '#c4161c'; const n = Math.floor(w / 7);
  for (let i = 0; i < n; i++) { const v = L[Math.floor(Math.abs(i / n - .5) * 2 * 30)], bh = Math.max(6, v * h * 1.7); wx.beginPath(); wx.roundRect(i * 14, h - bh / 2, 6, bh, 3); wx.fill(); }
}
history.scrollRestoration = 'manual'; layout(); document.fonts.ready.then(layout); fontsReady.then(layout); requestAnimationFrame(frame);
}
