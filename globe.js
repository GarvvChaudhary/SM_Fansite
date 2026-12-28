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
  renderer.toneMapping = T3.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.35;
  const scene = new T3.Scene(), cam = new T3.PerspectiveCamera(34, 1, .03, 200);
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
  const sun = new V(-.84, .3, .22).normalize();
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
  const clouds = new T3.Mesh(new T3.SphereGeometry(R * 1.012, 96, 64), new T3.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...uni, map: { value: loader.load('https://cdn.jsdelivr.net/gh/mrdoob/three.js@r170/examples/textures/planets/earth_clouds_1024.png') } }, vertexShader: vs,
    fragmentShader: 'uniform sampler2D map;uniform vec3 sun,stage;varying vec2 u;varying vec3 w,e;void main(){vec4 c=texture2D(map,u);float l=smoothstep(-.35,.85,dot(w,sun));gl_FragColor=vec4(vec3(.55,.68,.9)*(.12+l*1.5),c.a*.5*(1.-smoothstep(.45,.75,dot(w,stage))));}' }));
  clouds.quaternion.copy(earth.quaternion); scene.add(clouds);
  scene.add(new T3.Mesh(new T3.SphereGeometry(R * 1.13, 64, 48), new T3.ShaderMaterial({ ...add, side: T3.BackSide, uniforms: uni, vertexShader: vs, fragmentShader: `uniform vec3 sun;varying vec3 w,e;varying vec2 u;void main(){float f=pow(max(dot(normalize(w),-e),0.),3.2)*7.;float l=.35+.9*smoothstep(-.6,.9,dot(normalize(w),sun));gl_FragColor=vec4(vec3(.1,.34,1.)*f*l,1.);}` })));

  /* ---------- the concert ---------- */
  const gig = new T3.Group(); gig.position.copy(n).multiplyScalar(R - .01);
  gig.quaternion.setFromRotationMatrix(new Matrix4().makeBasis(new V(1, 0, 0), n, nN.clone().negate())); scene.add(gig);
  const drop = (x, z) => Math.sqrt(Math.max(0, R * R - x * x - z * z)) - R, big = innerWidth >= 700, Z = -.45;
  scene.add(new T3.AmbientLight(0x6070c0, .5));
  const key = new T3.DirectionalLight(0xbfd0ff, .9); key.position.set(-4, 7, 5); scene.add(key);
  const lamp = (c, i, x, y, z, dist) => { const l = new T3.PointLight(c, i, dist, 1.5); l.position.set(x, y, z); gig.add(l); return l; };
  const wash = lamp(0xff2a1a, 3, 0, 1.2, .75, 3.4), rimL = lamp(0x3f6dff, 1.6, -.9, .8, Z - .1, 2), rimR = lamp(0xffa040, 1.6, .9, .8, Z - .1, 2), front = lamp(0xffe6cc, .28, 0, .85, .7, 1.8);
  const metal = new T3.MeshStandardMaterial({ color: 0x3a3a46, roughness: .45, metalness: .65 }), black = new T3.MeshStandardMaterial({ color: 0x0b0b0f, roughness: .7 });
  const boxes = new Map(), unit = new T3.BoxGeometry(1, 1, 1), O = new T3.Object3D(); // boxes and struts are batched per material
  const put = m => { O.updateMatrix(); if (!boxes.has(m)) boxes.set(m, []); boxes.get(m).push(O.matrix.clone()); };
  const box = (w, h, dp, x, y, z, m = metal, ry = 0) => { O.position.set(x, y, z); O.rotation.set(0, ry, 0); O.scale.set(w, h, dp); put(m); };
  const strut = (a, b, t) => { O.position.copy(a).add(b).multiplyScalar(.5); O.scale.set(t, t, a.distanceTo(b)); O.lookAt(b); put(metal); };
  const truss = (a, b, w = .05) => { // four rails and zig-zag bracing, like the real thing
    const dir = b.clone().sub(a), len = dir.length(), q = new T3.Quaternion().setFromUnitVectors(new V(0, 1, 0), dir.normalize()), at = (x, y, z) => new V(x * w / 2, y, z * w / 2).applyQuaternion(q).add(a), C = [[-1, -1], [1, -1], [1, 1], [-1, 1]], k = Math.max(2, Math.round(len / (w * 1.5)));
    C.forEach(([x, z]) => strut(at(x, 0, z), at(x, len, z), w * .14));
    for (let i = 0; i < k; i++) C.forEach((c, j) => { const e = C[(j + 1) % 4], f = (i + j) % 2; strut(at(...(f ? [c[0], i / k * len, c[1]] : [e[0], i / k * len, e[1]])), at(...(f ? [e[0], (i + 1) / k * len, e[1]] : [c[0], (i + 1) / k * len, c[1]])), w * .08); });
  };

  /* the ground: a dark field with the city's lights thinning out around it */
  { const c = document.createElement('canvas'); c.width = c.height = 2048; const x = c.getContext('2d'), g = x.createRadialGradient(1024, 1024, 500, 1024, 1024, 1010); g.addColorStop(0, '#0d0c14'); g.addColorStop(.55, '#0b0c18e6'); g.addColorStop(1, '#0a0e2000'); x.fillStyle = g; x.fillRect(0, 0, 2048, 2048);
    for (let i = 0; i < 5200; i++) { const a = Math.round(Math.random() * 40) / 40 * 6.283 + (Math.random() - .5) * (Math.random() < .5 ? .012 : .5), q = 740 + Math.random() ** 1.4 * 270; x.globalAlpha = (1 - (q - 740) / 275) * (.3 + Math.random() * .7); x.fillStyle = ['#ffc27a', '#ffd9a8', '#ff9d4d', '#dfe8ff'][i % 4]; const z = .8 + Math.random() * 1.7; x.fillRect(1024 + Math.cos(a) * q, 1024 + Math.sin(a) * q, z, z); }
    const t = new T3.CanvasTexture(c); t.colorSpace = T3.SRGBColorSpace; t.anisotropy = 16; const G = new T3.RingGeometry(.001, 2.75, 72, 26); G.rotateX(-Math.PI / 2); const p = G.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, drop(p.getX(i), p.getZ(i)) + .018);
    const lit = new T3.Mesh(G, new T3.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .8, roughness: .8, transparent: true, depthWrite: false })); G.computeVertexNormals(); lit.renderOrder = 1; gig.add(lit); }

  /* stage, catwalk, towers */
  box(2.1, .2, .7, 0, .02, Z, black); box(2.12, .02, .72, 0, .125, Z, black); box(.34, .19, .6, 0, .02, Z + .6, black); box(.35, .02, .61, 0, .125, Z + .6, black); box(.6, .19, .3, 0, .02, Z + .98, black); box(.61, .02, .31, 0, .125, Z + .98, black);
  const glow = c => new T3.MeshBasicMaterial({ color: c, toneMapped: false }), edge = glow(0xff3020);
  box(2.12, .01, .008, 0, .108, Z + .362, edge); box(.008, .01, .47, -.176, .108, Z + .6, edge); box(.008, .01, .47, .176, .108, Z + .6, edge); box(.61, .01, .008, 0, .108, Z + 1.137, edge);
  for (let i = 0; i < 5; i++) box(.13, .055, .09, -.5 + i * .25, .16, Z + .3, black); // floor monitors
  box(.5, .11, .16, -.62, .19, Z - .1, black); box(.5, .006, .006, -.62, .236, Z - .017, edge); for (let i = 0; i < 3; i++) box(.1, .012, .09, -.76 + i * .14, .252, Z - .1, metal); // DJ riser
  for (const q of [-1, 1]) {
    for (const z of [Z - .3, Z + .32]) truss(new V(q * 1.06, 0, z), new V(q * 1.06, 1.5, z), .06);
    truss(new V(q * 1.06, 1.5, Z - .3), new V(q * 1.06, 1.5, Z + .32));
    for (let i = 0; i < 8; i++) box(.2, .062, .13, q * 1.22, 1.3 - i * .068, Z + .3 + i * i * .0016, black, -q * .15); // hanging line arrays
    for (let i = 0; i < 3; i++) box(.2, .11, .16, q * 1.22, .05 + i * .115, Z + .32, black, -q * .1);
    truss(new V(q * 1.42, drop(1.42, Z), Z + .1), new V(q * 1.42, 1.02, Z + .1)); truss(new V(q * 2.02, drop(2.02, Z), Z + .1), new V(q * 2.02, 1.02, Z + .1)); truss(new V(q * 1.42, 1.02, Z + .1), new V(q * 2.02, 1.02, Z + .1));
    const y = drop(1.25, 1.0); truss(new V(q * 1.25, y, 1), new V(q * 1.25, .72, 1), .05); for (let i = 0; i < 5; i++) box(.11, .045, .09, q * 1.25, .66 - i * .05, 1.06, black); // delay towers
  }
  truss(new V(-1.06, 1.5, Z + .32), new V(1.06, 1.5, Z + .32), .07); truss(new V(-1.06, 1.5, Z - .3), new V(1.06, 1.5, Z - .3), .07); truss(new V(-1.06, 1.5, Z), new V(1.06, 1.5, Z), .05);
  { const y = drop(0, 1.45); box(.34, .13, .2, 0, y + .06, 1.45, black); for (const q of [-1, 1]) truss(new V(q * .19, y, 1.45), new V(q * .19, y + .3, 1.45), .025); box(.42, .012, .24, 0, y + .3, 1.45, black); box(.26, .004, .1, 0, y + .128, 1.4, glow(0x6f9dff)); } // mixing desk
  for (let i = 0; i < 26; i++) { const x = -1.3 + i * .104; if (Math.abs(x) > .34) box(.098, .06, .01, x, drop(x, Z + .52) + .04, Z + .52, metal); } // front barrier
  const lampM = [glow(0xffe2c0), glow(0xff5a48), glow(0x7fa4ff)]; for (let i = 0; i < 15; i++) box(.045, .05, .045, -.95 + i * .1357, 1.44, Z + .32, black), box(.032, .008, .032, -.95 + i * .1357, 1.41, Z + .32, lampM[i % 3]);

  /* the big screen: a hole through to the video, or our own artwork when no video is running */
  const led = document.createElement('canvas'); led.width = 1536; led.height = 864; const lx = led.getContext('2d'); lx.scale(2, 2);
  const ledT = new T3.CanvasTexture(led); ledT.colorSpace = T3.SRGBColorSpace; ledT.anisotropy = 8;
  const SW = 1.84, SH = SW * 9 / 16, SY = .74, SZ = Z - .22, art = new T3.MeshBasicMaterial({ map: ledT, toneMapped: false }), screenG = new T3.PlaneGeometry(SW, SH);
  box(SW + .05, SH + .05, .03, 0, SY, SZ - .02, black);
  const wall = new T3.Mesh(screenG, art), hole = new T3.Mesh(screenG, new T3.ShaderMaterial({ blending: T3.NoBlending, vertexShader: 'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'void main(){gl_FragColor=vec4(0.);}' }));
  wall.position.set(0, SY, SZ); hole.position.copy(wall.position); hole.visible = false; hole.renderOrder = wall.renderOrder = -1; gig.add(wall, hole);
  for (const q of [-1, 1]) { const m = new T3.Mesh(new T3.PlaneGeometry(.54, .304), art); m.position.set(q * 1.72, .82, Z + .14); m.rotation.y = -q * .16; gig.add(m); box(.57, .334, .02, q * 1.72, .82, Z + .125, black, -q * .16); }
  const F = '"Anek Devanagari",sans-serif';
  const drawLed = (t, L, b) => {
    const step = Math.floor(t / 3.2) % 3, inv = step === 1;
    lx.fillStyle = inv ? '#fff4e6' : '#b80f16'; lx.fillRect(0, 0, 768, 432);
    lx.fillStyle = inv ? '#f3dfc6' : '#7d080d'; for (let i = 0; i < 24; i++) { const h = 12 + L[i] * 170; lx.fillRect(i * 32 + 3, 432 - h, 26, h); }
    lx.textAlign = 'center'; lx.textBaseline = 'middle'; lx.fillStyle = inv ? '#120606' : '#fff4e6';
    lx.save(); lx.translate(384, 220); const k = 1 + b * .1; lx.scale(k, k);
    if (step === 2) { lx.font = '800 350px ' + F; lx.fillText('RED', 0, 26); } else if (step === 1) { lx.scale(2.1, 2.1); lx.translate(-101, -86); SM.draw(lx, still ? 1 : Math.min(1, (t % 3.2) / 1.9), '#120606', '#c4161c'); }
    else { lx.font = '800 190px ' + F; lx.fillText('SEEDHE', 0, -72); lx.fillText('MAUT', 0, 98); }
    lx.restore(); ledT.needsUpdate = true;
  };

  for (const [m, list] of boxes) { const im = new T3.InstancedMesh(unit, m, list.length); list.forEach((x, i) => im.setMatrixAt(i, x)); im.frustumCulled = false; gig.add(im); }

  /* Calm and Encore ABJ */
  // Mostly backlit, with a rim of light around the edges, the way people read on a real stage.
  const rimmed = (c, ro) => { const m = new T3.MeshStandardMaterial({ color: c, roughness: ro }); m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', 'float rf=pow(1.-abs(dot(normalize(vViewPosition),normal)),4.2);outgoingLight+=mix(vec3(1.,.3,.16),vec3(.35,.5,1.),step(0.,-normal.x))*rf*.75;\n#include <opaque_fragment>'); }; return m; };
  const mat = (c, ro = .85) => rimmed(c, ro), skin = mat(0x6b4432, .6), hair = mat(0x050303, 1), glass = new T3.MeshStandardMaterial({ color: 0x030304, roughness: .15 });
  const lathe = pts => new T3.LatheGeometry(new T3.SplineCurve(pts.map(([x, y]) => new T3.Vector2(x, y))).getPoints(28), 24);
  const torsoG = lathe([[.024, -.03], [.0318, -.031], [.0322, -.02], [.0312, .004], [.0305, .03], [.0325, .06], [.036, .082], [.033, .098], [.018, .109], [.0095, .113]]), thighG = lathe([[.0135, -.066], [.0155, -.045], [.0185, -.012], [.0175, .008], [.001, .016]]), shinG = lathe([[.0125, -.056], [.0142, -.045], [.0142, -.02], [.0142, .002], [.001, .012]]), upperG = lathe([[.0098, -.05], [.0112, -.032], [.0135, -.006], [.012, .006], [.001, .012]]), foreG = lathe([[.0078, -.046], [.0094, -.03], [.0108, -.004], [.001, .009]]);
  const mc = (x, top, legs, shoe, face, hood) => {
    const g = new T3.Group(), ball = (rad, ...a) => new T3.SphereGeometry(rad, 24, 18, ...a), p = (geo, m, to, px, py, pz, o = {}) => { const e = new T3.Mesh(geo, m); e.position.set(px, py, pz); e.rotation.set(o.rx || 0, o.ry || 0, o.rz || 0); if (o.s) e.scale.set(...o.s); to.add(e); return e; };
    const T = mat(top), J = mat(legs), S = mat(shoe, .5), leg = q => { const l = new T3.Group(), k = new T3.Group(); l.position.set(q * .0175, .128, 0); p(thighG, J, l, 0, 0, 0); k.position.y = -.062; p(shinG, J, k, 0, 0, 0); p(ball(.0125), S, k, 0, -.0585, .0075, { s: [.82, .6, 1.65] }); l.add(k); l.rotation.z = q * .11; g.add(l); return [l, k]; };
    const L = [leg(-1), leg(1)], up = new T3.Group(); up.position.y = .13; g.add(up); p(torsoG, T, up, 0, 0, 0, { s: [1.12, 1, .74] }); p(new T3.CylinderGeometry(.0085, .0098, .024, 14), skin, up, 0, .119, 0);
    if (hood) p(new T3.TorusGeometry(.0165, .0065, 10, 24), T, up, 0, .107, -.004, { rx: 1.25, s: [1.05, 1, 1] });
    const head = new T3.Group(); head.position.y = .147; up.add(head); p(ball(.0195), skin, head, 0, 0, 0, { s: [.86, 1.16, 1] }); p(ball(.0208, 0, 7, 0, 1.38), hair, head, 0, .0045, -.0025, { s: [.9, 1.16, 1.02], rx: -.42 }); p(ball(.0197, 0, 7, 2.25, .9), hair, head, 0, -.0008, .0008, { s: [.86, 1.17, 1.02] }); p(ball(.0036), skin, head, 0, -.003, .0195, { s: [.7, 1.2, 1] });
    for (const q of [-1, 1]) p(ball(.0045), skin, head, q * .0168, -.001, -.001, { s: [.4, 1, .8] }), p(new T3.BoxGeometry(.012, .0062, .002), glass, head, q * .0073, .0042, .0189, { ry: q * .24 }), p(new T3.BoxGeometry(.0014, .0022, .018), glass, head, q * .0166, .005, .009);
    const arm = q => { const a = new T3.Group(), e = new T3.Group(); a.position.set(q * .0375, .09, 0); p(upperG, T, a, 0, 0, 0); e.position.y = -.048; p(foreG, T, e, 0, 0, 0); p(ball(.0086), skin, e, 0, -.052, 0, { s: [.8, 1.15, .9] }); a.add(e); up.add(a); return [a, e]; };
    const [ma, me] = arm(1), [fa, fe] = arm(-1); ma.rotation.set(-.62, 0, .5); me.rotation.set(-2.05, 0, -.75); p(new T3.CylinderGeometry(.0036, .0028, .026, 12), glass, me, 0, -.056, .008, { rx: 1.2 }); p(ball(.0058), metal, me, 0, -.0515, .0215);
    g.scale.setScalar(1.36); g.position.set(x, .137, Z + .34); g.userData = { fa, fe, up, head, L, x, face }; gig.add(g); return g;
  };
  const mcs = [mc(-.19, 0x5f5a52, 0x10141f, 0x8c8c8c, .25, true), mc(.19, 0x0c0c10, 0x18181c, 0x808080, -.25, false)];

  /* soft light beams, haze and flames */
  const beamG = new T3.ConeGeometry(.24, 3, 28, 1, true); beamG.translate(0, -1.5, 0); const beams = [];
  for (let i = 0; i < 16; i++) {
    const m = new T3.ShaderMaterial({ ...add, side: T3.DoubleSide, uniforms: { c: { value: new Color([0xff2418, 0xfff0d0, 0x4a7bff, 0xff5030][i % 4]) }, a: { value: 0 } }, vertexShader: 'varying float y;varying vec3 q,m;void main(){y=uv.y;vec4 p=modelViewMatrix*vec4(position,1.);q=normalize(-p.xyz);m=normalize(normalMatrix*normal);gl_Position=projectionMatrix*p;}', fragmentShader: 'uniform vec3 c;uniform float a;varying float y;varying vec3 q,m;void main(){float f=pow(abs(dot(normalize(q),normalize(m))),1.7);gl_FragColor=vec4(c*pow(y,2.)*f*a,1.);}' });
    const b = new T3.Mesh(beamG, m), u = i % 2; b.position.set(-1 + i * .1333, 1.47, Z + (u ? -.3 : .32)); b.userData = { u, i }; b.renderOrder = 4; gig.add(b); beams.push(b);
  }
  const haze = Array.from({ length: 12 }, (_, i) => { const m = new T3.Sprite(new T3.SpriteMaterial({ ...add, map: hazeT(), color: [0xff2a1c, 0x3a5cff, 0xff7a3c][i % 3], opacity: .1, rotation: i })); m.position.set((i / 11 - .5) * 2.5, .25 + (i % 4) * .2, Z + (i % 3) * .3 - .05); m.scale.setScalar(.9 + (i % 3) * .3); m.renderOrder = 5; m.userData.x = m.position.x; gig.add(m); return m; });
  function hazeT() { if (hazeT.t) return hazeT.t; const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); for (let i = 0; i < 60; i++) { const a = Math.random() * 6.3, d = Math.random() * 62, px = 128 + Math.cos(a) * d, py = 128 + Math.sin(a) * d, z = 22 + Math.random() * 42, g = x.createRadialGradient(px, py, 0, px, py, z); g.addColorStop(0, '#ffffff1c'); g.addColorStop(1, '#fff0'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); } return hazeT.t = new T3.CanvasTexture(c); }
  const fu = { t: { value: 0 }, a: { value: 0 } }, flameG = new T3.PlaneGeometry(.2, .62); flameG.translate(0, .31, 0);
  const flameM = new T3.ShaderMaterial({ ...add, side: T3.DoubleSide, uniforms: fu, vertexShader: 'varying vec2 u;varying float k;void main(){u=uv;k=modelMatrix[3].x*7.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform float t,a;varying vec2 u;varying float k;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}void main(){float y=u.y/max(a,.01);float q=n(vec2(u.x*5.+k,u.y*5.-t*7.))*.65+n(vec2(u.x*11.,u.y*11.-t*11.+k))*.35;float w=abs(u.x-.5+(q-.5)*.5*u.y)*2.;float d=smoothstep(.1+.55*sqrt(max(y,0.)),0.,w)*smoothstep(1.,.35,y+q*.35)*smoothstep(0.,.05,a);gl_FragColor=vec4(mix(vec3(1.,.16,.02),vec3(1.,.86,.5),d*d)*d*1.7,1.);}' });
  const flames = [-.92, -.56, .56, .92].flatMap(x => [0, Math.PI / 2].map(ry => { const f = new T3.Mesh(flameG, flameM); f.position.set(x, .135, Z + .3); f.rotation.y = ry; f.renderOrder = 6; gig.add(f); return f; }));
  const flameLamp = lamp(0xff8a30, 0, 0, .5, Z + .4, 3);

  /* crowd: full figures, jumping and swaying on the graphics card */
  const join = parts => { const P = [], Nn = [], C = []; for (const [g0, c, m] of parts) { const g = g0.toNonIndexed().applyMatrix4(m), q = new Color(c); P.push(...g.attributes.position.array); Nn.push(...g.attributes.normal.array); for (let i = 0; i < g.attributes.position.count; i++) C.push(q.r, q.g, q.b); } const g = new T3.BufferGeometry(); [['position', P], ['normal', Nn], ['color', C]].forEach(([k, a]) => g.setAttribute(k, new T3.Float32BufferAttribute(a, 3))); return g; };
  const T = (x, y, z, rz = 0, rx = 0, sx = 1, sy = 1, sz = 1) => new Matrix4().compose(new V(x, y, z), new T3.Quaternion().setFromEuler(new T3.Euler(rx, 0, rz)), new V(sx, sy, sz));
  const body = [[new T3.CapsuleGeometry(.0125, .026, 2, 7), 0xffffff, T(0, .055, 0, 0, 0, 1.15, 1, .8)], [new T3.CylinderGeometry(.0115, .009, .042, 6), 0x55555f, T(0, .021, 0)], [new T3.SphereGeometry(.0088, 8, 6), 0xb98a70, T(0, .0915, 0, 0, 0, .9, 1.1, 1)], [new T3.SphereGeometry(.0093, 8, 5, 0, 7, 0, 1.6), 0x1c1414, T(0, .0935, .001, 0, .35)]];
  const limb = (x, y, rz, rx = 0) => [new T3.CapsuleGeometry(.0036, .03, 1, 5), 0xc79a80, T(x, y, -.004, rz, rx)], poses = [[limb(-.0165, .056, -.12), limb(.0165, .056, .12)], [limb(-.0185, .093, .22), limb(.0185, .093, -.22)], [limb(-.0165, .056, -.12), limb(.0165, .094, -.12)], [limb(-.012, .086, -.1, -.5), limb(.012, .086, .1, -.5)]];
  const cu = { uT: { value: 0 }, uB: { value: 0 } }, crowdM = new T3.MeshLambertMaterial({ vertexColors: true, emissive: 0x141222 });
  crowdM.onBeforeCompile = sh => { Object.assign(sh.uniforms, cu); sh.vertexShader = 'uniform float uT,uB;attribute float aP;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat sw=sin(uT*2.1+aP*.6);transformed.x+=sw*position.y*.14;transformed.y+=max(0.,sin(uT*8.+aP*.35))*(.004+uB*.026);'); };
  const NC = big ? 5200 : 1900, cols = [0x8d8d99, 0x9c2025, 0x34457e, 0x2c2c36, 0xd8d2c6, 0x5a2d2d, 0x1c1c24, 0x4f5a48].map(c => new Color(c)), spots = [];
  for (let tries = 0; spots.length < NC && tries < NC * 6; tries++) {
    const a = (Math.random() - .5) * 2.9, q = .56 + Math.random() ** .72 * 1.75, x = Math.sin(a) * q * 1.04, z = Z + Math.cos(a) * q;
    if (z < Z + .56 || (Math.abs(x) < .37 && z < Z + 1.22) || (Math.abs(x) < .26 && Math.abs(z - 1.45) < .2) || (Math.abs(Math.abs(x) - 1.25) < .08 && Math.abs(z - 1) < .09) || Math.abs(Math.abs(x) - (.42 + z * .28)) < .022) continue; spots.push([x, z]);
  }
  poses.forEach((ps, k) => { const mine = spots.filter((_, i) => i % 4 === k), g = join([...body, ...ps]), ap = new Float32Array(mine.length); g.setAttribute('aP', new T3.InstancedBufferAttribute(ap, 1)); const im = new T3.InstancedMesh(g, crowdM, mine.length); im.frustumCulled = false;
    mine.forEach(([x, z], i) => { ap[i] = Math.random() * 6.3; O.position.set(x, drop(x, z) + .016, z); O.rotation.set(z / R, Math.atan2(x, z - Z) + (Math.random() - .5) * .5, -x / R); O.scale.setScalar(.92 + Math.random() * .3); O.updateMatrix(); im.setMatrixAt(i, O.matrix); im.setColorAt(i, cols[Math.random() * cols.length | 0]); }); gig.add(im); });
  const ph = spots.filter((_, i) => i % 7 === 0), pg = new T3.BufferGeometry(); pg.setAttribute('position', new T3.Float32BufferAttribute(ph.flatMap(([x, z]) => [x + .017, drop(x, z) + .145, z]), 3));
  const phones = new T3.Points(pg, new T3.PointsMaterial({ ...add, map: dot, color: 0xdfe9ff, size: .038 })); phones.renderOrder = 3; gig.add(phones);

  /* sparks fired on the kick */
  const SN = 260, sa = new Float32Array(SN * 3).fill(-99), sv = Array.from({ length: SN }, () => ({ l: 0, v: new V() })), sGeo = new T3.BufferGeometry(); sGeo.setAttribute('position', new T3.BufferAttribute(sa, 3));
  const sparks = new T3.Points(sGeo, new T3.PointsMaterial({ ...add, map: dot, color: 0xffa030, size: .022, toneMapped: false })); sparks.frustumCulled = false; gig.add(sparks);
  let si = 0, burn = 0; const fire = () => { burn = 1; for (const x of [-.75, .75]) for (let i = 0; i < 26; i++) { const q = sv[si]; q.l = 1; q.v.set((Math.random() - .5) * .35, .9 + Math.random() * .8, (Math.random() - .5) * .3); sa.set([x, .15, Z + .28], si * 3); si = (si + 1) % SN; } };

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
  const pick = e => { const r = canvas.getBoundingClientRect(); pt.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); ray.setFromCamera(pt, cam); if (path.p < .8) return null; const w = ray.intersectObject(wall)[0], h = ray.intersectObjects([earth, ...cards.flatMap(c => [c.front, c.back])])[0]; return w && (!h || w.distance < h.distance) ? 'screen' : h?.object.userData.k || null; };
  canvas.addEventListener('pointerdown', e => { drag = e.clientX; moved = 0; canvas.style.cursor = 'grabbing'; });
  addEventListener('pointermove', e => {
    if (drag !== null) { const dx = e.clientX - drag; drag = e.clientX; moved += Math.abs(dx); ring.rotation.y += dx * .004; vel = dx * .15; }
    else if (e.target === canvas) { over = pick(e); canvas.style.cursor = over ? 'pointer' : 'grab'; } else over = null;
  });
  const end = () => { drag = null; canvas.style.cursor = 'grab'; }; addEventListener('pointerup', end); addEventListener('pointercancel', end);
  canvas.addEventListener('click', e => { if (moved > 8) return; const k = pick(e); if (k === 'screen') Stage.setHold(true); else if (k) k === Music.key && Music.playing ? Music.pause() : Music.play(k); });

  /* ---------- the drone shot ---------- */
  // Starts beside the performers, slides off the stage and up over the crowd, then pulls back until the whole Earth is in frame.
  const path = { p: 1, w: 0, on: false }, FLY = 11, W = (x, y, z) => gig.localToWorld(new V(x, y, z)), section = canvas.closest('.page'), tv = document.querySelector('#tv');
  gig.updateMatrixWorld(true); let eye, aim, watch, wide = 1;
  function size() {
    const w = canvas.clientWidth, h = canvas.clientHeight, a = w / h; if (!w || !h) return; renderer.setSize(w, h, false); cam.aspect = a; wide = Math.max(1, 1.25 / a);
    const dist = a > 1.15 ? 15.6 : a > .75 ? 19 : 21;
    eye = new T3.CatmullRomCurve3([W(-.5, .25, .62 + (wide - 1) * .5), W(-.12, .4, 1.06 * wide), W(.62, .62, 1.9 * wide), W(1.5, 1.7, 4.3), W(1.6, 3.6, 8.4), new V(0, dist * .25, dist)], false, 'centripetal');
    aim = new T3.CatmullRomCurve3([W(.12, .42, Z), W(.05, .5, Z), W(0, .42, Z + .1), W(0, .1, 0), new V(0, 1.6, 0), new V(0, a > .75 ? .8 : .7, 0)], false, 'centripetal');
    const back = Math.max(1.75, SW * 1.12 / (2 * Math.tan(17 * Math.PI / 180) * a)); watch = [W(0, .22 + (back - 1.75) * .1, SZ + back + .62), W(0, .6, SZ)];
  }
  size(); new ResizeObserver(size).observe(canvas);
  Object.assign(Stage, { start() { path.p = still || Stage.hold ? 1 : 0; path.w = Stage.hold ? 1 : 0; path.on = true; section.classList.toggle('flown', still); }, stop() { path.on = false; path.p = 0; path.w = 0; section.classList.remove('flown'); }, path });
  if (section.classList.contains('in')) Stage.start(); else path.p = 0;
  const smooth = k => k * k * k * (k * (k * 6 - 15) + 10), pe = new V(), pa = new V(), ups = new V(0, 1, 0), mixK = (a, b, k) => a + (b - a) * k;
  function shoot(dt) {
    if (path.on && !Stage.hold) path.p = Math.min(1, path.p + dt / FLY); path.w += Math.sign((Stage.hold ? 1 : 0) - path.w) * Math.min(Math.abs((Stage.hold ? 1 : 0) - path.w), still ? 1 : dt / 2.6);
    const u = smooth(Math.min(1, path.p * .97 + .03)), w = smooth(path.w); eye.getPoint(u, pe); aim.getPoint(u, pa);
    if (w) { pe.lerp(watch[0], w); pa.lerp(watch[1], w); }
    cam.position.copy(pe); cam.up.copy(n).lerp(ups, u * (1 - w)).normalize(); cam.fov = mixK(mixK(52, 34, u), 34, w); cam.lookAt(pa); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
    if (path.p > .86 && !section.classList.contains('flown')) section.classList.add('flown');
    cards.forEach((c, i) => { c.show = Math.min(1, Math.max(0, (path.p - .62 - i * .022) / .14)); c.g.visible = c.show > 0; });
  }
  /* pin the page's video element to the screen's four corners */
  const corner = [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([x, y]) => new V(x * SW / 2, y * SH / 2, 0)), cv = new V();
  function pin() {
    const live = !tv.hidden && Music.mode === 'yt' && Music.wanted; hole.visible = live; wall.material = art; wall.visible = !live; tv.style.visibility = live ? '' : 'hidden'; if (!live) return;
    const cw = canvas.clientWidth, ch = canvas.clientHeight, q = []; for (const c of corner) { cv.copy(c).applyMatrix4(hole.matrixWorld).applyMatrix4(cam.matrixWorldInverse); if (cv.z > -.03) return; cv.applyMatrix4(cam.projectionMatrix); q.push([(cv.x + 1) / 2 * cw, (1 - cv.y) / 2 * ch]); }
    const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q, ax = x1 - x2, bx = x3 - x2, sx = x0 - x1 + x2 - x3, ay = y1 - y2, by = y3 - y2, sy = y0 - y1 + y2 - y3, D = ax * by - bx * ay, g = (sx * by - bx * sy) / D, h = (ax * sy - sx * ay) / D;
    tv.style.transform = `matrix3d(${[(x1 - x0 + g * x1) / 1280, (y1 - y0 + g * y1) / 1280, 0, g / 1280, (x3 - x0 + h * x3) / 720, (y3 - y0 + h * y3) / 720, 0, h / 720, 0, 0, 1, 0, x0, y0, 0, 1].map(v => v.toFixed(9)).join()})`;
    canvas.style.pointerEvents = path.w > .97 ? 'none' : ''; // in the crowd view, clicks reach the video itself
  }

  let seen = false, last = 0, time = 0, beat = 0, avg = .3, cool = 0, fr = 0, ema = .016, tuned = 0;
  new IntersectionObserver(es => { seen = es[0].isIntersecting; }).observe(canvas);
  const up = new V(0, 1, 0), tmp = new V();
  function frame(ts) {
    requestAnimationFrame(frame); const real = (ts - last) / 1000 || 0, dt = Math.min(.05, real); last = ts; if (!seen) return;
    time += dt; fr++; shoot(Math.min(.5, real));
    if (dt > 0 && dt < .05) { ema += (dt - ema) * .03; if (ema > .026 && fr - tuned > 90 && renderer.getPixelRatio() > .8) { renderer.setPixelRatio(renderer.getPixelRatio() * .8); size(); tuned = fr; ema = .016; } } // slow GPU: trade sharpness for smoothness
    const L = Music.levels, on = Music.playing, raw = on ? Music.bass() : .12 + .1 * Math.max(0, Math.sin(time * 4)), slow = still ? .15 : 1;
    beat += (raw - beat) * .4; avg += (raw - avg) * .02; cool -= dt;
    if (on && !still && raw > avg * 1.22 && cool < 0) { fire(); cool = 1.6; }
    uni.beat.value = beat;
    if (drag === null) { vel += ((over ? .02 : .13) * slow - vel) * .035; ring.rotation.y += vel * dt; }
    clouds.rotateOnWorldAxis(up, dt * .006 * slow); stars.rotation.y += dt * .004 * slow;
    if (fr % 2 === 0 || !ledT.version) drawLed(time, L, beat);
    wash.intensity = 1.6 + beat * 5; rimL.intensity = 1 + beat * 3; rimR.intensity = 1 + beat * 3; const ht = time * slow;
    mcs.forEach((g, i) => { const q = g.userData, w = ht * 4.2 + i * 2.1, b = Math.sin(w), walk = Math.sin(ht * .5 + i * 1.2); g.position.y = .137 + Math.max(0, b) * .012; g.position.x = q.x + walk * .13; g.position.z = Z + .34 + Math.sin(ht * .33 + i * 2) * .05; g.rotation.y = q.face + Math.sin(ht * .7 + i * 2) * .45;
      q.up.rotation.set(.1 + b * .07, Math.sin(w * .5) * .15, Math.sin(w * .5) * .05); q.head.rotation.set(.05 + b * .12, Math.sin(ht * .9 + i) * .3, 0); q.fa.rotation.set(-1.5 + Math.sin(w * .5) * .75, 0, -.55 + b * .2); q.fe.rotation.x = -.7 + b * .45; q.L.forEach(([l, k], j) => { const m = Math.sin(w * .5 + j * Math.PI); l.rotation.x = -.12 - Math.max(0, m) * .4; k.rotation.x = .2 + Math.max(0, m) * .55; }); });
    beams.forEach(b => { const { u, i } = b.userData, q = Math.sin(ht * (.7 + (i % 4) * .13) + i * .9); b.rotation.set(u ? Math.PI - .25 + q * .25 : -.6 + q * .2, 0, u ? (i - 7.5) * .06 + q * .3 : q * .4); b.material.uniforms.a.value = (u ? .34 : .13) + beat * (u ? .6 : .3); });
    haze.forEach((h, i) => { h.position.x = h.userData.x + Math.sin(ht * .11 + i) * .18; h.material.rotation += dt * .03 * (i % 2 ? 1 : -1); h.material.opacity = .07 + beat * .12; });
    burn = Math.max(0, burn - dt * 1.25); fu.t.value = time; fu.a.value = Math.min(1, burn * 1.6); flames.forEach(f => { f.visible = burn > .01; }); flameLamp.intensity = burn * 5;
    cu.uT.value = ht; cu.uB.value = beat;
    phones.material.opacity = .55 + .3 * Math.sin(time * 2 * slow);
    for (let i = 0; i < SN; i++) { const s = sv[i]; if (s.l <= 0) { sa[i * 3 + 1] = -99; continue; } s.l -= dt * 1.1; s.v.y -= dt * 1.9; sa[i * 3] += s.v.x * dt; sa[i * 3 + 1] += s.v.y * dt; sa[i * 3 + 2] += s.v.z * dt; } sGeo.attributes.position.needsUpdate = true;
    cards.forEach(c => { const act = c.k === Music.key && on, t = act ? 1.06 : c.k === over ? 1.035 : 1; tmp.setScalar(t); tmp.multiplyScalar(.35 + .65 * smooth(c.show)); if (c.show < 1) c.g.scale.copy(tmp); else c.g.scale.lerp(tmp, .12); c.front.position.y = c.back.position.y = (1 - smooth(c.show)) * -1.2; c.front.material.color.set(act || !on || c.k === over ? 0xffffff : 0xd8d8e4); });
    pin(); renderer.render(scene, cam);
  }
  requestAnimationFrame(frame);
}
}
