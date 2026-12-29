// The way in: welcome, a black screen, then the opening passage of Luka Chippi, used as a clip of its own.
// Every picture is worked out from the song's exact position on every frame, so nothing can drift off the beat or be skipped.
{
const $ = s => document.querySelector(s), box = $('#intro'), root = document.documentElement, still = matchMedia('(prefers-reduced-motion:reduce)').matches;
// Seconds of Luka Chippi. The four spoken words, then the drum hits, all measured from the recording.
const FROM = 1.9, WORDS = [2.74, 2.97, 3.05, 3.5], KNOCK = 3.93, LETTERS = [5.11, 5.5, 6.29, 7.07], CLEAR = 7.95, STAND = 8.25, HOP = 8.64, SLASH = 9.43, LAND = 12.56, SHADES = 12.98, SWELL = 13.34, DROP = 13.74;
const rest = [...document.body.children].filter(e => e !== box && !/SCRIPT|STYLE|LINK/.test(e.tagName)); rest.forEach(e => { e.inert = true; });

const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), seg = (s, a, b) => cl((s - a) / (b - a)), mix = (a, b, k) => a + (b - a) * k, smooth = k => k * k * (3 - 2 * k);
const out = k => 1 - (1 - k) ** 3, back = k => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2; // back: lands with a small overshoot
const ring = (s, t, f = 5, d = 9) => s < t ? 0 : Math.exp(-(s - t) * d) * Math.sin((s - t) * f * 6.283); // a struck thing settling

/* ---------- the words, then the four letters ---------- */
const words = [...document.querySelectorAll('.say b')], cols = [...document.querySelectorAll('.tbsm4 b')], glyphs = cols.map(c => c.firstElementChild);
const put = (e, on, t) => { e.style.visibility = on ? 'visible' : 'hidden'; if (on) e.style.transform = t; };
function type(s) {
  // Seedhe means straight: it arrives crooked and snaps level on the boom. Maut means death: it drops in and knocks the rest over.
  words.forEach((e, i) => {
    const k = seg(s, WORDS[i], WORDS[i] + .11), g = Math.max(0, s - KNOCK - (i === 3 ? .62 : i * .05)), fall = g * g * 260, on = s >= WORDS[i] && s < LETTERS[0] && fall < 260;
    const say = [`scale(${mix(1.5, 1, out(k))})`, `translateX(${mix(-60, 0, out(k))}%)`, `rotate(${mix(-16, 0, back(seg(s, 3.12, 3.24)))}deg)`, `translateY(${mix(-150, 0, k * k)}%)`][i];
    put(e, on, `translate(${g * [-14, 20, -26, 0][i]}vw,${fall - (g ? Math.sin(cl(g * 6, 0, 3.14)) * 3 : 0)}vh) rotate(${g * [-70, 95, 60, -40][i]}deg) ${say}`);
  });
  cols.forEach((e, i) => {
    const t = LETTERS[i], up = i % 2 ? 1 : -1, k = out(seg(s, t - .09, t)), go = smooth(seg(s, CLEAR, STAND)); // the panel is home exactly on the hit
    put(e, s > t - .09 && s < STAND, `translateY(${mix(up * 101, 0, k) - up * 101 * go}%)`);
    const hit = ring(s, t, 3.4, 7), nod = LETTERS.reduce((a, h) => a + (h > t ? ring(s, h, 3.4, 9) : 0), 0) + ring(s, 7.85, 3.4, 9);
    glyphs[i].style.transform = `translateY(${-nod * 5}%) scale(${1 + hit * .2 + nod * .05},${1 - hit * .26 - nod * .07})`;
  });
}

/* ---------- the logo as a solid thing, so a camera can fly round it ---------- */
let set = null;
const NECKP = [111.9, 121], TOP = 73.4, BX = 256; // heights are measured up from the floor
lib.three().then(T => {
  const V = T.Vector3, cv = document.createElement('canvas'); $('#introScene').append(cv);
  const r = new T.WebGLRenderer({ canvas: cv, antialias: true }); r.setPixelRatio(Math.min(1.5, devicePixelRatio || 1)); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.setClearColor(0); r.debug.checkShaderErrors = false;
  const sc = new T.Scene(), cam = new T.PerspectiveCamera(35, 1, 5, 2600), add = (o, p = sc) => (p.add(o), o);
  const mat = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: .55, ...o }), cream = mat(0xfff4e6), red = mat(0xd8141c, { emissive: 0x7a0509 }), dark = mat(0x0c0808, { roughness: .16, metalness: .5 });
  const mesh = (g, m, p) => { const o = new T.Mesh(g, m); o.castShadow = o.receiveShadow = true; return add(o, p); };
  // logo outline -> thick cut-out. Pivots are given in logo coordinates.
  const cut = (d, m, [px, py], deep, p) => {
    const e = document.createElementNS('http://www.w3.org/2000/svg', 'path'); e.setAttribute('d', d); const L = e.getTotalLength(), n = Math.min(1000, L / .55 | 0), pts = [];
    for (let i = 0; i < n; i++) { const q = e.getPointAtLength(L * i / n); pts.push(new T.Vector2(q.x - px, py - q.y)); }
    const g = new T.ExtrudeGeometry(new T.Shape(pts), { depth: deep, bevelSize: .9, bevelThickness: 1.6, bevelOffset: -.9, bevelSegments: 3 }); g.translate(0, 0, -deep / 2); return mesh(g, m, p);
  };
  const FL = 155.8, grp = (x, y, p) => { const g = add(new T.Group(), p); g.position.set(x, y, 0); return g; };
  const att = grp(40, 0), vic = grp(125, 0); cut(SM.body, cream, [40, FL], 15, att); cut(SM.victim, cream, [125, FL], 15, vic);
  const skull = mesh(new T.SphereGeometry(16.6, 48, 32), cream, att); skull.position.set(4.2, FL - 27.3, 0);
  const sword = grp(40, FL - 52, att); cut(SM.sword, mat(0xffffff, { metalness: .55, roughness: .22 }), [80, 52], 2.6, sword); const hilt = mesh(new T.CapsuleGeometry(1.7, 12.6, 4, 12), cream, sword); hilt.position.set(-14.7, 7.9, 0); hilt.rotation.z = -.63;
  const head = grp(...NECKP), ball = mesh(new T.SphereGeometry(16.6, 48, 32), cream, head); ball.scale.y = .96;
  // the shades have their own fall: they come off with the swing and catch up with the head on the button
  const shades = grp(...NECKP); { const L = new T.Shape(); L.moveTo(-6.6, 4); L.lineTo(6.6, 4); L.quadraticCurveTo(6.8, -4.4, 0, -4.6); L.quadraticCurveTo(-6.4, -4.4, -6.6, 4); const g = new T.ExtrudeGeometry(L, { depth: 1.8, bevelSize: .5, bevelThickness: .5, bevelSegments: 2 });
    for (const x of [-7.4, 7.4]) { const o = mesh(g, dark, shades); o.position.set(x, 1, 14.6); o.rotation.y = x * .03; const arm = mesh(new T.BoxGeometry(1.2, 1.8, 17), dark, shades); arm.position.set(Math.sign(x) * 15.4, 4.2, 7); } mesh(new T.BoxGeometry(5, 1.8, 2), dark, shades).position.set(0, 4.2, 16); }
  const splash = grp(122, FL - 54); cut(SM.splash, red, [122, 54], 5, splash);
  const drops = Array.from({ length: 34 }, (_, i) => { const o = mesh(new T.SphereGeometry(1, 16, 12), red), a = i * 2.4, up = 26 + (i * 37 % 50); o.scale.setScalar(.8 + (i * 7 % 10) * .2); o.userData.v = new V(Math.cos(a) * (18 + i * 13 % 46) + 22, up, Math.sin(a) * (18 + i * 17 % 50)); return o; });
  // the button: not there at all until the head finds it
  const key = grp(BX, 0), lit = new T.MeshBasicMaterial({ color: 0xf6c21c }), disc = mesh(new T.CylinderGeometry(28, 28, 13, 72), lit, key); disc.rotation.x = Math.PI / 2; disc.position.y = 28;
  const tri = new T.Shape(); tri.moveTo(-8.5, 14.5); tri.lineTo(15.5, 0); tri.lineTo(-8.5, -14.5); for (const z of [6.7, -7.7]) { const o = add(new T.Mesh(new T.ExtrudeGeometry(tri, { depth: 1, bevelEnabled: false }), new T.MeshBasicMaterial({ color: 0x120606 })), key); o.position.set(0, 28, z); }
  const halo = add(new T.Mesh(new T.RingGeometry(.94, 1, 96), new T.MeshBasicMaterial({ color: 0xf6c21c, transparent: true, side: T.DoubleSide, depthWrite: false }))); halo.rotation.x = -Math.PI / 2; halo.position.set(BX, .6, 0);
  const floor = new T.Mesh(new T.CircleGeometry(900, 80), mat(0x6e0a10, { roughness: .8 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; sc.add(floor);
  // a wall of words all the way round, which is what makes the full circle readable
  const wc = document.createElement('canvas'); wc.width = 4096; wc.height = 512; const wt = new T.CanvasTexture(wc); wt.colorSpace = T.SRGBColorSpace; wt.anisotropy = 8; wt.wrapS = T.RepeatWrapping; wt.repeat.x = -2;
  const paint = () => { const c = wc.getContext('2d'); c.fillStyle = '#080202'; c.fillRect(0, 0, 4096, 512); c.fillStyle = '#a80f17'; c.textBaseline = 'alphabetic'; c.font = '800 440px "Anek Devanagari"'; const t = 'TERA BHAI SEEDHE MAUT', w = c.measureText(t).width; c.save(); c.scale(3960 / w, 1); c.fillText(t, 0, 400); c.restore(); wt.needsUpdate = true; }; paint();
  const wall = add(new T.Mesh(new T.CylinderGeometry(860, 860, 430, 96, 1, true), new T.MeshBasicMaterial({ map: wt, side: T.BackSide }))); wall.position.set(130, 200, 0);
  add(new T.HemisphereLight(0xfff0e0, 0x5a0a10, 1.1)); const lamp = add(new T.SpotLight(0xffffff, 3.6, 0, .62, .75, 0)); lamp.position.set(230, 520, 330); lamp.target.position.set(130, 30, 0); add(lamp.target); lamp.castShadow = true; lamp.shadow.mapSize.set(1024, 1024); lamp.shadow.camera.near = 150; lamp.shadow.camera.far = 1200; lamp.shadow.bias = -.0006; lamp.shadow.normalBias = 1;
  const rim = add(new T.DirectionalLight(0xff5a4a, 1.6)); rim.position.set(-300, 200, -400); const glow = add(new T.PointLight(0xf6c21c, 0, 0, 0)); glow.position.set(BX, 60, 60);

  const look = new V(), HEAD = (u, o) => { const a = 178, x = mix(NECKP[0], BX, u); return o.set(x, mix(NECKP[1], TOP, u) + a * u * (1 - u) * .62, Math.sin(u * Math.PI) * 26); };
  const pose = s => {
    const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; if (cv.width !== Math.floor(w * r.getPixelRatio()) || cv.height !== Math.floor(h * r.getPixelRatio())) { r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
    const k = seg(s, SLASH, LAND), burst = 1 - Math.exp(-k * 26), slow = k ** 1.35, u = k >= 1 ? 1 : cl(.17 * burst + .83 * slow); // a snap off the blade, then almost frozen
    /* arrival: both stamp down on the boom, the victim jumps on the clap */
    const drop = k0 => (1 - out(k0)) * 190, a0 = seg(s, STAND - .2, STAND), stamp = ring(s, STAND, 3, 9), hop = Math.sin(seg(s, HOP - .02, HOP + .26) * Math.PI) * 13;
    att.position.y = drop(a0); vic.position.y = drop(a0) + hop; att.scale.set(1 + stamp * .07, 1 - stamp * .1, 1); vic.scale.set(1 + stamp * .07, 1 - stamp * .1, 1);
    /* the swing meets the neck exactly at SLASH */
    const wind = smooth(seg(s, HOP + .05, SLASH - .2)), cutK = seg(s, SLASH - .2, SLASH) ** 2.4, after = out(seg(s, SLASH, SLASH + 1.6)), deg = -20 * wind + 146 * cutK + 40 * after;
    sword.rotation.z = -deg * Math.PI / 180; att.rotation.z = (4 * wind - 11 * cutK + 3 * after) * Math.PI / 180; att.position.x = 40 - 4 * wind + 14 * cutK - 3 * after; vic.rotation.z = -ring(s, SLASH, .55, 1.6) * .13;
    /* the head: a slow tumble that comes out upright on top of the button */
    if (s < SLASH) { head.position.set(NECKP[0], NECKP[1] + vic.position.y, 0); head.rotation.set(0, 0, 0); }
    else if (s < LAND) { HEAD(u, head.position); head.rotation.set(Math.sin(u * Math.PI) * .9, 0, -u * Math.PI * 4); }
    else { const b = seg(s, LAND, SHADES); head.position.set(BX, TOP - 4 * ring(s, LAND, 2, 14) + Math.sin(b * Math.PI) * 11 - Math.abs(ring(s, SHADES, 4, 10)) * 3, 0); head.rotation.set(0, 0, Math.sin(b * Math.PI) * .12); }
    const sq = ring(s, LAND, 4, 10) * .22 + ring(s, SHADES, 4, 12) * .1; head.scale.set(1 + sq, 1 - sq, 1 + sq);
    if (s < SLASH) { shades.position.copy(head.position); shades.rotation.set(0, 0, 0); }
    else { const z = seg(s, SLASH, SHADES), q = .1 * (1 - Math.exp(-z * 22)) + .9 * z ** 1.5; if (z < 1) { shades.position.set(mix(NECKP[0], BX, q), mix(NECKP[1], TOP, q) + 205 * q * (1 - q), 34 * Math.sin(q * Math.PI)); shades.rotation.set(Math.sin(q * 3.14) * 1.1, q * Math.PI * 2, Math.sin(q * Math.PI * 2) * .7); } else { shades.position.copy(head.position); shades.rotation.set(0, 0, head.rotation.z); } }
    /* blood hangs in the air */
    const bl = s < SLASH ? 0 : .3 * (1 - Math.exp(-k * 20)) + .75 * k; splash.visible = s >= SLASH; splash.scale.setScalar(Math.max(.01, back(seg(s, SLASH, SLASH + .16)))); drops.forEach(o => { const v = o.userData.v, y = 104 + v.y * bl * 1.5 - 118 * bl * bl; o.visible = s >= SLASH && y > .8; o.position.set(116 + v.x * bl * 1.25, y, v.z * bl * 1.25); });
    /* the button appears under the head at the moment of contact */
    const hit = s >= LAND, pop = ring(s, LAND, 4, 9); key.visible = halo.visible = hit; if (hit) { const g = back(seg(s, LAND - .03, LAND + .1)); key.scale.set(g * (1 + pop * .16), g * (1 - pop * .24), g); const rr = seg(s, LAND, LAND + .9); halo.scale.setScalar(26 + out(rr) * 210); halo.material.opacity = (1 - rr) * .9; } glow.intensity = hit ? 1.5 + 2 * Math.exp(-(s - LAND) * 5) : 0;
    /* the drone: one full turn while the head is in the air, up and over the back, down in front of the button */
    const t = seg(s, SLASH + .05, LAND - .04), turn = smooth(t), ang = -turn * Math.PI * 2, el = (5 + 15 * Math.sin(Math.min(1, t * 1.05) * Math.PI) + 3 * t) * Math.PI / 180, near = smooth(seg(s, 11.5, LAND)), push = smooth(seg(s, STAND, SLASH)) * .1 + seg(s, LAND, DROP) * .08;
    const W = mix(mix(150, 118, smooth(seg(t, .02, .3))), 82, near) * (1 - push), H = mix(mix(98, 118, smooth(seg(t, 0, .22))), 66, near) * (1 - push), tan = Math.tan(17.5 * Math.PI / 180), d = Math.max(H / tan, W / (tan * cam.aspect)), f = smooth(seg(t, 0, .25));
    look.set(mix(mix(112, mix(130, head.position.x, .6), f), BX, near), mix(mix(80, mix(48, head.position.y, .34), f), 50, near), head.position.z * f * .5);
    const jolt = (ring(s, STAND, 9, 11) * 3 + ring(s, SLASH, 11, 12) * 4 + ring(s, LAND, 9, 10) * 2.4) * d / 320;
    cam.position.set(look.x + Math.sin(ang) * Math.cos(el) * d, look.y + Math.sin(el) * d + jolt, look.z + Math.cos(ang) * Math.cos(el) * d); cam.lookAt(look.x, look.y + jolt, look.z); r.render(sc, cam);
  };
  // where the button is on screen, for the swell
  const spot = () => { const c = new V(BX, 28, 6.5).project(cam), e = new V(BX, 56, 6.5).project(cam), w = cv.clientWidth, h = cv.clientHeight, y = (.5 - c.y / 2) * h; return [(c.x / 2 + .5) * w, y, Math.abs(y - (.5 - e.y / 2) * h)]; };
  set = { pose, spot, ease() { if (r.getPixelRatio() > .8) r.setPixelRatio(r.getPixelRatio() * .8); }, // slow graphics: trade sharpness for smoothness
     end() { r.dispose(); r.forceContextLoss(); sc.traverse(o => o.geometry?.dispose()); } }; if (state === 'done') set.end(); else { const warm = () => { if (state === 'welcome') [8.5, 9.6, 11, LAND + .1].forEach(pose); }; warm(); fontsReady.then(() => { paint(); warm(); }); } // draw it all once behind the welcome, so nothing loads mid-show
}).catch(() => { $('#introScene').classList.add('sm'); SM.mount($('#introScene')); }); // no 3D here: the drawn logo does the swing instead

/* ---------- everything, for a given moment of the song ---------- */
let swung = false; const wipe = $('#introWipe');
function draw(s) {
  type(s); $('#introScene').style.opacity = s >= CLEAR - .05 ? 1 : 0;
  if (set) { if (s >= CLEAR - .05) set.pose(s); } else if (s >= SLASH - .35 && !swung && $('#introScene svg')) { swung = true; SM.slash($('#introScene')); }
  const k = seg(s, SWELL, DROP), [x, y, R] = set && s >= SWELL ? set.spot() : [innerWidth / 2, innerHeight / 2, 40]; wipe.style.opacity = k > 0 ? 1 : 0;
  if (k > 0) { const big = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 4; box.classList.add('press'); wipe.style.transform = `translate(${x}px,${y}px) scale(${mix(R, big, k ** 2.2) / 50})`; }
}

if (Music.mode === 'yt') Music.ready.then(() => Music.park('luka', FROM)).catch(() => {}); // the passage is loaded and waiting on its first frame before you press Enter

/* ---------- running order ---------- */
let state = 'welcome';
async function begin() {
  if (state !== 'welcome') return; if (still) return leave();
  state = 'show'; box.classList.add('dark'); $('#introSkip').focus({ preventScroll: true });
  await new Promise(r => setTimeout(r, 450)); // let the screen go black first
  if (state !== 'show') return;
  Music.play('luka', FROM); const t0 = performance.now(); let free = null, s = 0;
  const step = () => {
    if (state !== 'show') return; const c = Music.clock(), wall = (performance.now() - t0) / 1000;
    if (c !== null && c > FROM - .3 && c < DROP + 3) { free = null; s = c; }
    else if (free === null && (s || wall > 4)) free = wall - (s || FROM); // no song (an ad, or no connection): the pictures carry on from where they are
    if (free !== null) s = wall - free;
    draw(s); if (s >= DROP) leave();
  };
  let lastT = 0, slowF = 0; const paint = ts => { if (lastT && ts - lastT > 42 && ts - lastT < 400) { if (++slowF % 8 === 0) set?.ease(); } lastT = ts; step(); if (state === 'show') requestAnimationFrame(paint); }; requestAnimationFrame(paint);
  const guard = setInterval(() => { if (state !== 'show') return clearInterval(guard); if (performance.now() - lastT > 150) step(); }, 60); // hidden tabs stop painting, but the song goes on
}
function leave(skip) {
  if (state === 'done') return; const early = state !== 'show' || skip; state = 'done';
  if (early && !(Music.key === 'luka' && Music.playing && Music.now() > DROP)) Music.play('luka', DROP - .08);
  rest.forEach(e => { e.inert = e.id === 'menu' || e.id === 'chefCard'; }); root.classList.remove('intro'); root.classList.add('arrive'); box.classList.add('gone'); $('#menuBtn').focus({ preventScroll: true }); $('#menuBtn').blur();
  setTimeout(() => { box.remove(); set?.end(); }, 1500); setTimeout(() => root.classList.remove('arrive'), 2600);
}
$('#enter').onclick = begin; $('#introSkip').onclick = () => leave(true);
addEventListener('keydown', e => { if (state === 'done') return; if (e.key === 'Escape') { e.stopImmediatePropagation(); leave(true); } }, true);
$('#enter').focus({ preventScroll: true });
}
