// The finale: Earth with a concert standing on Delhi, and the big tracks orbiting it.
{
const canvas = document.querySelector('#space'), hint = document.querySelector('#globeHint');
const CDN = 'https://cdn.jsdelivr.net/npm/', still = matchMedia('(prefers-reduced-motion:reduce)').matches;
let booted = false;
new IntersectionObserver((es, o) => { if (es[0].isIntersecting && !booted) { booted = true; o.disconnect(); build().catch(e => { console.error(e); hint.textContent = 'The 3D globe needs WebGL and an internet connection. The tracks still play from the sections above.'; }); } }, { rootMargin: '250% 0px' }).observe(canvas);

async function build() {
  const T3 = await import(CDN + 'three@0.170.0/build/three.module.min.js');
  const { Vector3: V, Matrix4, Color } = T3;
  const R = 3, renderer = new T3.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(1.75, devicePixelRatio || 1));
  const scene = new T3.Scene(), cam = new T3.PerspectiveCamera(34, 1, .1, 200);
  const loader = new T3.TextureLoader(); loader.crossOrigin = 'anonymous';
  const tex = u => { const t = loader.load(CDN + u); t.colorSpace = T3.SRGBColorSpace; t.anisotropy = 8; return t; };
  const add = { transparent: true, depthWrite: false, blending: T3.CustomBlending, blendSrc: T3.SrcAlphaFactor, blendDst: T3.OneFactor, blendSrcAlpha: T3.ZeroFactor, blendDstAlpha: T3.OneFactor };
  const dc = document.createElement('canvas'); dc.width = dc.height = 32; { const q = dc.getContext('2d'), gr = q.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, '#fff'); gr.addColorStop(.35, '#fffc'); gr.addColorStop(1, '#fff0'); q.fillStyle = gr; q.fillRect(0, 0, 32, 32); }
  const dot = new T3.CanvasTexture(dc);

  /* stars */
  const sp = []; for (let i = 0; i < 1100; i++) { const v = new V().randomDirection().multiplyScalar(60 + Math.random() * 30); sp.push(v.x, v.y, v.z); }
  const sg = new T3.BufferGeometry(); sg.setAttribute('position', new T3.Float32BufferAttribute(sp, 3));
  const stars = new T3.Points(sg, new T3.PointsMaterial({ map: dot, color: 0xcfdcff, size: 3.4, sizeAttenuation: false, transparent: true, opacity: .8 })); scene.add(stars);

  /* earth, turned so Delhi sits on the crown facing us with north pointing away */
  const basis = (n, north) => { const e = new V().crossVectors(north, n).normalize(); return new Matrix4().makeBasis(e, north, n); };
  const ll = (la, lo) => { const p = (90 - la) * Math.PI / 180, t = (lo + 180) * Math.PI / 180; return new V(-Math.sin(p) * Math.cos(t), Math.cos(p), Math.sin(p) * Math.sin(t)); };
  const d = ll(28.6, 77.2), dN = new V(0, 1, 0).addScaledVector(d, -d.y).normalize();
  const tilt = .42, n = new V(0, Math.cos(tilt), Math.sin(tilt)), nN = new V(0, Math.sin(tilt), -Math.cos(tilt));
  const rot = basis(n, nN).multiply(basis(d, dN).transpose());
  const sun = new V(-.86, .22, -.3).normalize();
  const uni = { day: { value: tex('three-globe@2.45.7/example/img/earth-blue-marble.jpg') }, night: { value: tex('three-globe@2.45.7/example/img/earth-night.jpg') }, sun: { value: sun }, stage: { value: n }, beat: { value: 0 } };
  const vs = 'varying vec2 u;varying vec3 w;varying vec3 e;void main(){u=uv;w=normalize(mat3(modelMatrix)*normal);vec4 p=modelMatrix*vec4(position,1.);e=normalize(cameraPosition-p.xyz);gl_Position=projectionMatrix*viewMatrix*p;}';
  // start with the 4K map, then swap in the 8K one where the screen and graphics card can use it
  if (innerWidth >= 900 && renderer.capabilities.maxTextureSize >= 8192) for (const [k, f] of [['day', '0/04/Solarsystemscope_texture_8k_earth_daymap.jpg'], ['night', 'b/b3/Solarsystemscope_texture_8k_earth_nightmap.jpg']])
    loader.load('https://upload.wikimedia.org/wikipedia/commons/' + f, t => { t.colorSpace = T3.SRGBColorSpace; t.anisotropy = 16; const old = uni[k].value; uni[k].value = t; old.dispose(); });
  const earth = new T3.Mesh(new T3.SphereGeometry(R, 96, 64), new T3.ShaderMaterial({ uniforms: uni, vertexShader: vs, fragmentShader: `
    uniform sampler2D day,night;uniform vec3 sun,stage;uniform float beat;varying vec2 u;varying vec3 w,e;
    void main(){vec3 N=normalize(w);float l=smoothstep(-.35,.85,dot(N,sun));vec3 D=texture2D(day,u).rgb,K=texture2D(night,u).rgb;
    vec3 c=D*(l*1.9+.13)*vec3(.9,1.,1.15)+K*vec3(1.5,1.15,.75)*(1.-l)*1.3;
    float f=pow(1.-max(dot(N,e),0.),3.);c+=vec3(.12,.38,1.)*f*(.45+l*1.3);
    float g=max(dot(N,stage),0.);c+=vec3(1.,.13,.1)*pow(g,46.)*(.3+beat*.7);
    gl_FragColor=vec4(c,1.);#include <colorspace_fragment>
    }`.replace('#include', '\n#include') }));
  earth.quaternion.setFromRotationMatrix(rot); scene.add(earth);
  const clouds = new T3.Mesh(new T3.SphereGeometry(R * 1.012, 64, 48), new T3.MeshBasicMaterial({ map: loader.load('https://cdn.jsdelivr.net/gh/mrdoob/three.js@r170/examples/textures/planets/earth_clouds_1024.png'), transparent: true, opacity: .3, depthWrite: false, color: 0xbcd2ff }));
  clouds.quaternion.copy(earth.quaternion); scene.add(clouds);
  scene.add(new T3.Mesh(new T3.SphereGeometry(R * 1.13, 64, 48), new T3.ShaderMaterial({ ...add, side: T3.BackSide, uniforms: uni, vertexShader: vs, fragmentShader: `uniform vec3 sun;varying vec3 w,e;varying vec2 u;void main(){float f=pow(max(dot(normalize(w),-e),0.),3.2)*7.;float l=.35+.9*smoothstep(-.6,.9,dot(normalize(w),sun));gl_FragColor=vec4(vec3(.1,.34,1.)*f*l,1.);}` })));

  /* ---------- the concert ---------- */
  const gig = new T3.Group(); gig.position.copy(n).multiplyScalar(R - .015);
  gig.quaternion.setFromRotationMatrix(new Matrix4().makeBasis(new V(1, 0, 0), n, nN.clone().negate())); scene.add(gig);
  const drop = (x, z) => Math.sqrt(R * R - x * x - z * z) - R;
  scene.add(new T3.AmbientLight(0x8090ff, .5));
  const key = new T3.DirectionalLight(0xbfd0ff, 1.3); key.position.set(-4, 7, 5); scene.add(key);
  const wash = new T3.PointLight(0xff2a1a, 3, 3, 1.4); wash.position.set(0, .7, .35); gig.add(wash);
  const metal = new T3.MeshStandardMaterial({ color: 0x23232c, roughness: .55, metalness: .5 }), black = new T3.MeshStandardMaterial({ color: 0x0c0c10, roughness: .8 });
  const box = (w, h, dp, x, y, z, m = metal, ry = 0) => { const o = new T3.Mesh(new T3.BoxGeometry(w, h, dp), m); o.position.set(x, y, z); o.rotation.y = ry; gig.add(o); return o; };
  const Z = -.45;
  box(2, .2, .66, 0, .02, Z, black); box(2.02, .025, .68, 0, .125, Z); box(.32, .19, .55, 0, .02, Z + .55, black); box(.33, .025, .56, 0, .118, Z + .55);
  const edge = new T3.MeshBasicMaterial({ color: 0xff3020 }); box(2.02, .014, .01, 0, .1, Z + .345, edge); box(.33, .014, .01, 0, .1, Z + .83, edge);
  for (const s of [-1, 1]) {
    for (const z of [Z - .28, Z + .3]) box(.045, 1.46, .045, s * 1.02, .75, z);
    for (let i = 0; i < 5; i++) box(.17, .1, .15, s * 1.2, .16 + i * .112, Z + .3, black, -s * .12);
    box(.045, .045, .6, s * 1.02, 1.47, Z);
  }
  box(2.1, .05, .05, 0, 1.47, Z + .3); box(2.1, .05, .05, 0, 1.47, Z - .28);
  for (let i = 0; i < 14; i++) box(.02, .07, .02, -.95 + i * .146, 1.43, Z + .3);

  /* LED wall */
  const led = document.createElement('canvas'); led.width = 1536; led.height = 768; const lx = led.getContext('2d'); lx.scale(2, 2);
  const ledT = new T3.CanvasTexture(led); ledT.colorSpace = T3.SRGBColorSpace;
  const wall = new T3.Mesh(new T3.PlaneGeometry(1.86, .93), new T3.MeshBasicMaterial({ map: ledT, toneMapped: false })); wall.position.set(0, .63, Z - .24); gig.add(wall);
  const F = '"Anek Devanagari",sans-serif';
  const drawLed = (t, L, b) => {
    const step = Math.floor(t / 3.2) % 3, inv = step === 1;
    lx.fillStyle = inv ? '#fff4e6' : '#b80f16'; lx.fillRect(0, 0, 768, 384);
    lx.fillStyle = inv ? '#f3dfc6' : '#7d080d'; for (let i = 0; i < 24; i++) { const h = 12 + L[i] * 150; lx.fillRect(i * 32 + 3, 384 - h, 26, h); }
    lx.textAlign = 'center'; lx.textBaseline = 'middle'; lx.fillStyle = inv ? '#120606' : '#fff4e6';
    lx.save(); lx.translate(384, 196); const k = 1 + b * .1; lx.scale(k, k);
    if (step === 2) { lx.font = '800 330px ' + F; lx.fillText('RED', 0, 26); } else if (step === 1) { lx.scale(1.95, 1.95); lx.translate(-101, -86); SM.draw(lx, still ? 1 : Math.min(1, (t % 3.2) / 1.9), '#120606', '#c4161c'); }
    else { lx.font = '800 178px ' + F; lx.fillText('SEEDHE', 0, -66); lx.fillText('MAUT', 0, 92); }
    lx.restore(); ledT.needsUpdate = true;
  };

  /* Calm and Encore ABJ, at globe scale */
  const mat = c => new T3.MeshStandardMaterial({ color: c, roughness: .8 }), skin = mat(0x9a6444);
  const mc = (x, shirt, short, face) => {
    const g = new T3.Group(), p = (geo, m, px, py, pz, rz = 0, rx = 0) => { const o = new T3.Mesh(geo, m); o.position.set(px, py, pz); o.rotation.set(rx, 0, rz); g.add(o); return o; };
    const cap = (r, l) => new T3.CapsuleGeometry(r, l, 4, 8);
    p(cap(.017, .08), mat(short), -.024, .055, 0, -.1); p(cap(.017, .08), mat(short), .024, .055, 0, .1);
    p(cap(.042, .07), mat(shirt), 0, .165, 0); p(new T3.SphereGeometry(.031, 14, 12), skin, 0, .265, 0); p(new T3.SphereGeometry(.032, 14, 8, 0, 7, 0, 1.6), black, 0, .27, -.003);
    p(cap(.013, .07), mat(shirt), .04, .2, .035, -.7, -1.1); p(new T3.BoxGeometry(.012, .012, .035), black, .016, .247, .045);
    const arm = new T3.Group(); arm.position.set(-.045, .205, 0); const a = new T3.Mesh(cap(.013, .09), mat(shirt)); a.position.y = .06; const h = new T3.Mesh(new T3.SphereGeometry(.015, 8, 8), skin); h.position.y = .125; arm.add(a, h); g.add(arm);
    g.scale.setScalar(1.25); g.position.set(x, .135, Z + .34); g.rotation.y = face; g.userData = { arm, x }; gig.add(g); return g;
  };
  const mcs = [mc(-.2, 0xf2ede4, 0x24304a, .3), mc(.2, 0x16161c, 0x3a3a40, -.3)];

  /* light beams */
  const beamG = new T3.ConeGeometry(.2, 2.6, 20, 1, true); beamG.translate(0, -1.3, 0);
  const beams = [];
  for (let i = 0; i < 12; i++) {
    const m = new T3.ShaderMaterial({ ...add, side: T3.DoubleSide, uniforms: { c: { value: new Color([0xff2418, 0xfff0d0, 0x4a7bff][i % 3]) }, a: { value: 0 } }, vertexShader: 'varying float y;void main(){y=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 c;uniform float a;varying float y;void main(){gl_FragColor=vec4(c*pow(y,2.2)*a,1.);}' });
    const b = new T3.Mesh(beamG, m), up = i % 2; b.position.set(-.95 + i * .173, 1.47, Z + (up ? -.28 : .3)); b.userData = { up, i }; gig.add(b); beams.push(b);
  }

  /* crowd */
  const N = innerWidth < 700 ? 900 : 1700, crowd = new T3.InstancedMesh(new T3.CapsuleGeometry(.013, .04, 2, 6), new T3.MeshStandardMaterial({ roughness: .9 }), N), people = [];
  const cc = [0x2a1a22, 0x3a1518, 0x15203f, 0x2b2b33, 0x5a1a1a].map(c => new Color(c)), M = new Matrix4();
  while (people.length < N) {
    const a = (Math.random() - .5) * 2.7, r = .5 + Math.pow(Math.random(), .7) * 1.15, x = Math.sin(a) * r * 1.1, z = Z + .3 + Math.cos(a) * r;
    if (z < Z + .42 || (Math.abs(x) < .22 && z < Z + .88)) continue;
    const i = people.length; people.push({ x, z, y: drop(x, z) + .045, p: Math.random() * 6.3, s: .85 + Math.random() * .4 }); crowd.setColorAt(i, cc[i % 5]);
  }
  gig.add(crowd);
  const ph = people.filter((_, i) => i % 9 === 0), pg = new T3.BufferGeometry(); pg.setAttribute('position', new T3.Float32BufferAttribute(ph.flatMap(q => [q.x, q.y + .065, q.z]), 3));
  const phones = new T3.Points(pg, new T3.PointsMaterial({ ...add, map: dot, color: 0xe8f0ff, size: 4 * renderer.getPixelRatio(), sizeAttenuation: false })); gig.add(phones);

  /* sparks fired on the kick */
  const SN = 220, sa = new Float32Array(SN * 3).fill(-99), sv = Array.from({ length: SN }, () => ({ l: 0, v: new V() })), sGeo = new T3.BufferGeometry(); sGeo.setAttribute('position', new T3.BufferAttribute(sa, 3));
  const sparks = new T3.Points(sGeo, new T3.PointsMaterial({ ...add, map: dot, color: 0xffc860, size: 5 * renderer.getPixelRatio(), sizeAttenuation: false })); sparks.frustumCulled = false; gig.add(sparks);
  let si = 0; const fire = () => { for (const x of [-.8, .8]) for (let i = 0; i < 24; i++) { const s = sv[si]; s.l = 1; s.v.set((Math.random() - .5) * .35, .9 + Math.random() * .8, (Math.random() - .5) * .3); sa.set([x, .15, Z + .28], si * 3); si = (si + 1) % SN; } };

  /* ---------- orbiting tracks ---------- */
  const ring = new T3.Group(), holder = new T3.Group(); holder.rotation.set(.03, 0, -.09); holder.position.y = -.1; holder.add(ring); scene.add(holder);
  const RR = 4.9, ARC = .57, H = 1.95, cards = [];
  const curve = flip => { // a slice of a cylinder; the flipped copy keeps text readable from inside
    const g = new T3.PlaneGeometry(1, H, 28, 1), p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) { const a = p.getX(i) * ARC; p.setX(i, Math.sin(a) * RR); p.setZ(i, Math.cos(a) * RR); if (flip) uv.setX(i, 1 - uv.getX(i)); }
    return g;
  };
  const gOut = curve(false), gIn = curve(true);
  await Promise.all(['800 100px ', '600 40px '].map(f => document.fonts.load(f + '"Anek Devanagari"', 'Aसी').catch(() => {})));
  ORBIT.forEach((k, i) => {
    const t = TRACKS[k], c = document.createElement('canvas'); c.width = 2048; c.height = 1328; const x = c.getContext('2d'); x.scale(2, 2);
    const map = new T3.CanvasTexture(c); map.colorSpace = T3.SRGBColorSpace; map.anisotropy = 16;
    const paint = img => {
      x.clearRect(0, 0, 1024, 664); x.save(); x.beginPath(); x.roundRect(2, 2, 1020, 660, 44); x.clip(); x.fillStyle = '#120606'; x.fillRect(0, 0, 1024, 664);
      if (img) { x.drawImage(img, 0, (img.height - img.width * 664 / 1024) * .5, img.width, img.width * 664 / 1024, 0, 0, 1024, 664); }
      const g = x.createLinearGradient(0, 330, 0, 664); g.addColorStop(0, '#12060600'); g.addColorStop(.75, '#120606e8'); x.fillStyle = g; x.fillRect(0, 0, 1024, 664);
      x.fillStyle = '#fff4e6'; x.textBaseline = 'alphabetic'; let s = 150; do { x.font = `800 ${s}px ${F}`; s -= 6; } while (x.measureText(t.t).width > 940);
      x.fillText(t.t, 42, 570); x.font = `600 38px ${F}`; let a = `${t.a}, ${t.y}`; x.fillText(a, 46, 626, 930); x.restore(); x.strokeStyle = '#9fc0ff'; x.lineWidth = 5; x.beginPath(); x.roundRect(4, 4, 1016, 656, 42); x.stroke(); map.needsUpdate = true;
    };
    paint(); const img = new Image(); img.crossOrigin = 'anonymous'; img.onload = () => paint(img); img.src = t.c.replace('600x600', '2000x2000');
    const g = new T3.Group(); g.rotation.y = i / ORBIT.length * Math.PI * 2;
    const front = new T3.Mesh(gOut, new T3.MeshBasicMaterial({ map, toneMapped: false, alphaTest: .5, alphaToCoverage: true })), back = new T3.Mesh(gIn, new T3.MeshBasicMaterial({ map, toneMapped: false, side: T3.BackSide, color: 0x777a99, alphaTest: .5, alphaToCoverage: true }));
    front.userData.k = back.userData.k = k; g.add(front, back); ring.add(g); cards.push({ k, g, front, back });
  });

  /* ---------- drag, hover, tap ---------- */
  let vel = 0, drag = null, moved = 0, over = null;
  const ray = new T3.Raycaster(), pt = new T3.Vector2();
  const pick = e => { const r = canvas.getBoundingClientRect(); pt.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); ray.setFromCamera(pt, cam); return ray.intersectObjects([earth, ...cards.flatMap(c => [c.front, c.back])])[0]?.object.userData.k || null; };
  canvas.addEventListener('pointerdown', e => { drag = e.clientX; moved = 0; canvas.style.cursor = 'grabbing'; });
  addEventListener('pointermove', e => {
    if (drag !== null) { const dx = e.clientX - drag; drag = e.clientX; moved += Math.abs(dx); ring.rotation.y += dx * .004; vel = dx * .15; }
    else if (e.target === canvas) { over = pick(e); canvas.style.cursor = over ? 'pointer' : 'grab'; } else over = null;
  });
  const end = () => { drag = null; canvas.style.cursor = 'grab'; }; addEventListener('pointerup', end); addEventListener('pointercancel', end);
  canvas.addEventListener('click', e => { if (moved > 8) return; const k = pick(e); if (k) k === Music.key && Music.playing ? Music.pause() : Music.play(k); });

  function size() {
    const w = canvas.clientWidth, h = canvas.clientHeight, a = w / h; renderer.setSize(w, h, false); cam.aspect = a;
    const dist = a > 1.15 ? 15.6 : a > .75 ? 19 : 21; cam.position.set(0, dist * .25, dist); cam.lookAt(0, a > .75 ? .8 : .7, 0); cam.updateProjectionMatrix();
  }
  size(); new ResizeObserver(size).observe(canvas);

  let seen = false, last = 0, time = 0, beat = 0, avg = .3, cool = 0, fr = 0, ema = .016, tuned = 0;
  new IntersectionObserver(es => { seen = es[0].isIntersecting; }).observe(canvas);
  const up = new V(0, 1, 0), tmp = new V();
  function frame(ts) {
    requestAnimationFrame(frame); const dt = Math.min(.05, (ts - last) / 1000 || 0); last = ts; if (!seen) return;
    time += dt; fr++;
    if (dt > 0 && dt < .05) { ema += (dt - ema) * .03; if (ema > .026 && fr - tuned > 90 && renderer.getPixelRatio() > .8) { renderer.setPixelRatio(renderer.getPixelRatio() * .8); size(); tuned = fr; ema = .016; } } // slow GPU: trade sharpness for smoothness
    const L = Music.levels, on = Music.playing, raw = on ? Music.bass() : .12 + .1 * Math.max(0, Math.sin(time * 4)), slow = still ? .15 : 1;
    beat += (raw - beat) * .4; avg += (raw - avg) * .02; cool -= dt;
    if (on && !still && raw > avg * 1.22 && cool < 0) { fire(); cool = 1.6; }
    uni.beat.value = beat;
    if (drag === null) { vel += ((over ? .02 : .13) * slow - vel) * .035; ring.rotation.y += vel * dt; }
    clouds.rotateOnWorldAxis(up, dt * .006 * slow); stars.rotation.y += dt * .004 * slow;
    if (fr % 2 === 0) drawLed(time, L, beat);
    wash.intensity = 2 + beat * 7;
    mcs.forEach((g, i) => { const w = time * 4.2 * slow + i * 2.1; g.position.y = .135 + Math.abs(Math.sin(w)) * .025; g.position.x = g.userData.x + Math.sin(time * .7 * slow + i * 3) * .13; g.rotation.y = Math.sin(time * .9 * slow + i * 2) * .6; g.userData.arm.rotation.z = .5 + Math.sin(w) * .35; });
    beams.forEach(b => { const { up: u, i } = b.userData, s = Math.sin(time * (.7 + (i % 4) * .13) * slow + i * .9); b.rotation.set(u ? Math.PI - .25 + s * .25 : -.55 + s * .18, 0, u ? (i - 5.5) * .075 + s * .3 : s * .35); b.material.uniforms.a.value = (u ? .3 : .16) + beat * .55; });
    if (fr % 2) people.forEach((q, i) => { const j = Math.max(0, Math.sin(time * 8 * slow + q.p * .35)) * (.008 + beat * .045); M.makeScale(q.s, q.s, q.s); M.setPosition(q.x, q.y + j, q.z); crowd.setMatrixAt(i, M); }); crowd.instanceMatrix.needsUpdate = true;
    phones.material.opacity = .55 + .3 * Math.sin(time * 2 * slow);
    for (let i = 0; i < SN; i++) { const s = sv[i]; if (s.l <= 0) { sa[i * 3 + 1] = -99; continue; } s.l -= dt * 1.1; s.v.y -= dt * 1.9; sa[i * 3] += s.v.x * dt; sa[i * 3 + 1] += s.v.y * dt; sa[i * 3 + 2] += s.v.z * dt; } sGeo.attributes.position.needsUpdate = true;
    cards.forEach(c => { const act = c.k === Music.key && on, t = act ? 1.06 : c.k === over ? 1.035 : 1; tmp.setScalar(t); c.g.scale.lerp(tmp, .12); c.front.material.color.set(act || !on || c.k === over ? 0xffffff : 0xd8d8e4); });
    renderer.render(scene, cam);
  }
  requestAnimationFrame(frame);
}
}
