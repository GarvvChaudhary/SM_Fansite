// The finale: Earth with a concert standing on Delhi, and the big tracks orbiting it.
{
const canvas = document.querySelector('#space'), hint = document.querySelector('#globeHint');
const CDN = 'https://cdn.jsdelivr.net/npm/', still = matchMedia('(prefers-reduced-motion:reduce)').matches;
let booted = false;
new IntersectionObserver((es, o) => { if (es[0].isIntersecting && !booted) { booted = true; o.disconnect(); build().catch(e => { console.error(e); hint.textContent = 'The 3D globe needs WebGL and an internet connection. The tracks still play from the sections above.'; }); } }, { rootMargin: '250% 0px' }).observe(canvas);

async function build() {
  const T3 = await lib.three();
  const { Vector3: V, Matrix4, Color } = T3;
  const R = 3, renderer = new T3.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(1.5, devicePixelRatio || 1)); renderer.debug.checkShaderErrors = false; // that check makes the page wait for every material
  renderer.shadowMap.enabled = true; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.type = T3.PCFSoftShadowMap;
  renderer.toneMapping = T3.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.35;
  const scene = new T3.Scene(), cam = new T3.PerspectiveCamera(34, 1, .03, 200);
  const load = u => { const t = new T3.Texture(); grab(u).then(b => { const i = new Image(); i.src = URL.createObjectURL(b); return i.decode().then(() => { t.image = i; t.needsUpdate = true; }); }).catch(() => {}); return t; };
  const tex = u => { const t = load(CDN + u); t.colorSpace = T3.SRGBColorSpace; t.anisotropy = 8; return t; };
  const add = { transparent: true, depthWrite: false, blending: T3.CustomBlending, blendSrc: T3.SrcAlphaFactor, blendDst: T3.OneFactor, blendSrcAlpha: T3.ZeroFactor, blendDstAlpha: T3.OneFactor };
  const dc = document.createElement('canvas'); dc.width = dc.height = 32; { const q = dc.getContext('2d'), gr = q.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, '#fff'); gr.addColorStop(.35, '#fffc'); gr.addColorStop(1, '#fff0'); q.fillStyle = gr; q.fillRect(0, 0, 32, 32); }
  const dot = new T3.CanvasTexture(dc);

  const jobs = [], later = f => jobs.push(f); // heavy uploads take turns, one per frame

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
  // start with a light map, then swap in a sharper one, decoded and scaled to 4K off the main thread so nothing freezes
  if (innerWidth >= 900 && renderer.capabilities.maxTextureSize >= 8192) for (const [k, f] of [['day', '0/04/Solarsystemscope_texture_8k_earth_daymap.jpg'], ['night', 'b/b3/Solarsystemscope_texture_8k_earth_nightmap.jpg']])
    grab('https://upload.wikimedia.org/wikipedia/commons/' + f).then(b => createImageBitmap(b, { resizeWidth: 4096, resizeHeight: 2048, resizeQuality: 'high', imageOrientation: 'flipY' })).then(b => { const t = new T3.Texture(b); t.flipY = false; t.colorSpace = T3.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true; later(() => { renderer.initTexture(t); const old = uni[k].value; uni[k].value = t; old.dispose(); }); }).catch(() => {});
  const earth = new T3.Mesh(new T3.SphereGeometry(R, 96, 64), new T3.ShaderMaterial({ uniforms: uni, vertexShader: vs, fragmentShader: `
    uniform sampler2D day,night;uniform vec3 sun,stage;uniform float beat;varying vec2 u;varying vec3 w,e;
    void main(){vec3 N=normalize(w);float l=smoothstep(-.35,.85,dot(N,sun));vec3 D=texture2D(day,u).rgb,K=texture2D(night,u).rgb;
    vec3 c=D*(l*1.9+.13)*vec3(.9,1.,1.15)+K*vec3(1.5,1.15,.75)*(1.-l)*1.3;
    float f=pow(1.-max(dot(N,e),0.),3.);c+=vec3(.12,.38,1.)*f*(.45+l*1.3);
    float g=max(dot(N,stage),0.);c+=vec3(1.,.13,.1)*pow(g,46.)*(.3+beat*.7);
    gl_FragColor=vec4(c,1.);#include <colorspace_fragment>
    }`.replace('#include', '\n#include') }));
  earth.quaternion.setFromRotationMatrix(rot); scene.add(earth);
  const clouds = new T3.Mesh(new T3.SphereGeometry(R * 1.012, 96, 64), new T3.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...uni, map: { value: load('https://cdn.jsdelivr.net/gh/mrdoob/three.js@r170/examples/textures/planets/earth_clouds_1024.png') } }, vertexShader: vs,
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
  const wash = lamp(0xff2a1a, 3, 0, 1.2, .75, 3.4), rimL = lamp(0x3f6dff, 1.6, -.9, .8, Z - .1, 2), rimR = lamp(0xffa040, 1.6, .9, .8, Z - .1, 2), front = lamp(0xffe6cc, .5, 0, .85, .7, 1.8);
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
  // everything stands on something: the decks run down into the ground, speakers sit on plinths, towers have feet
  const deck = new T3.MeshStandardMaterial({ color: 0x1b1a21, roughness: .4, metalness: .15 }), LOW = -.42, slab = (w, dp, x, z, top = .115) => box(w, top - LOW, dp, x, (top + LOW) / 2, z, black);
  slab(2.1, .7, 0, Z); box(2.12, .02, .72, 0, .125, Z, deck); slab(.34, .6, 0, Z + .6); box(.35, .0205, .61, 0, .125, Z + .6, deck); slab(.6, .3, 0, Z + .98); box(.61, .021, .31, 0, .125, Z + .98, deck);
  for (let i = 0; i < 15; i++) { const x = -1.02 + i * .1457; if (Math.abs(x) > .19) box(.007, .5, .006, x, -.14, Z + .353, metal); } box(2.1, .008, .006, 0, .02, Z + .353, metal); // scaffold showing through the front skirt
  const glow = c => new T3.MeshBasicMaterial({ color: c, toneMapped: false }), edge = glow(0xff3020);
  box(2.12, .01, .008, 0, .108, Z + .362, edge); box(.008, .01, .47, -.176, .108, Z + .6, edge); box(.008, .01, .47, .176, .108, Z + .6, edge); box(.61, .01, .008, 0, .108, Z + 1.137, edge);
  { const sh = new T3.Shape(); sh.moveTo(0, 0); sh.lineTo(.075, 0); sh.lineTo(.075, .016); sh.lineTo(.03, .05); sh.lineTo(0, .05); const wedge = new T3.ExtrudeGeometry(sh, { depth: .11, bevelEnabled: false }); wedge.translate(0, 0, -.055); wedge.rotateY(Math.PI / 2); // floor monitors, tilted up at the performers
    const wm = new T3.MeshStandardMaterial({ color: 0x15151b, roughness: .6 }); for (const x of [-.74, -.38, .38, .74]) { const w = new T3.Mesh(wedge, wm); w.position.set(x, .135, Z + .345); w.castShadow = true; gig.add(w); } }
  box(.5, .11, .16, -.62, .19, Z - .1, black); box(.5, .006, .006, -.62, .236, Z - .017, edge); for (let i = 0; i < 3; i++) box(.1, .012, .09, -.76 + i * .14, .252, Z - .1, metal); // DJ riser
  for (const q of [-1, 1]) {
    for (const z of [Z - .3, Z + .32]) truss(new V(q * 1.09, LOW, z), new V(q * 1.09, 1.5, z), .06), box(.12, .03, .12, q * 1.09, drop(1.09, z) + .03, z, metal);
    truss(new V(q * 1.09, 1.5, Z - .3), new V(q * 1.09, 1.5, Z + .32));
    for (let i = 0; i < 8; i++) box(.2, .062, .13, q * 1.22, 1.3 - i * .068, Z + .3 + i * i * .0016, black, -q * .15); // hanging line arrays
    slab(.27, .24, q * 1.26, Z + .32, -.01); for (let i = 0; i < 3; i++) box(.2, .11, .16, q * 1.26, .05 + i * .115, Z + .32, black, -q * .1);
    truss(new V(q * 1.42, drop(1.42, Z), Z + .1), new V(q * 1.42, 1.02, Z + .1)); truss(new V(q * 2.02, drop(2.02, Z), Z + .1), new V(q * 2.02, 1.02, Z + .1)); truss(new V(q * 1.42, 1.02, Z + .1), new V(q * 2.02, 1.02, Z + .1));
    const y = drop(1.25, 1.0); truss(new V(q * 1.25, y, 1), new V(q * 1.25, .72, 1), .05); for (let i = 0; i < 5; i++) box(.11, .045, .09, q * 1.25, .66 - i * .05, 1.06, black); // delay towers
  }
  truss(new V(-1.09, 1.5, Z + .32), new V(1.09, 1.5, Z + .32), .07); truss(new V(-1.09, 1.5, Z - .3), new V(1.09, 1.5, Z - .3), .07); truss(new V(-1.09, 1.5, Z), new V(1.09, 1.5, Z), .05);
  { const y = drop(0, 1.45); box(.34, .13, .2, 0, y + .06, 1.45, black); for (const q of [-1, 1]) truss(new V(q * .19, y, 1.45), new V(q * .19, y + .3, 1.45), .025); box(.42, .012, .24, 0, y + .3, 1.45, black); box(.26, .004, .1, 0, y + .128, 1.4, glow(0x6f9dff)); } // mixing desk
  for (let i = 0; i < 26; i++) { const x = -1.3 + i * .104; if (Math.abs(x) > .34) box(.098, .06, .01, x, drop(x, Z + .52) + .04, Z + .52, metal); } // front barrier
  const lampM = [glow(0xffe2c0), glow(0xff5a48), glow(0x7fa4ff)]; for (let i = 0; i < 15; i++) box(.045, .05, .045, -.95 + i * .1357, 1.44, Z + .32, black), box(.032, .008, .032, -.95 + i * .1357, 1.41, Z + .32, lampM[i % 3]);

  /* the big screen: a hole through to the video, or our own artwork when no video is running */
  const led = document.createElement('canvas'); led.width = 1024; led.height = 576; const lx = led.getContext('2d', { willReadFrequently: true }); // kept in main memory, which makes sending it to the graphics card cheap
  const ledT = new T3.CanvasTexture(led); ledT.colorSpace = T3.SRGBColorSpace; ledT.generateMipmaps = false; ledT.minFilter = T3.LinearFilter;
  const SW = 1.84, SH = SW * 9 / 16, SY = .9, SZ = Z - .22, art = new T3.MeshBasicMaterial({ map: ledT, toneMapped: false }), screenG = new T3.PlaneGeometry(SW, SH);
  box(SW + .05, SH + .05, .03, 0, SY, SZ - .02, black);
  { const top = SY - SH / 2 - .022, h = top - .135; box(SW + .05, h, .1, 0, .135 + h / 2, SZ - .02, black); for (let i = 0; i < 13; i++) box(.004, h, .004, -.9 + i * .15, .135 + h / 2, SZ + .032, metal); box(SW + .05, .007, .007, 0, top, SZ + .032, edge); // the wall the screen stands on
    for (const q of [-1, 1]) { strut(new V(q * .8, SY + .3, SZ - .04), new V(q * .8, .13, SZ - .125), .018); truss(new V(q * .965, .13, SZ - .03), new V(q * .965, 1.5, SZ - .03), .04); } }
  const wall = new T3.Mesh(screenG, art), hole = new T3.Mesh(screenG, new T3.ShaderMaterial({ blending: T3.NoBlending, vertexShader: 'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'void main(){gl_FragColor=vec4(0.);}' }));
  wall.position.set(0, SY, SZ); hole.position.copy(wall.position); hole.visible = false; hole.renderOrder = wall.renderOrder = -1; gig.add(wall, hole);
  for (const q of [-1, 1]) { const m = new T3.Mesh(new T3.PlaneGeometry(.54, .304), art); m.position.set(q * 1.72, .82, Z + .14); m.rotation.y = -q * .16; gig.add(m); box(.57, .334, .02, q * 1.72, .82, Z + .125, black, -q * .16); }
  const F = '"Anek Devanagari",sans-serif';
  const drawLed = (t, L, b) => {
    lx.setTransform(4 / 3, 0, 0, 4 / 3, 0, 0); // set every time: a browser may reset the canvas behind our back, which once left the picture in a corner
    const step = Math.floor(t / 3.2) % 3, inv = step === 1;
    lx.fillStyle = inv ? '#fff4e6' : '#b80f16'; lx.fillRect(0, 0, 768, 432);
    lx.fillStyle = inv ? '#f3dfc6' : '#7d080d'; for (let i = 0; i < 24; i++) { const h = 12 + L[i] * 170; lx.fillRect(i * 32 + 3, 432 - h, 26, h); }
    lx.textAlign = 'center'; lx.textBaseline = 'middle'; lx.fillStyle = inv ? '#120606' : '#fff4e6';
    lx.save(); lx.translate(384, 220); const k = 1 + b * .1; lx.scale(k, k);
    if (step === 2) { lx.font = '800 300px ' + F; lx.fillText('TBSM', 0, -18); lx.font = '700 58px ' + F; lx.fillText('तेरा भाई सीधे मौत', 0, 150); } else if (step === 1) { lx.scale(1.85, 1.85); lx.translate(-92, -74); SM.draw(lx, still ? 1 : Math.min(1, (t % 3.2) / 1.9), '#120606', '#c4161c'); }
    else { lx.font = '800 190px ' + F; lx.fillText('SEEDHE', 0, -72); lx.fillText('MAUT', 0, 98); }
    lx.restore(); ledT.needsUpdate = true;
  };

  for (const [m, list] of boxes) { const im = new T3.InstancedMesh(unit, m, list.length); list.forEach((x, i) => im.setMatrixAt(i, x)); im.frustumCulled = false; im.receiveShadow = m === deck; gig.add(im); }

  /* Calm and Encore ABJ */
  // Two rigged figures (assets/*.glb, generated from CC0 MakeHuman data). Recorded dance steps move the body; the arms are
  // solved on top of that every frame, so the mic really is at the mouth and the free hand works the crowd.
  const K = .135, FLOOR = .1355, mcs = [], up1 = new V(0, 1, 0);
  const spot = new T3.SpotLight(0xfff6ec, 2.9, 0, .42, .7, 0); spot.position.set(.25, 1.75, 1.25); spot.target.position.set(0, .2, Z + .32); spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); spot.shadow.camera.near = .6; spot.shadow.camera.far = 3.2; spot.shadow.bias = -.0006; spot.shadow.normalBias = .004; spot.shadow.radius = 5; gig.add(spot, spot.target);
  const blobT = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, '#000e'); g.addColorStop(.45, '#0009'); g.addColorStop(1, '#0000'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new T3.CanvasTexture(c); })(), blobG = new T3.PlaneGeometry(1, 1); blobG.rotateX(-Math.PI / 2);
  const rim = m => { m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', 'float rf=pow(1.-abs(dot(normalize(vViewPosition),normal)),3.4);outgoingLight+=mix(vec3(1.,.28,.14),vec3(.35,.5,1.),step(0.,-normal.x))*rf*.55;\n#include <opaque_fragment>'); }; };
  const qa = new T3.Quaternion(), qb = new T3.Quaternion(), v1 = new V(), v2 = new V(), wp = (o, v = new V()) => v.setFromMatrixPosition(o.matrixWorld);
  const turn = (b, q) => { b.parent.getWorldQuaternion(qa); b.getWorldQuaternion(qb); b.quaternion.copy(qa.invert().multiply(q).multiply(qb)); b.updateMatrixWorld(true); }; // rotate a bone by q, given in world space
  const point = (b, child, to) => { v1.copy(wp(child)).sub(wp(b)).normalize(); v2.copy(to).sub(wp(b)).normalize(); turn(b, new T3.Quaternion().setFromUnitVectors(v1, v2)); };
  const reach = (A, to, pole) => { // two-bone arm: shoulder, elbow, wrist
    A[0].quaternion.copy(A.q0); A[1].quaternion.copy(A.q1); A[2].quaternion.copy(A.q2); A[0].updateMatrixWorld(true);
    const S = wp(A[0]), a = S.distanceTo(wp(A[1])), b = wp(A[1]).distanceTo(wp(A[2])), dir = to.clone().sub(S), len = Math.min(dir.length(), (a + b) * .995); dir.normalize();
    const x = (a * a - b * b + len * len) / (2 * len), y = Math.sqrt(Math.max(0, a * a - x * x)), side = pole.clone().addScaledVector(dir, -pole.dot(dir)).normalize();
    point(A[0], A[1], S.clone().addScaledVector(dir, x).addScaledVector(side, y)); point(A[1], A[2], S.clone().addScaledVector(dir, len));
  };
  const micM = new T3.MeshStandardMaterial({ color: 0x08080a, roughness: .35, metalness: .5 }), grille = new T3.MeshStandardMaterial({ color: 0x8b8b95, roughness: .4, metalness: .8 });
  let cast = false; lib.gltf().then(async ({ GLTFLoader }) => {
    const get = async n => { for (const u of [`assets/${n}.glb`, `assets/${n}.glb`, `https://garvvchaudhary.github.io/SM_Fansite/assets/${n}.glb`]) try { return await new GLTFLoader().loadAsync(u); } catch {} throw new Error(n + ' did not load'); };
    await Promise.all([['encore', -.21, .2, 0], ['calm', .21, -.2, 1]].map(async ([n, x, face, clip]) => {
      const G = await get(n), g = G.scene, bones = {}, small = []; g.traverse(o => { if (o.isBone) bones[o.name] = o; if (o.isMesh) { o.frustumCulled = false; o.castShadow = !/Eyes|Mouth|Teeth|brow|details/i.test(o.material.name); o.receiveShadow = false; if (/Teeth|Mouth|details|Eyebrows|Eyes|ring|chains|pendant|watch/i.test(o.material.name)) small.push(o); rim(o.material); if (o.material.map) o.material.map.anisotropy = 8; } });
      const root = new T3.Group(); root.add(g); root.scale.setScalar(K); root.position.set(x, FLOOR, Z + .34); gig.add(root); root.visible = false; root.updateMatrixWorld(true);
      const A = s => { const a = ['Arm', 'ForeArm', 'Hand'].map(p => bones[s + p]); a.q0 = a[0].quaternion.clone(); a.q1 = a[1].quaternion.clone(); a.q2 = a[2].quaternion.clone(); return a; }, R1 = A('Right'), L1 = A('Left');
      const fwd = new V(0, 0, 1).applyQuaternion(root.getWorldQuaternion(new T3.Quaternion())), upW = new V(0, 1, 0).applyQuaternion(root.getWorldQuaternion(new T3.Quaternion()));
      // curl the fingers once: a full fist round the mic, a loose open hand on the other side
      for (const [s, amt] of [['Right', 1.25], ['Left', .28]]) { const axis = wp(bones[s + 'HandPinky1']).sub(wp(bones[s + 'HandIndex1'])).normalize();
        for (const f of ['Index', 'Middle', 'Ring', 'Pinky']) for (const j of [1, 2, 3]) { const b = bones[s + 'Hand' + f + j], d = wp(bones[s + 'Hand' + f + (j + 1)]).sub(wp(b)).normalize(), t = new T3.Quaternion().setFromAxisAngle(axis, amt * (j === 1 ? .9 : 1)), want = d.clone().applyQuaternion(t); if (want.clone().sub(d).dot(upW) > 0) t.invert(); turn(b, t); } }
      const eyes = wp(bones.LeftEye).add(wp(bones.RightEye)).multiplyScalar(.5), mouth = bones.Head.worldToLocal(eyes.clone().addScaledVector(upW, -.068 * K).addScaledVector(fwd, .022 * K)), jaw0 = bones.Jaw?.quaternion.clone();
      const mix = new T3.AnimationMixer(g), keep = c => { c.tracks = c.tracks.filter(t => !/Hand|Arm\.|Jaw|Eye/.test(t.name)); return c; }, act = mix.clipAction(keep(G.animations[clip])); act.play(); act.time = clip * .3;
      const mic = new T3.Group(), stick = new T3.Mesh(new T3.CylinderGeometry(.017, .012, .17, 16), micM), ballM = new T3.Mesh(new T3.SphereGeometry(.027, 18, 14), grille), band = new T3.Mesh(new T3.CylinderGeometry(.0275, .0275, .007, 18), new T3.MeshBasicMaterial({ color: clip ? 0xf6c21c : 0xff3020 })); ballM.position.y = .105; band.position.y = .098; mic.add(stick, ballM, band); mic.scale.setScalar(K); gig.add(mic); stick.castShadow = true;
      const blob = new T3.Mesh(blobG, new T3.MeshBasicMaterial({ map: blobT, transparent: true, depthWrite: false, toneMapped: false })); blob.renderOrder = 2; blob.scale.set(.15, 1, .11); gig.add(blob); mic.visible = blob.visible = false;
      const feet = ['LeftToeBase', 'RightToeBase', 'LeftFoot', 'RightFoot'].map(b => bones[b]), sole = Math.min(...feet.slice(0, 2).map(b => gig.worldToLocal(wp(b)).y)) - FLOOR;
      await renderer.compileAsync(root, cam, scene).catch(() => {}); root.visible = mic.visible = blob.visible = true; mcs.push({ small, root, bones, R1, L1, mouth, jaw0, mix, act, mic, blob, feet, sole, x, face, i: clip });
    })); mcs.sort((a, b) => a.i - b.i);
  }).catch(e => console.warn('Performers: ' + e.message)).finally(() => later(() => { cast = true; }));
  let turnTaking = 0;
  function perform(dt, ht, beat, L, on) {
    if (Math.floor(ht / 7) % 2 !== turnTaking) turnTaking ^= 1; // they trade verses, and the one not rapping hypes the crowd
    for (const p of mcs) {
      const { root, bones, i } = p, lead = i === turnTaking; p.lead = (p.lead ?? 1) + ((lead ? 1 : 0) - (p.lead ?? 1)) * Math.min(1, dt * 2.5); const k = p.lead;
      p.act.timeScale = (still ? .15 : 1) * (on ? .95 : .55); if (p.s1) { bones.Spine1.quaternion.copy(p.s1); bones.Head.quaternion.copy(p.h1); } p.mix.update(dt); p.s1 = bones.Spine1.quaternion.clone(); p.h1 = bones.Head.quaternion.clone(); // lean from the recorded pose each time, never from last frame's lean
      root.position.set(p.x + Math.sin(ht * .42 + i * 2.6) * .06, FLOOR, Z + .33 + Math.sin(ht * .31 + i * 2) * .035 + k * .03); root.rotation.y = p.face + Math.sin(ht * .5 + i * 2) * .3; root.updateMatrixWorld(true);
      const low = Math.min(...p.feet.slice(0, 2).map(b => gig.worldToLocal(wp(b, v1)).y)) - p.sole; root.position.y += FLOOR - low; root.updateMatrixWorld(true); // whichever foot is down stays exactly on the deck
      const Q = root.getWorldQuaternion(new T3.Quaternion()), X = new V(1, 0, 0).applyQuaternion(Q), Y = new V(0, 1, 0).applyQuaternion(Q), F = new V(0, 0, 1).applyQuaternion(Q);
      turn(bones.Spine1, new T3.Quaternion().setFromAxisAngle(X, .06 + beat * .1)); turn(bones.Head, new T3.Quaternion().setFromAxisAngle(X, .03 + Math.sin(ht * 6.3) * .07 * (.4 + beat)));
      if (p.jaw0) { bones.Jaw.quaternion.copy(p.jaw0); bones.Jaw.updateMatrixWorld(true); turn(bones.Jaw, new T3.Quaternion().setFromAxisAngle(X, k * Math.min(.24, .03 + L[9] * .3 + L[14] * .15))); }
      const hf = F.clone().applyQuaternion(new T3.Quaternion().setFromAxisAngle(Y, 0)), m = bones.Head.localToWorld(p.mouth.clone()), S = K, down = Y.clone().multiplyScalar(-.62).addScaledVector(X, -.38).addScaledVector(hf, .68).normalize();
      const headAt = m.clone().addScaledVector(hf, (.045 + (1 - k) * .1) * S).addScaledVector(Y, -(1 - k) * .16 * S), grip = headAt.clone().addScaledVector(down, .135 * S);
      reach(p.R1, grip.clone().addScaledVector(X, -.035 * S).addScaledVector(Y, -.075 * S).addScaledVector(F, -.02 * S), Y.clone().multiplyScalar(-1).addScaledVector(X, -.75)); point(p.R1[2], bones.RightHandMiddle1, grip.clone().addScaledVector(Y, .01 * S));
      const palm = wp(bones.RightHandMiddle1).add(wp(bones.RightHandMiddle3)).add(wp(bones.RightHandThumb2)).multiplyScalar(1 / 3), dirM = headAt.clone().sub(palm).normalize();
      p.mic.position.copy(gig.worldToLocal(palm.clone().addScaledVector(dirM, .02 * S))); p.mic.quaternion.setFromUnitVectors(up1, dirM.applyQuaternion(gig.getWorldQuaternion(new T3.Quaternion()).invert()));
      const w = Math.sin(ht * 4.2 + i), c = wp(bones.LeftArm), talk = c.clone().addScaledVector(X, (.2 + Math.sin(ht * 1.7) * .1) * S).addScaledVector(Y, (-.12 + w * .11) * S).addScaledVector(F, (.4 + Math.sin(ht * 2.3) * .05) * S), hype = c.clone().addScaledVector(X, (.16 + w * .09) * S).addScaledVector(Y, (.42 + Math.max(0, w) * .06) * S).addScaledVector(F, .12 * S);
      reach(p.L1, hype.lerp(talk, k), X.clone().addScaledVector(Y, -.7)); point(p.L1[2], bones.LeftHandMiddle1, wp(p.L1[2]).addScaledVector(Y, 1).addScaledVector(F, .7 * k + .15));
      p.blob.position.set(root.position.x, FLOOR + .001, root.position.z);
    }
  }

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
  const join = parts => { const P = [], Nn = [], C = []; for (const [g0, c, m] of parts) { const g = (g0.index ? g0.toNonIndexed() : g0.clone()).applyMatrix4(m), q = new Color(c); P.push(...g.attributes.position.array); Nn.push(...g.attributes.normal.array); for (let i = 0; i < g.attributes.position.count; i++) C.push(q.r, q.g, q.b); } const g = new T3.BufferGeometry(); [['position', P], ['normal', Nn], ['color', C]].forEach(([k, a]) => g.setAttribute(k, new T3.Float32BufferAttribute(a, 3))); return g; };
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
  // people the camera passes close to are fully modelled; everyone further back is a simpler shape that looks the same at that size
  const lite = [[new T3.CylinderGeometry(.0135, .0125, .05, 6, 1, true), 0xffffff, T(0, .056, 0, 0, 0, 1.1, 1, .8)], [new T3.CylinderGeometry(.0115, .009, .042, 4, 1, true), 0x55555f, T(0, .021, 0)], [new T3.OctahedronGeometry(.0105, 1), 0x7a5a4a, T(0, .0925, 0)]], liteLimb = ([, c, m]) => [new T3.CylinderGeometry(.0036, .0036, .036, 3, 1, true), c, m];
  const close = ([x, z]) => [[-.42, .5], [-.1, 1.06], [.3, 1.5], [.62, 1.9], [0, SZ + 2.37]].some(([a, b]) => Math.hypot(x - a, z - b) < .32), nearby = spots.filter(close), rest = spots.filter(s => !close(s));
  [...poses.map((ps, k) => [ps, k, nearby, body]), ...poses.map((ps, k) => [ps.map(liteLimb), k, rest, lite])].forEach(([ps, k, from, base]) => { const mine = from.filter((_, i) => i % 4 === k); if (!mine.length) return; const g = join([...base, ...ps]), ap = new Float32Array(mine.length); g.setAttribute('aP', new T3.InstancedBufferAttribute(ap, 1)); const im = new T3.InstancedMesh(g, crowdM, mine.length); im.frustumCulled = false;
    mine.forEach(([x, z], i) => { ap[i] = Math.random() * 6.3; O.position.set(x, drop(x, z) + .016, z); O.rotation.set(z / R, Math.atan2(x, z - Z) + (Math.random() - .5) * .5, -x / R); O.scale.setScalar(.92 + Math.random() * .3); O.updateMatrix(); im.setMatrixAt(i, O.matrix); im.setColorAt(i, cols[Math.random() * cols.length | 0]); }); gig.add(im); });
  const ph = spots.filter((_, i) => i % 7 === 0), pg = new T3.BufferGeometry(); pg.setAttribute('position', new T3.Float32BufferAttribute(ph.flatMap(([x, z]) => [x + .017, drop(x, z) + .145, z]), 3));
  const phones = new T3.Points(pg, new T3.PointsMaterial({ ...add, map: dot, color: 0xdfe9ff, size: .038 })); phones.renderOrder = 3; gig.add(phones);

  /* TBSM flags held up over the crowd */
  const flagC = (bg, ink) => { const c = document.createElement('canvas'); c.width = 768; c.height = 384; const x = c.getContext('2d'); x.fillStyle = bg; x.fillRect(0, 0, 768, 384); x.fillStyle = ink; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '800 270px ' + F; x.fillText('TBSM', 384, 212); const t = new T3.CanvasTexture(c); t.colorSpace = T3.SRGBColorSpace; t.anisotropy = 8; return t; };
  const flags = [[-.8, .4, '#fff4e6', '#120606'], [.74, .62, '#c4161c', '#fff4e6'], [-1.12, .86, '#c4161c', '#fff4e6'], [.86, 1.2, '#fff4e6', '#c4161c']].map(([x, z, bg, ink], i) => { const g = new T3.Group(), y = drop(x, z), geo = new T3.PlaneGeometry(.3, .15, 14, 1); geo.translate(.15, 0, 0); const ft = flagC(bg, ink), f = new T3.Mesh(geo, new T3.MeshLambertMaterial({ map: ft, emissive: 0xffffff, emissiveMap: ft, emissiveIntensity: .45, side: T3.DoubleSide })), pole = new T3.Mesh(new T3.CylinderGeometry(.004, .004, .36, 6), metal); f.position.y = .1; g.add(f, pole); g.position.set(x, y + .24, z); g.userData = { f, i, p0: geo.attributes.position.array.slice() }; gig.add(g); return g; });
  const wave = t => flags.forEach(g => { const { f, i, p0 } = g.userData, p = f.geometry.attributes.position; for (let k = 0; k < p.count; k++) { const x = p0[k * 3]; p.setZ(k, Math.sin(x * 26 - t * 6 + i * 2) * x * .11); p.setY(k, p0[k * 3 + 1] - x * x * .25); } p.needsUpdate = true; g.rotation.set(0, .1 * Math.sin(t + i), Math.sin(t * 1.9 + i * 1.7) * .22); });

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
  await Promise.all(['800 100px ', '600 40px '].map(f => fontsReady.then(() => document.fonts.load(f + '"Anek Devanagari"', 'Aसी')).catch(() => {})));
  ORBIT.forEach((k, i) => {
    const t = TRACKS[k], c = document.createElement('canvas'); c.width = 1536; c.height = 996; const x = c.getContext('2d', { willReadFrequently: true });
    const map = new T3.CanvasTexture(c); map.colorSpace = T3.SRGBColorSpace; map.anisotropy = 8;
    const paint = img => {
      x.setTransform(1.5, 0, 0, 1.5, 0, 0); x.clearRect(0, 0, 1024, 664); x.save(); x.beginPath(); x.roundRect(2, 2, 1020, 660, 44); x.clip(); x.fillStyle = '#120606'; x.fillRect(0, 0, 1024, 664);
      if (img) { x.drawImage(img, 0, (img.height - img.width * 664 / 1024) * .5, img.width, img.width * 664 / 1024, 0, 0, 1024, 664); }
      const g = x.createLinearGradient(0, 330, 0, 664); g.addColorStop(0, '#12060600'); g.addColorStop(.75, '#120606e8'); x.fillStyle = g; x.fillRect(0, 0, 1024, 664);
      x.fillStyle = '#fff4e6'; x.textBaseline = 'alphabetic'; let s = 150; do { x.font = `800 ${s}px ${F}`; s -= 6; } while (x.measureText(t.t).width > 940);
      x.fillText(t.t, 42, 570); x.font = `600 38px ${F}`; let a = `${t.a}, ${t.y}`; x.fillText(a, 46, 626, 930); x.restore(); x.strokeStyle = '#9fc0ff'; x.lineWidth = 5; x.beginPath(); x.roundRect(4, 4, 1016, 656, 42); x.stroke(); map.needsUpdate = true;
    };
    paint(); const img = new Image(); img.crossOrigin = 'anonymous'; grab(t.c.replace('600x600', '1500x1500')).then(b => { img.src = URL.createObjectURL(b); return img.decode(); }).then(() => later(() => { paint(img); renderer.initTexture(map); })).catch(() => {});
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
    eye = new T3.CatmullRomCurve3([W(-.42, .3, .5 + (wide - 1) * .5), W(-.1, .42, 1.06 * wide), W(.62, .62, 1.9 * wide), W(1.5, 1.7, 4.3), W(1.6, 3.6, 8.4), new V(0, dist * .25, dist)], false, 'centripetal');
    aim = new T3.CatmullRomCurve3([W(.05, .33, Z + .3), W(.02, .5, Z + .1), W(0, .42, Z + .1), W(0, .1, 0), new V(0, 1.6, 0), new V(0, a > .75 ? .8 : .7, 0)], false, 'centripetal');
    const back = Math.max(1.75, SW * 1.12 / (2 * Math.tan(17 * Math.PI / 180) * a)); watch = [W(0, .3 + (back - 1.75) * .1, SZ + back + .62), W(0, .7, SZ)];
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
    const live = !tv.hidden && Music.mode === 'yt' && Music.wanted && open; hole.visible = live; wall.material = art; wall.visible = !live; tv.style.visibility = live ? '' : 'hidden'; if (!live) return;
    const cw = canvas.clientWidth, ch = canvas.clientHeight, q = []; for (const c of corner) { cv.copy(c).applyMatrix4(hole.matrixWorld).applyMatrix4(cam.matrixWorldInverse); if (cv.z > -.03) return; cv.applyMatrix4(cam.projectionMatrix); q.push([(cv.x + 1) / 2 * cw, (1 - cv.y) / 2 * ch]); }
    const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q, ax = x1 - x2, bx = x3 - x2, sx = x0 - x1 + x2 - x3, ay = y1 - y2, by = y3 - y2, sy = y0 - y1 + y2 - y3, D = ax * by - bx * ay, g = (sx * by - bx * sy) / D, h = (ax * sy - sx * ay) / D;
    tv.style.transform = `matrix3d(${[(x1 - x0 + g * x1) / 1280, (y1 - y0 + g * y1) / 1280, 0, g / 1280, (x3 - x0 + h * x3) / 720, (y3 - y0 + h * y3) / 720, 0, h / 720, 0, 0, 1, 0, x0, y0, 0, 1].map(v => v.toFixed(9)).join()})`;
    canvas.style.pointerEvents = path.w > .97 ? 'none' : ''; // in the crowd view, clicks reach the video itself
  }

  let seen = false, last = 0, time = 0, beat = 0, avg = .3, cool = 0, fr = 0, ema = .016, tuned = 0, ledAt = 0, open = false, since = 0, idle = 0;
  new IntersectionObserver(es => { seen = es.at(-1).isIntersecting; }, { rootMargin: '-24px 0px' }).observe(canvas); // a sliver behind the player bar doesn't count
  const up = new V(0, 1, 0), tmp = new V();
  function frame(ts) {
    requestAnimationFrame(frame); const real = (ts - last) / 1000 || 0, dt = Math.min(.05, real); last = ts; if (!seen) { if (++idle % 8 === 0) jobs.shift()?.(); return; } // keeps loading quietly while you are still on the page before
    // the drone waits for the performers and the big pictures, so nothing loads in the middle of its flight
    if (!open && ((cast && !jobs.length && fr > 20) || (since += Math.min(real, .5)) > 9)) { open = true; ema = .012; tuned = fr; canvas.classList.add('open'); }
    time += dt; fr++; shoot(open ? Math.min(.1, real) : 0);
    if (open && dt > 0 && real < .4) { ema += (dt - ema) * .05; if (ema > .024 && fr - tuned > 40 && renderer.getPixelRatio() > 1) { renderer.setPixelRatio(Math.max(1, renderer.getPixelRatio() * .8)); size(); tuned = fr; ema = .016; } } // slow GPU: trade sharpness for smoothness
    const L = Music.levels, on = Music.playing, raw = on ? Music.bass() : .12 + .1 * Math.max(0, Math.sin(time * 4)), slow = still ? .15 : 1;
    beat += (raw - beat) * .4; avg += (raw - avg) * .02; cool -= dt;
    if (on && !still && raw > avg * 1.22 && cool < 0) { fire(); cool = 1.6; }
    uni.beat.value = beat;
    if (drag === null) { vel += ((over ? .02 : .13) * slow - vel) * .035; ring.rotation.y += vel * dt; }
    clouds.rotateOnWorldAxis(up, dt * .006 * slow); stars.rotation.y += dt * .004 * slow;
    if (time - ledAt > .06 || !ledT.version) { ledAt = time; drawLed(time, L, beat); }
    wash.intensity = 1.6 + beat * 5; rimL.intensity = 1 + beat * 3; rimR.intensity = 1 + beat * 3; const ht = time * slow;
    perform(dt, ht, beat, L, on);
    beams.forEach(b => { const { u, i } = b.userData, q = Math.sin(ht * (.7 + (i % 4) * .13) + i * .9); b.rotation.set(u ? Math.PI - .25 + q * .25 : -.6 + q * .2, 0, u ? (i - 7.5) * .06 + q * .3 : q * .4); b.material.uniforms.a.value = (u ? .34 : .13) + beat * (u ? .6 : .3); });
    haze.forEach((h, i) => { h.position.x = h.userData.x + Math.sin(ht * .11 + i) * .18; h.material.rotation += dt * .03 * (i % 2 ? 1 : -1); h.material.opacity = .07 + beat * .12; });
    burn = Math.max(0, burn - dt * 1.25); fu.t.value = time; fu.a.value = Math.min(1, burn * 1.6); flames.forEach(f => { f.visible = burn > .01; }); flameLamp.intensity = burn * 5;
    wave(ht); cu.uT.value = ht; cu.uB.value = beat;
    phones.material.opacity = .55 + .3 * Math.sin(time * 2 * slow);
    for (let i = 0; i < SN; i++) { const s = sv[i]; if (s.l <= 0) { sa[i * 3 + 1] = -99; continue; } s.l -= dt * 1.1; s.v.y -= dt * 1.9; sa[i * 3] += s.v.x * dt; sa[i * 3 + 1] += s.v.y * dt; sa[i * 3 + 2] += s.v.z * dt; } sGeo.attributes.position.needsUpdate = true;
    cards.forEach(c => { const act = c.k === Music.key && on, t = act ? 1.06 : c.k === over ? 1.035 : 1; tmp.setScalar(t); tmp.multiplyScalar(.35 + .65 * smooth(c.show)); if (c.show < 1) c.g.scale.copy(tmp); else c.g.scale.lerp(tmp, .12); c.front.position.y = c.back.position.y = (1 - smooth(c.show)) * -1.2; c.front.material.color.set(act || !on || c.k === over ? 0xffffff : 0xd8d8e4); });
    const far = path.p > .72 && path.w < .02; mcs.forEach(p => p.small.forEach(o => { o.visible = !far; })); renderer.shadowMap.needsUpdate = !far && fr % 3 === 0; // from orbit, teeth and jewellery are smaller than a pixel
    if (fr % 2) jobs.shift()?.(); pin(); renderer.render(scene, cam);
  }
  await renderer.compileAsync(scene, cam).catch(() => {}); // materials are built in the background before the first frame
  requestAnimationFrame(frame);
}
}
