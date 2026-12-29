// The music. Full songs play through the official YouTube player that fills the stage screen on the globe page.
// If YouTube isn't reachable (or the page was opened by double-click, where YouTube refuses to play), the
// 30-second official preview is used instead. Your own copy at audio/red.mp3 takes priority for RED.
const Music = (() => {
  const el = new Audio(); el.preload = 'none'; el.volume = .8;
  const subs = [], out = new Float32Array(32), env = {};
  let muted = false, key = MENU[0], wanted = false, from = null, own = false, yt = null, ready = false, mode = location.protocol === 'file:' ? 'el' : 'yt', state = -1, loaded = null, dead = {}, swapped = 0, run2 = 0, stuck = 0, clocked = false, lastC = 0, parking = false, base = null;
  const emit = () => subs.forEach(f => f({ key, playing: playing(), mode, muted }));
  const playing = () => mode === 'yt' ? state === 1 || (state === 3 && wanted) : !el.paused;
  const modeFor = k => (k === 'red' && own) || location.protocol === 'file:' || !VIDEOS[k] || dead[k] || dead.all ? 'el' : 'yt';

  const probe = new Audio(); probe.preload = 'metadata';
  probe.onloadedmetadata = () => { own = true; if (key === 'red') { const on = playing(); halt(); mode = 'el'; loaded = null; if (on || wanted) run(); } };
  if (window.OWN_RED) probe.src = OWN_RED;

  let isReady, noReady; const whenReady = new Promise((a, b) => { isReady = a; noReady = b; }); whenReady.catch(() => {});
  const start = k => from ?? STARTS[k] ?? 0;
  function halt() { el.pause(); if (ready) yt.pauseVideo(); if (mode === 'yt') state = 2; run2 = stuck = 0; clocked = false; }
  function run() {
    const m = modeFor(key); if (m !== mode) { halt(); mode = m; loaded = null; state = -1; }
    if (mode === 'el') {
      if (!TRACKS[key].p && !(key === 'red' && own)) return ended(); // no preview exists for this one
      if (loaded !== key) { el.src = key === 'red' && own ? OWN_RED : TRACKS[key].p; loaded = key; }
      el.play().catch(() => {});
    } else if (ready) {
      if (loaded !== key) { loaded = key; swapped = Date.now(); state = 3; yt.loadVideoById({ videoId: VIDEOS[key], startSeconds: start(key) }); } else { if (from !== null) yt.seekTo(from, true); yt.playVideo(); }
    }
    if (mode === 'el' || ready) from = null; analyse(key); emit();
  }
  // Loads a passage silently and holds it on its first frame, so that play(k, at) starts it without a wait.
  let parked = '';
  function park(k, at) { if (!ready || wanted || modeFor(k) !== 'yt') return; parking = true; key = loaded = k; parked = k + at; yt.mute(); yt.loadVideoById({ videoId: VIDEOS[k], startSeconds: at }); emit(); }
  function play(k, at) {
    if (parked) { const hit = !parking && parked === (k || key) + at; parked = ''; parking = false; if (!muted) yt.unMute(); if (hit) { wanted = true; swapped = Date.now(); yt.playVideo(); return emit(); } }
    wanted = true; from = at ?? null; if (k) key = k; run(); }
  function pause() { wanted = false; halt(); emit(); }
  const toggle = () => playing() ? pause() : play();
  const mute = () => { muted = el.muted = !muted; if (ready) muted ? yt.mute() : yt.unMute(); emit(); };
  let course = 0; // where we are in Chef's Special; any other song is a detour, and the menu picks up again after it
  const ended = () => { const i = MENU.indexOf(key); if (i >= 0) course = i; course = (course + 1) % MENU.length; play(MENU[course]); };
  const fail = k => { dead[k] = 1; loaded = null; if (key === k || k === 'all') { state = -1; wanted ? run() : (mode = modeFor(key), emit()); } };

  ['play', 'pause'].forEach(n => el.addEventListener(n, emit)); el.addEventListener('ended', ended);
  if (mode === 'yt') {
    window.onYouTubeIframeAPIReady = () => {
      yt = new YT.Player('yt', { width: 1280, height: 720, videoId: VIDEOS[MENU[0]], playerVars: { playsinline: 1, rel: 0, controls: 0, disablekb: 1, iv_load_policy: 3, origin: location.origin }, events: {
        onReady: () => { ready = true; isReady(); yt.setVolume(80); if (muted) yt.mute(); if (wanted) run(); },
        onStateChange: e => { if (parking) { if (e.data === 1) { yt.pauseVideo(); yt.seekTo(+parked.slice(key.length), true); setTimeout(() => { parking = false; }, 400); } return; } if (parked) return; if (e.data === 2 && Date.now() - swapped < 1500 && wanted) return; if (e.data === -1 && clocked) return; clocked = false; state = e.data; if (state === 0) ended(); else if (state === 1) wanted = true; else if (state === 2 && mode === 'yt') wanted = false; emit(); },
        onError: () => fail(key)
      } });
    };
    const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = () => { noReady(); fail('all'); }; document.head.append(s);
    setTimeout(() => { if (!ready) { noReady(); fail('all'); } }, 12000);
  }

  // After a track change YouTube can keep reporting "not started" while the song plays, so the moving clock has the last word.
  setInterval(() => {
    if (mode !== 'yt' || !ready || parked) return; const c = yt.getCurrentTime?.() || 0, moved = c !== lastC; lastC = c; run2 = moved ? run2 + 1 : 0; stuck = moved ? 0 : stuck + 1;
    if (run2 >= 2 && state !== 1) { state = 1; wanted = clocked = true; emit(); } else if (clocked && stuck >= 4) { state = 2; clocked = wanted = false; emit(); }
  }, 400);

  // The player posts its position together with the moment it was read, which gives the song's time to the millisecond.
  addEventListener('message', e => {
    if (!ready || e.source !== yt.getIframe()?.contentWindow || typeof e.data !== 'string') return;
    try { const i = JSON.parse(e.data).info; if (i?.currentTimeLastUpdated_ && 'currentTime' in i) base = [i.currentTime, i.currentTimeLastUpdated_]; } catch {}
  });
  // null while there is no trustworthy reading: not started, stalled, or in an ad
  const clock = () => { if (mode !== 'yt') return playing() ? el.currentTime : null; const t = Date.now() / 1000; return base && !parked && state === 1 && t - base[1] < .9 ? base[0] + t - base[1] : null; };

  // YouTube doesn't expose its audio, so the visuals are drawn from the same song's preview, analysed once.
  async function analyse(k) {
    if (env[k] || !TRACKS[k].p) return; env[k] = [];
    try {
      const buf = await new OfflineAudioContext(1, 1, 22050).decodeAudioData(await (await fetch(TRACKS[k].p)).arrayBuffer());
      const x = buf.getChannelData(0), N = 1024, hop = 735, re = new Float32Array(N), im = new Float32Array(N), fr = [];
      const win = Float32Array.from({ length: N }, (_, i) => .5 - .5 * Math.cos(2 * Math.PI * i / N)), edge = Array.from({ length: 33 }, (_, i) => Math.floor(2 + Math.pow(i / 32, 1.8) * 300));
      for (let o = 0, c = 0; o + N < x.length; o += hop, c++) {
        for (let i = 0; i < N; i++) { re[i] = x[o + i] * win[i]; im[i] = 0; }
        for (let i = 1, j = 0; i < N; i++) { let b = N >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { const t = re[i]; re[i] = re[j]; re[j] = t; } }
        for (let L = 2; L <= N; L <<= 1) { const a = -2 * Math.PI / L, wr = Math.cos(a), wi = Math.sin(a); for (let i = 0; i < N; i += L) { let cr = 1, ci = 0; for (let j = 0; j < L / 2; j++) { const p = i + j, q = p + L / 2, tr = re[q] * cr - im[q] * ci, ti = re[q] * ci + im[q] * cr; re[q] = re[p] - tr; im[q] = im[p] - ti; re[p] += tr; im[p] += ti; const n = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = n; } } }
        const f = new Float32Array(32); for (let b = 0; b < 32; b++) { let s = 0; const hi = Math.max(edge[b + 1], edge[b] + 1); for (let i = edge[b]; i < hi; i++) s += Math.hypot(re[i], im[i]); f[b] = Math.log1p(s / (hi - edge[b])); } fr.push(f);
        if (c % 120 === 119) await new Promise(r => setTimeout(r));
      }
      for (let b = 0; b < 32; b++) { const v = fr.map(f => f[b]).sort((p, q) => p - q), lo = v[v.length * .2 | 0], hi = v[v.length * .97 | 0] || 1; fr.forEach(f => { f[b] = Math.min(1, Math.max(0, (f[b] - lo) / (hi - lo || 1))) ** 1.4 * .85; }); }
      env[k] = fr;
    } catch { /* the gentle pulse below covers it */ }
  }
  const now = () => mode === 'yt' ? (ready && yt.getCurrentTime?.()) || 0 : el.currentTime, dur = () => mode === 'yt' ? (ready && yt.getDuration?.()) || 0 : el.duration || 0;
  function tick(t) {
    requestAnimationFrame(tick); const on = playing(), e = env[key], f = on && e?.length ? e[Math.floor(now() * 30) % e.length] : null;
    for (let i = 0; i < 32; i++) { const v = f ? f[i] : on ? .25 + .25 * Math.sin(t / 170 + i * .9) * Math.sin(t / 310 + i) : 0; out[i] += (v - out[i]) * (v > out[i] ? .5 : .16); }
  }
  requestAnimationFrame(tick);

  // Browsers block sound until the visitor interacts, so the first tap or key press starts it.
  const go = e => {
    if (e.type === 'keydown' && ['Tab', 'Shift', 'Escape', 'Control', 'Alt', 'Meta'].includes(e.key)) return;
    off(); if (e.target.closest?.('[data-toggle],[data-k],a,#space')) return; if (wanted && !playing()) run();
  };
  const off = () => ['click', 'keydown'].forEach(n => removeEventListener(n, go, true));
  ['click', 'keydown'].forEach(n => addEventListener(n, go, true));
  analyse(MENU[0]);

  return { ready: whenReady, park, clock, play, pause, toggle, mute, get muted() { return muted; }, get wanted() { return wanted; }, levels: out, now, dur, bass: () => (out[0] + out[1] + out[2]) / 3, get key() { return key; }, get playing() { return playing(); }, get mode() { return mode; }, on: f => { subs.push(f); f({ key, playing: playing(), mode, muted }); } };
})();
