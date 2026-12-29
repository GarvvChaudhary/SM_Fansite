// The Seedhe Maut logo, split into moving parts (vector artwork from seedhemaut.com).
// Their file crops the blade at the top edge; here it is drawn out to a full tip.
const SM = {
  body: 'M86.9,55.4l-2.8-2.1c0.5-1.7-1.3-4.6-4.4-6.8c-3-2.1-6.2-3-7.7-2.1L68.3,51.4c-0.8,1.9-2.3,5.2-4.5,6.1c-2.4,1-11,0.5-26.5-8.2c-3.1-1.7-8.1-2-12.7,2.4c-4.5,4.3-8.1,12.3-9.4,20.9c-1.2,7.6-1.3,19.4,5.2,32.4c5.4,10.7-0.5,25.6-16.3,40.9c-3.2,3.1-3.3,8.3-0.2,11.5c1.6,1.6,3.7,2.5,5.8,2.5c2,0,4.1-0.8,5.7-2.3c10.7-10.4,17.8-20.9,21.1-31.3c1.1-3.5,1.8-7,2-10.4c9.3,6.7,16.5,18.8,16.5,35.9c0,4.5,3.6,8.1,8.1,8.1s8.1-3.6,8.1-8.1c0-12.6-3.6-25.1-10-35c-6.6-10.1-15.8-16.5-26.7-19.8c-6.4-13.4-3.2-25.6-0.5-30.9c18.9,9.6,29.8,9,35.8,6.6c6.2-2.5,9.8-7,11.8-11.3l0.7,0.5c0.7,0.5,1.5,0.8,2.3,0.8c1.2,0,2.4-0.5,3.1-1.6C89,59.1,88.7,56.7,86.9,55.4z',
  sword: 'M-19,-21.2L68.8,42L64.3,48.4L-10.5,-7.7Q-16.5,-12.8 -19,-21.2Z', guard: 'M69,39L61.6,49.2',
  victim: 'M172.4,82.3L172.4,82.3c-2.3-12.4-9.6-21.5-23-28.7c-7.5-4.1-16.1-5.9-21.4-5.6c-1.6-0.1-3.3,0.4-4.7,1.3c-3.8,2.4-4.8,7.5-2.4,11.2c10.5,16.2,5.6,25.1-0.9,36.1c-11,3.3-20.1,9.7-26.7,19.8c-6.5,9.9-10,22.3-10,35c0,4.5,3.6,8.1,8.1,8.1s8.1-3.6,8.1-8.1c0-16.6,6.8-28.5,15.7-35.3c1,13.4,8.9,27.7,16.7,39.7c1.6,2.4,4.2,3.7,6.8,3.7c1.5,0,3-0.4,4.4-1.3c3.8-2.4,4.9-7.5,2.4-11.2c-12.5-19.4-16.7-32.5-12.8-40c0.3-0.4,0.6-0.9,0.8-1.4l0.1-0.2c2.8-4.8,6.1-10.4,8-16.9c1.6,5.1,2,9.3,1.5,14.4c-0.2,1.8,0.4,3.5,1.5,4.9c1.1,1.4,2.7,2.2,4.5,2.4c0.2,0,0.5,0,0.7,0c3.4,0,6.3-2.6,6.6-6c1.5-14.8-6.4-29.3-13.1-39.6c7.6,5.4,14.6,13.1,15.9,20c0.7,3.5,4.1,5.9,7.7,5.3l0.1,0C170.7,89.4,173.1,85.9,172.4,82.3z',
  splash: 'M109,47.4c1.3,0.7,2.5,1.4,3.8,2.1c2.2,1.2,4.2,2.3,5,3.1c1.6,1.5,1.9,3.6,1.9,3.6c0,0,0,0,0,0l0,1l0.5-0.3c0-2.7,1.3-5.3,3.7-6.9c1.5-0.9,3.1-1.4,4.7-1.3c0.9-0.1,1.9,0,3,0l0-1.9l-0.4-5.1c-1.1-12.9-1.1-12.9-1.8-12.9c-0.7,0-0.7,0-0.3,13.5c0,1.4-0.6,2.2-1,2.3c-0.4,0.1-0.8-0.4-1.2-1.1c0-0.1-0.2-0.6-0.5-1.5c-6.4-20.2-6.5-20.2-7.2-20.1c-0.2,0-0.5,0.2-0.5,0.8c0.1,0.8,0.9,3.4,1.9,6.6c1.6,5,4.5,14.2,4.1,15.8c-0.5-0.3-1.8-2.1-3-6.2c-0.6-1.9-1.7-3.4-2.7-3.6c-0.4-0.1-0.7,0.1-0.9,0.4c-0.5,0.7,0,2.2,1.4,4.4c2.1,3.2,3.1,5.1,3,5.9c0,0.4-0.1,0.8-0.3,0.8c-0.1,0.1-0.7,0.2-2.4-1c-2.8-2-3.5-2.1-3.9-1.6c-0.8,1,2.4,3.9,3,4.4c0.3,0.3,0.3,0.5,0.4,0.5c0,0-1.2,1-9.3-3.3c-9.1-4.9-9.1-4.9-9.4-4.3C100.3,42.3,100.3,42.3,109,47.4z',
  drops: [[115.8,54.5,1.2],[113.9,39,1.5],[158.6,26.8,1.7],[141.5,21.7,1.5],[152.9,21.9,1.15],[135.6,22.2,1.1],[145.8,27.6,.9],[147.1,15.4,.9]],
  head: 'M184.9,126.5c-9.2,0-16.6,7.5-16.6,16.6c0,5.3,2.5,10.1,6.5,13.1c1.2,0.6,4.8,1.4,10.2,1.4c5.5,0,9.1-0.8,10.2-1.4c0.1-0.1,0.3-0.2,0.4-0.3l0,0c3.6-3.1,6-7.6,6-12.7C201.5,133.9,194,126.5,184.9,126.5z',
  NECK: [-73, -107], // where the head sits before the swing, relative to where it lands
  svg() {
    return `<svg viewBox="-24 -26 232 190" aria-hidden="true">
      <ellipse class="pool blood" cx="184.9" cy="156.2" rx="17.2" ry="3.5"/>
      <g class="spray blood"><path d="${this.splash}"/>${this.drops.map(d => `<circle cx="${d[0]}" cy="${d[1]}" r="${d[2]}"/>`).join('')}</g>
      <path class="victim" d="${this.victim}"/><path class="head" d="${this.head}"/>
      <g class="att"><g class="sword"><path d="${this.sword}"/><path d="${this.guard}" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round"/></g><circle cx="44.2" cy="27.3" r="16.6"/><path d="${this.body}"/></g></svg>`;
  },
  mount(el, state = 'before') { el.innerHTML = this.svg(); el.dataset.state = state; this.set(el, state); },
  set(el, state) {
    el.getAnimations({ subtree: true }).forEach(a => a.cancel()); el.dataset.state = state;
    const cut = state === 'after', q = s => el.querySelector(s);
    q('.head').style.transform = cut ? 'none' : `translate(${this.NECK[0]}px,${this.NECK[1]}px)`;
    q('.spray').style.opacity = q('.pool').style.opacity = cut ? 1 : 0;
  },
  // One swing: wind up, over the top, through the neck, head bounces away, sword returns to rest. Resolves at impact.
  slash(el, speed = 1) {
    this.set(el, 'after'); const q = s => el.querySelector(s), D = 1100 / speed, o = { duration: D, fill: 'backwards' }, [nx, ny] = this.NECK;
    const at = (x, y, r) => `translate(${x}px,${y}px) rotate(${r}deg)`;
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) return Promise.resolve();
    q('.sword').animate([{ transform: 'rotate(0)', easing: 'ease-out' }, { transform: 'rotate(-16deg)', offset: .16, easing: 'cubic-bezier(.7,0,.9,.6)' }, { transform: 'rotate(148deg)', offset: .34, easing: 'ease-out' }, { transform: 'rotate(172deg)', offset: .46, easing: 'ease-in-out' }, { transform: 'rotate(0)' }], o);
    q('.att').animate([{ transform: 'none' }, { transform: 'translateX(-3px) rotate(-3deg)', offset: .16 }, { transform: 'translateX(9px) rotate(5deg)', offset: .34 }, { transform: 'translateX(7px) rotate(4deg)', offset: .46 }, { transform: 'none' }], o);
    q('.victim').animate([{ transform: 'none', offset: 0 }, { transform: 'none', offset: .3 }, { transform: 'rotate(5deg)', offset: .42 }, { transform: 'none' }], o);
    q('.head').animate([{ transform: at(nx, ny, 0), offset: 0 }, { transform: at(nx, ny, 0), offset: .31, easing: 'cubic-bezier(.2,.6,.6,1)' }, { transform: at(-34, -132, 200), offset: .5, easing: 'cubic-bezier(.5,0,.9,.5)' }, { transform: at(-8, 0, 330), offset: .72, easing: 'ease-out' }, { transform: at(-4, -16, 345), offset: .82, easing: 'ease-in' }, { transform: at(0, 0, 360), offset: .93 }, { transform: at(0, 0, 360) }], o);
    q('.spray').animate([{ opacity: 0, transform: 'scale(.1)', offset: 0 }, { opacity: 0, transform: 'scale(.1)', offset: .3 }, { opacity: 1, transform: 'scale(1.35)', offset: .42 }, { opacity: 1, transform: 'none' }], o);
    q('.pool').animate([{ opacity: 0, transform: 'scale(0)', offset: 0 }, { opacity: 0, transform: 'scale(0)', offset: .72 }, { opacity: 1, transform: 'none' }], o);
    return new Promise(r => setTimeout(r, D * .32));
  },
  heal(el) { // rewind: the head hops back on
    this.set(el, 'before'); if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    el.querySelector('.head').animate([{ transform: 'none' }, { transform: 'translate(-34px,-132px) rotate(-200deg)', offset: .55 }, { transform: `translate(${this.NECK[0]}px,${this.NECK[1]}px) rotate(-360deg)` }], { duration: 480, easing: 'ease-in-out' });
  },
  // canvas version, used on the LED wall. t runs 0..1 through one swing.
  _p: null,
  draw(c, t, ink, blood) {
    const P = this._p ??= Object.fromEntries(['body', 'sword', 'guard', 'victim', 'splash', 'head'].map(k => [k, new Path2D(this[k])]));
    const seg = (a, b) => Math.min(1, Math.max(0, (t - a) / (b - a))), mix = (a, b, k) => a + (b - a) * k;
    const sw = t < .16 ? -16 * seg(0, .16) : t < .34 ? mix(-16, 148, seg(.16, .34) ** 2) : mix(148, 0, seg(.5, .95)), f = seg(.31, .74), hop = Math.sin(seg(.74, .92) * Math.PI) * 16;
    c.fillStyle = blood;
    if (t > .31) { const s = seg(.31, .42); c.save(); c.translate(122, 54); c.scale(s, s); c.translate(-122, -54); c.fill(P.splash); for (const d of this.drops) { c.beginPath(); c.arc(d[0], d[1], d[2] * 1.3, 0, 7); c.fill(); } c.restore(); }
    if (t > .72) { c.beginPath(); c.ellipse(184.9, 156.2, 17.2 * seg(.72, .85), 3.5, 0, 0, 7); c.fill(); }
    c.fillStyle = c.strokeStyle = ink; c.fill(P.victim);
    c.save(); c.translate(mix(this.NECK[0], 0, f), mix(this.NECK[1], 0, f * f * 1.9 - f * .9) - hop); c.translate(184.9, 142); c.rotate(f * Math.PI * 2); c.translate(-184.9, -142); c.fill(P.head); c.restore();
    c.save(); c.translate(80, 52); c.rotate(sw * Math.PI / 180); c.translate(-80, -52); c.fill(P.sword); c.lineWidth = 2.7; c.lineCap = 'round'; c.stroke(P.guard); c.restore();
    c.beginPath(); c.arc(44.2, 27.3, 16.6, 0, 7); c.fill(); c.fill(P.body);
  }
};
// tab icon: the same logo on white, so it shows on dark tab bars too
document.querySelector('link[rel=icon]').href = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-48 -72 280 280"><circle cx="92" cy="68" r="140" fill="#fff"/><g transform="translate(92 68) scale(.92) translate(-92 -68)" fill="#120606"><path d="${SM.victim}"/><path d="${SM.head}" transform="translate(${SM.NECK})"/><path d="${SM.sword}"/><path d="${SM.guard}" stroke="#120606" stroke-width="2.7"/><circle cx="44.2" cy="27.3" r="16.6"/><path d="${SM.body}"/></g></svg>`);
