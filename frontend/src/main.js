import './style.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { mountVisuals } from './visuals.js';
import { portraitFX } from './portrait-fx.js';

gsap.registerPlugin(ScrollTrigger);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const canHover = matchMedia('(hover: hover)').matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const html = document.documentElement;
history.scrollRestoration = 'manual'; // always start at the top so the intro plays

// Wraps each word of el's text in a span, keeping inline elements like <mark>.
function splitWords(el) {
  const walk = (node) => {
    for (const child of [...node.childNodes]) {
      if (child.nodeType === Node.ELEMENT_NODE) { walk(child); continue; }
      const frag = document.createDocumentFragment();
      child.textContent.split(/(\s+)/).forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) return frag.append(part);
        const s = document.createElement('span');
        s.className = 'w';
        s.textContent = part;
        frag.append(s);
      });
      child.replaceWith(frag);
    }
  };
  walk(el);
  return $$('.w', el);
}

// ---------- Smooth scroll ----------
let lenis = null;
if (!reduced) {
  lenis = new Lenis({ lerp: 0.09, anchors: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  ScrollTrigger.addEventListener('refresh', () => lenis.resize());
  if (import.meta.env.DEV) window.__lenis = lenis;
}

// ---------- Marquees: loop forever, speed up and flip with scroll direction ----------
if (!reduced) {
  const loops = $$('.band-track, .logos-track').map((track) => gsap.to(track, { xPercent: -50, repeat: -1, ease: 'none', duration: track.closest('.logos') ? 40 : 22 }));
  let dir = 1;
  lenis.on('scroll', ({ velocity }) => {
    if (velocity) dir = Math.sign(velocity);
    const speed = dir * (1 + Math.min(Math.abs(velocity) / 6, 4));
    loops.forEach((l) => gsap.to(l, { timeScale: speed, duration: 0.3, overwrite: true }));
  });
}

// ---------- Opening: the name lands on a split-flap board, then "Student / Developer" is typed below ----------
const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

// Scramble decode: the real letters lock in left to right behind a short run of dim symbols that keeps changing.
const SYM = '%_=*[]{}?!^&<>/+-#0';
function scramble(el, duration) {
  const text = el.textContent, st = { p: 0 };
  const sym = () => SYM[Math.floor(Math.random() * SYM.length)];
  let shown = '', last = 0;
  return gsap.to(st, { p: 1, duration, ease: 'none',
    // Pin the width while scrambling: symbols are narrower or wider than the letters and would shake the layout.
    onStart: () => { el.style.width = `${el.getBoundingClientRect().width}px`; el.style.textAlign = 'left'; el.style.whiteSpace = 'nowrap'; },
    onComplete: () => { el.textContent = text; el.style.width = el.style.textAlign = el.style.whiteSpace = ''; },
    onUpdate: () => {
      const n = Math.floor(st.p * text.length), now = performance.now();
      if (now - last < 80 && shown.startsWith(text.slice(0, n))) return; // symbols change ~12 times a second, not every frame
      last = now;
      const run = Math.min(4, text.length - n, 1 + Math.floor(st.p * 16)); // the run grows in from 1 symbol, then stays short
      shown = text.slice(0, n);
      el.innerHTML = `${shown}<i class="scr">${Array.from({ length: run }, sym).join('')}</i>`;
    } });
}
function flapBoard(loader) {
  const rows = ['SANKEERTH', 'NARA'];
  loader.innerHTML = `<div class="board">${rows.map((w) => `<div class="board-row">${[...w].map((c) => `<span class="flap" data-c="${c}"><span class="t"></span><span class="b"></span><span class="ft"></span><span class="fb"></span></span>`).join('')}</div>`).join('')}</div><p class="typed"></p>`;
  const tl = gsap.timeline();
  $$('.flap', loader).forEach((tile, i) => {
    const [t, b, ft, fb] = tile.children;
    // Spin through a few random letters, more for tiles further right, then land on the real one.
    const seq = [...Array(3 + i % 5)].map(() => ABC[Math.floor(Math.random() * 26)]).concat(tile.dataset.c);
    let cur = ' ';
    b.textContent = ft.textContent = cur;
    const flips = gsap.timeline();
    seq.forEach((next) => {
      flips.call(() => { t.textContent = fb.textContent = next; ft.textContent = cur; })
        .fromTo(ft, { rotateX: 0 }, { rotateX: -90, duration: 0.035, ease: 'none' })
        .fromTo(fb, { rotateX: 90 }, { rotateX: 0, duration: 0.035, ease: 'none' })
        // Lay the top flap flat again: edge-on under perspective it still shows as a dark sliver over the letter.
        .call(() => { b.textContent = ft.textContent = cur = next; gsap.set(ft, { rotateX: 0 }); });
    });
    tl.add(flips, (i % 9) * 0.04 + (i >= 9 ? 0.12 : 0));
  });
  // Typewriter, one character at a time with a little human unevenness.
  const typed = $('.typed', loader), text = 'Student / Developer';
  [...text].forEach((_, k) => tl.call(() => { typed.textContent = text.slice(0, k + 1); }, null, `>+=${0.045 + Math.random() * 0.05}`));
  return tl;
}

// RGB glitch in uneven bursts: each frame picks a new colour split, row shifts and sometimes a torn slice; it ends clean.
function glitch(loader) {
  const rows = $$('.board-row, .typed', loader), rnd = (a) => (Math.random() * 2 - 1) * a;
  const tl = gsap.timeline();
  const frame = (strength) => () => {
    gsap.set(loader, { '--split': Math.round(2 + Math.random() * 7 * strength) });
    rows.forEach((row) => {
      const y = Math.random() * 80, h = 4 + Math.random() * 14; // a horizontal band that drops out
      gsap.set(row, { '--dx': Math.round(rnd(9 * strength)), '--skew': rnd(8 * strength).toFixed(1),
        '--cut': Math.random() < 0.45 ? `polygon(0 0,100% 0,100% ${y}%,0 ${y}%,0 ${y + h}%,100% ${y + h}%,100% 100%,0 100%)` : 'none' });
    });
  };
  const calm = () => { gsap.set(loader, { '--split': 0 }); gsap.set(rows, { '--dx': 0, '--skew': 0, '--cut': 'none' }); };
  // Three bursts (short, long, short) with quiet gaps, like a bad signal.
  [[0, 3, 0.7], [0.2, 5, 1], [0.5, 2, 0.5]].forEach(([start, n, strength]) => {
    for (let k = 0; k < n; k++) tl.call(frame(strength), null, start + k * 0.04);
    tl.call(calm, null, start + n * 0.04);
  });
  return tl;
}

// ---------- Intro: the board, then the portrait appears as a dot matrix and the name slides up ----------
function intro() {
  html.classList.remove('js-pre');
  if (reduced) return;
  html.classList.add('loading');
  const board = flapBoard($('.loader'));
  const glitchAt = board.duration() + 0.35; // hold the finished board for a beat, then glitch it
  const at = glitchAt + 0.75; // the page starts to open once the glitch has played
  const loader = $('.loader');
  // The bars must exist before the timeline is built: GSAP resolves a tween's targets when it is created.
  loader.insertAdjacentHTML('beforeend', `<div class="bars">${'<i></i>'.repeat(matchMedia('(max-width: 700px)').matches ? 7 : 12)}</div>`);
  // Intro phrases rotate one at a time: each rises into the slot, holds, then leaves upward before the next comes in.
  const STEP = 2.6, rotator = gsap.timeline({ repeat: -1, paused: true });
  $$('.rotator > span').forEach((el, i) => rotator
    .fromTo(el, { y: 0, yPercent: 110 }, { yPercent: 0, duration: 0.6, ease: 'power3.out' }, i * STEP)
    .to(el, { yPercent: -110, duration: 0.5, ease: 'power3.in' }, i * STEP + STEP - 0.5));
  const fx = portraitFX($('.hero-portrait'));
  const NAME_DECODE = 2.4; // seconds for the first name line to decode; the portrait reveal takes the same time
  const tl = gsap.timeline({ defaults: { ease: 'expo.out' } })
    .add(board, 0)
    .add(glitch(loader), glitchAt)
    // Opening: the black screen becomes vertical bars that rise off the top one after another, left to right,
    // so the site shows through behind a climbing staircase edge.
    .call(() => loader.classList.add('opening'), null, at)
    .to('.loader .board, .loader .typed', { opacity: 0, y: -24, duration: 0.3, ease: 'power2.in' }, at)
    .to('.loader .bars i', { yPercent: -100, duration: 0.75, ease: 'power3.inOut', stagger: 0.055,
      onComplete: () => { html.classList.remove('loading'); loader.classList.remove('opening'); loader.replaceChildren(); } }, at + 0.05)
    .from('.hero-title .line > span', { yPercent: 110, duration: 1.3, stagger: 0.12 }, at + 0.1)
    .add(scramble($$('.hero-title .line > span')[0], NAME_DECODE), at + 0.1)
    .add(scramble($$('.hero-title .line > span')[1], 1.8), at + 0.5)
    .to('.hero-title .line > span', { '--mark': '100%', duration: 0.55, stagger: 0.35, ease: 'power2.inOut' }, at + 2.65)
    .from('.nav', { yPercent: -100, opacity: 0, duration: 1 }, at + 0.3)
    .from('.hero-intro, .chips li, .stats > div', { y: 24, opacity: 0, duration: 1, stagger: 0.07 }, at + 0.45)
    .call(() => rotator.play(), null, at + 3.55); // once the name's highlighter has finished
  // Portrait: dots switch on from the bottom up and dissolve into the photo, starting and finishing
  // with the name's decode (the second line, 0.5 + 1.8, ends before the first, 0.1 + 2.4).
  if (fx) tl.to(fx, { reveal: 1, duration: NAME_DECODE, ease: 'power2.inOut' }, at + 0.1);
  else tl.from('.hero-portrait', { opacity: 0, duration: 1.2, ease: 'power2.out' }, at + 0.15);
  gsap.to('.hero-portrait', { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
}
Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1200))]).then(intro);

// ---------- About: the statement brightens word by word ----------
if (!reduced) {
  gsap.fromTo(splitWords($('.statement')), { opacity: 0.18 }, {
    opacity: 1, stagger: 0.1, ease: 'none',
    scrollTrigger: { trigger: '.statement', start: 'top 82%', end: 'bottom 55%', scrub: true },
  });
}

// ---------- What I do: the outline number drifts in as each panel arrives ----------
if (!reduced) {
  $$('.service').forEach((svc) => {
    gsap.from($('.svc-num', svc), { xPercent: -18, opacity: 0, ease: 'none', scrollTrigger: { trigger: svc, start: 'top 90%', end: 'top 20%', scrub: true } });
    gsap.from($$('li', svc), { y: 16, opacity: 0, stagger: 0.06, duration: 0.6, ease: 'power3.out', scrollTrigger: { trigger: svc, start: 'top 45%' } });
  });
}

// ---------- Projects: cards stick and stack; the one underneath shrinks and darkens ----------
mountVisuals(document, { reduced });
const mm = gsap.matchMedia();
mm.add('(prefers-reduced-motion: no-preference)', () => {
  const cards = $$('.card');
  cards.slice(0, -1).forEach((card, i) => {
    gsap.to(card, { scale: 0.9, '--dim': 0.55, ease: 'none', scrollTrigger: {
        // Finish when the next card reaches its sticky spot (9vh on desktop, 4.5rem on phones).
        trigger: cards[i + 1], start: 'top bottom', end: () => `top ${parseFloat(getComputedStyle(cards[i + 1]).top)}px`, scrub: true, invalidateOnRefresh: true,
      } });
  });
});

// "view" bubble follows the cursor over project images.
const bubble = $('.view-cursor');
if (canHover && !reduced) {
  const xTo = gsap.quickTo(bubble, 'x', { duration: 0.45, ease: 'power3' });
  const yTo = gsap.quickTo(bubble, 'y', { duration: 0.45, ease: 'power3' });
  gsap.set(bubble, { xPercent: -50, yPercent: -50, scale: 0 });
  $$('a.card-visual').forEach((v) => {
    v.addEventListener('pointerenter', (e) => { gsap.set(bubble, { x: e.clientX, y: e.clientY }); gsap.to(bubble, { scale: 1, duration: 0.4, ease: 'back.out(2)', overwrite: 'auto' }); });
    v.addEventListener('pointermove', (e) => { xTo(e.clientX); yTo(e.clientY); });
    v.addEventListener('pointerleave', () => gsap.to(bubble, { scale: 0, duration: 0.3, overwrite: 'auto' }));
  });
}

// ---------- Featured contributions: avatar switcher, auto-advancing until someone picks one ----------
{
  const box = $('.quotes');
  const quotes = $$('.quote', box), avatars = $$('.avatar', box), now = $('.qc-now', box);
  if (!reduced) box.classList.add('live');
  let current = 0, timer = null;
  const show = (i) => {
    if (i === current) return;
    quotes[current].classList.remove('on');
    avatars[current].classList.remove('on');
    quotes[i].classList.add('on');
    avatars[i].classList.add('on');
    now.textContent = String(i + 1).padStart(2, '0');
    if (!reduced) gsap.fromTo($$('.w', quotes[i]), { opacity: 0.15 }, { opacity: 1, duration: 0.5, stagger: 0.025, ease: 'power2.out' });
    current = i;
  };
  quotes.forEach((q) => splitWords($('blockquote', q)));
  avatars.forEach((a, i) => a.addEventListener('click', () => { clearInterval(timer); show(i); }));
  if (!reduced) {
    ScrollTrigger.create({
      trigger: box, start: 'top 70%', end: 'bottom top',
      onToggle: ({ isActive }) => { clearInterval(timer); if (isActive) timer = setInterval(() => show((current + 1) % quotes.length), 6000); },
    });
  }
}

// ---------- Problem solving: numbers count up, bars grow, the rating line draws ----------
if (!reduced) {
  $$('.cp-card').forEach((card) => {
    const tl = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } });
    $$('[data-count]', card).forEach((el) => {
      const n = { v: 0 };
      el.textContent = '0'; // counts up when the card scrolls in
      tl.to(n, { v: +el.dataset.count, duration: 1.6, onUpdate: () => (el.textContent = Math.round(n.v)) }, 0);
    });
    tl.from($$('.cp-bars i', card), { scaleX: 0, duration: 1.2, stagger: 0.12 }, 0.1);
    const line = $('.rate', card);
    if (line) {
      const len = line.getTotalLength();
      tl.fromTo(line, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 1.4, ease: 'power2.inOut' }, 0.1)
        .from($$('circle', card), { scale: 0, transformOrigin: 'center', duration: 0.5, stagger: 0.25, ease: 'back.out(2)' }, 0.4);
    }
    ScrollTrigger.create({ trigger: card, start: 'top 80%', once: true, onEnter: () => tl.play() });
  });
}

// ---------- Theme toggle (initial theme is set inline in index.html before paint) ----------
{
  const btn = $('.theme-toggle');
  const meta = $('meta[name="theme-color"]');
  const apply = (t) => {
    html.dataset.theme = t;
    btn.setAttribute('aria-label', `Switch to ${t === 'dark' ? 'light' : 'dark'} theme`);
    meta.content = t === 'dark' ? '#161513' : '#f3f1ec';
  };
  apply(html.dataset.theme || 'light');
  btn.addEventListener('click', () => {
    const next = html.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('theme', next); } catch {}
    // Cross-fade the whole page where supported; otherwise switch instantly.
    if (document.startViewTransition && !reduced) document.startViewTransition(() => apply(next));
    else apply(next);
  });
}

// Back-to-top button appears once the hero is out of view.
ScrollTrigger.create({ trigger: '.hero', start: 'bottom 80%', onToggle: ({ isActive }) => $('.totop').classList.toggle('show', isActive), end: 'max' });

// Opening a repo row changes page height; re-measure.
$$('.repo details').forEach((d) => d.addEventListener('toggle', () => ScrollTrigger.refresh()));

// ---------- Contact: the portrait rises and brightens as the footer comes up ----------
if (!reduced) {
  gsap.fromTo('.contact-portrait', { yPercent: 14, filter: 'grayscale(1) contrast(1.1) brightness(0.45)' }, {
    yPercent: 0, filter: 'grayscale(1) contrast(1.1) brightness(1)', ease: 'none',
    scrollTrigger: { trigger: '.contact', start: 'top bottom', end: 'top top', scrub: true },
  });
}

// ---------- Message form: submit inline; without JS the form posts to Web3Forms directly ----------
const form = $('.write-form');
form?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const status = $('.write-status', form), btn = $('button', form);
  btn.disabled = true;
  status.textContent = 'Sending…';
  try {
    // If the form service stops answering, give up after 15 s instead of showing "Sending…" forever.
    const res = await fetch(form.action, {
      method: 'POST', headers: { Accept: 'application/json' }, body: new FormData(form), signal: AbortSignal.timeout(15000),
    });
    const data = await res.json();
    if (!res.ok || String(data.success) !== 'true') throw new Error(data.message);
    form.reset();
    status.textContent = 'Thanks, your message is on its way.';
  } catch {
    // Keep what they typed: hand it to their mail app (body capped, some clients reject mailto links over ~2k chars).
    const f = new FormData(form);
    const mail = `mailto:sankeerthnara@gmail.com?subject=${encodeURIComponent(`Message from ${f.get('name') || 'your site'}`)}&body=${encodeURIComponent(`${String(f.get('message') || '').slice(0, 1800)}\n\n${f.get('email') || ''}`)}`;
    status.innerHTML = `The form isn't responding right now. <a href="${mail}">Send it by email instead</a>; your message is already filled in.`;
  } finally {
    btn.disabled = false;
  }
});

// ---------- Resume: a yellow drop leaves the button, splashes in the centre and stretches into a pop-up preview ----------
{
  const sheet = $('.resume-sheet');
  const card = $('.resume-card', sheet), ink = $('.resume-ink', sheet), dim = $('.resume-dim', sheet), label = $('.resume-label', sheet);
  const img = $('.resume-paper', sheet);
  const parts = $$('.resume-paper, .resume-bar, .resume-close', sheet);
  const D = 48; // drop diameter
  const load = () => { if (!img.getAttribute('src')) img.src = img.dataset.src; };
  // Offset of an element's centre from the screen centre (the card is centred, so this is where the drop starts).
  // Measured against the open dialog, not innerWidth, which includes the scrollbar.
  const offset = (el) => {
    const r = el.getBoundingClientRect(), s = sheet.getBoundingClientRect();
    return { x: r.left + r.width / 2 - (s.left + s.width / 2), y: r.top + r.height / 2 - (s.top + s.height / 2) };
  };
  const blob = (cls, size) => {
    const d = document.createElement('div');
    d.className = cls;
    if (size) d.style.width = d.style.height = `${size}px`;
    sheet.append(d);
    return d;
  };
  const morphProps = 'width,height,borderRadius,x,y,scale,scaleX,scaleY,opacity';
  let from = null, busy = false;

  function open(trigger) {
    if (busy || sheet.open) return;
    from = trigger;
    load();
    lenis?.stop();
    sheet.showModal();
    if (reduced) return;
    busy = true;
    const { width: W, height: H } = card.getBoundingClientRect();
    const b = trigger.getBoundingClientRect();
    const start = offset(trigger);
    // Two smaller droplets trail the main one, so it moves like liquid rather than a ball.
    const trail = [24, 15].map((s) => blob('resume-drop', s));
    gsap.set([card, ...trail], { ...start });
    gsap.set(trail, { scale: 0 });
    // The card starts as an exact copy of the button, so the button itself seems to turn into the drop.
    gsap.set(card, { width: b.width, height: b.height, borderRadius: b.height / 2 });
    gsap.set(ink, { opacity: 1 });
    gsap.set(label, { opacity: 1 });
    gsap.set(trigger, { opacity: 0 });
    gsap.set(parts, { opacity: 0, y: 24 });
    gsap.set(dim, { opacity: 0 });
    const t = 0.25; // when the flight starts
    gsap.timeline({ onComplete: () => { trail.forEach((d) => d.remove()); gsap.set(card, { clearProps: morphProps }); busy = false; } })
      .to(label, { opacity: 0, duration: 0.18, ease: 'power1.out' }, 0)
      .to(card, { width: D, height: D, borderRadius: D / 2, duration: 0.4, ease: 'power2.inOut' }, 0)
      .to(dim, { opacity: 1, duration: 0.8, ease: 'power1.inOut' }, 0.05)
      .to(trail, { scale: 1, duration: 0.35, stagger: 0.06, ease: 'power2.out' }, t - 0.05)
      // Arc to the centre: sideways smoothly, downward with gravity, stretching gradually along the fall.
      .to([card, ...trail], { x: 0, duration: 0.7, ease: 'sine.inOut', stagger: 0.07 }, t)
      .to([card, ...trail], { y: 0, duration: 0.7, ease: 'power2.in', stagger: 0.07 }, t)
      .to(card, { scaleX: 0.86, scaleY: 1.16, duration: 0.55, ease: 'sine.in' }, t + 0.15)
      // Splash: squash, ripples, the trailing droplets merge in.
      .to(card, { scaleX: 1.4, scaleY: 0.68, duration: 0.1, ease: 'power2.out' }, t + 0.7)
      .to(trail, { scale: 0, duration: 0.18, stagger: 0.07, ease: 'power2.in' }, t + 0.72)
      .add(() => [0, 0.12, 0.24].forEach((delay) => {
        const r = blob('resume-ripple');
        gsap.fromTo(r, { scale: 1, opacity: 0.9 }, { scale: 9, opacity: 0, delay, duration: 1.1, ease: 'power2.out', onComplete: () => r.remove() });
      }), t + 0.72)
      // Stretch into the card with a soft wobble, then the yellow drains away and the content rises in.
      .to(card, { width: W, height: H, borderRadius: 20, scaleX: 1, scaleY: 1, duration: 1.1, ease: 'elastic.out(1, 0.7)' }, t + 0.8)
      .to(ink, { opacity: 0, duration: 0.6, ease: 'power1.inOut' }, t + 1.0)
      .to(parts, { opacity: 1, y: 0, duration: 0.6, stagger: 0.08, ease: 'power3.out' }, t + 1.1);
  }

  function close() {
    if (busy || !sheet.open) return;
    let trail = [];
    const finish = () => {
      // The drop has become an exact copy of the button: swap them in the same frame.
      gsap.set(from, { clearProps: 'opacity,scale' });
      sheet.close();
      trail.forEach((d) => d.remove());
      gsap.set(card, { clearProps: morphProps });
      gsap.set([ink, dim, label, ...parts], { clearProps: 'opacity,transform' });
      lenis?.start();
      busy = false;
    };
    if (reduced) return finish();
    busy = true;
    const end = offset(from);
    const b = from.getBoundingClientRect();
    const { width: W, height: H } = card.getBoundingClientRect();
    gsap.set(card, { width: W, height: H });
    trail = [24, 15].map((s) => blob('resume-drop', s));
    gsap.set(trail, { x: 0, y: 0, scale: 0 });
    const t = 0.75; // when the flight starts
    gsap.timeline({ onComplete: finish })
      .to(parts, { opacity: 0, y: 16, duration: 0.2, stagger: 0.03, ease: 'power2.in' }, 0)
      .to(ink, { opacity: 1, duration: 0.3 }, 0.05)
      // Gathers back into a drop, then glides up to the button with droplets following.
      .to(card, { width: D, height: D, borderRadius: D / 2, duration: 0.55, ease: 'power3.inOut' }, 0.2)
      .to(trail, { scale: 1, duration: 0.3, stagger: 0.06, ease: 'power2.out' }, t - 0.1)
      .to([card, ...trail], { x: end.x, duration: 0.75, ease: 'sine.inOut', stagger: 0.07 }, t)
      .to([card, ...trail], { y: end.y, duration: 0.75, ease: 'power2.inOut', stagger: 0.07 }, t)
      .to(card, { scaleX: 0.88, scaleY: 1.12, duration: 0.35, ease: 'sine.out' }, t)
      .to(card, { scaleX: 1, scaleY: 1, duration: 0.4, ease: 'sine.inOut' }, t + 0.35)
      .to(dim, { opacity: 0, duration: 0.8, ease: 'power1.inOut' }, t - 0.1)
      .to(trail, { scale: 0, duration: 0.2, stagger: 0.06, ease: 'power2.in' }, t + 0.65)
      // Lands and reshapes into the button, label fading back in.
      .to(card, { width: b.width, height: b.height, borderRadius: b.height / 2, duration: 0.4, ease: 'power2.out' }, t + 0.7)
      .to(label, { opacity: 1, duration: 0.25, ease: 'power1.in' }, t + 0.85);
  }

  $$('[data-resume]').forEach((a) => {
    a.addEventListener('pointerenter', load, { once: true });
    a.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; // keep "open in new tab" shortcuts
      e.preventDefault();
      open(a);
    });
  });
  $('.resume-close', sheet).addEventListener('click', close);
  dim.addEventListener('click', close);
  sheet.addEventListener('cancel', (e) => { e.preventDefault(); close(); }); // Esc
}
