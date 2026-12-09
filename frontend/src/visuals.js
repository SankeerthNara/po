// Small hand-built illustrations for each project. Each returns a GSAP timeline that loops
// while its panel is on screen and pauses otherwise.
import gsap from 'gsap';
import cp from './data/cp.json';
import prs from './data/prs.json';

const NS = 'http://www.w3.org/2000/svg';
const svg = (w, h, inner) => `<svg viewBox="0 0 ${w} ${h}" xmlns="${NS}" preserveAspectRatio="xMidYMid meet">${inner}</svg>`;
const C = { accent: '#f5b52e', paper: '#f3f1ec', slate: '#55524c' }; // cream + one yellow, to match the site

// ---------- Shuttle court slot booking ----------
function shuttle(el) {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const times = ['6 am', '7 am', '8 am', '5 pm', '6 pm', '7 pm', '8 pm'];
  const booked = new Set(['0-0', '1-4', '2-1', '3-5', '4-0', '5-1', '5-2', '6-2', '0-5', '2-6', '4-4', '6-5', '1-3', '3-1']);
  let cells = '';
  times.forEach((t, r) => {
    cells += `<text x="34" y="${49 + r * 25}" text-anchor="end" class="lbl">${t}</text>`;
    days.forEach((d, c) => {
      const key = `${c}-${r}`, x = 44 + c * 48, y = 34 + r * 25;
      const fill = booked.has(key) ? C.slate : 'none';
      cells += `<rect class="slot${booked.has(key) ? ' taken' : ''}${key === '3-4' ? ' mine' : ''}" x="${x}" y="${y}" width="42" height="20" rx="6" fill="${fill}" fill-opacity="${booked.has(key) ? 0.45 : 0}" stroke="rgba(255,255,255,.16)"/>`;
    });
  });
  days.forEach((d, c) => (cells += `<text x="${65 + c * 48}" y="24" text-anchor="middle" class="lbl">${d}</text>`));
  el.innerHTML = svg(400, 215, `<style>.lbl{font:600 10.5px 'Inter Tight Variable',sans-serif;fill:rgba(242,236,244,.55)}</style>${cells}
    <g class="pointer" opacity="0"><path d="M0 0l0 16 4.5-4 3 7 3-1.4-3-6.8 6-.4z" fill="#f2ecf4" stroke="#0b0b0c" stroke-width="1"/></g>`);

  const q = gsap.utils.selector(el);
  const mine = q('.mine')[0];
  const tl = gsap.timeline({ repeat: -1, repeatDelay: 1.5, paused: true });
  tl.from(q('.taken'), { fillOpacity: 0, duration: 0.4, stagger: { each: 0.06, from: 'random' } })
    .set(q('.pointer'), { opacity: 1, x: 330, y: 200 })
    .to(q('.pointer'), { x: 200, y: 145, duration: 0.9, ease: 'power2.inOut' })
    .to(mine, { fill: C.accent, fillOpacity: 0.95, duration: 0.25 })
    .to(mine, { attr: { stroke: '#f2ecf4' }, duration: 0.2 }, '<')
    .to(q('.pointer'), { opacity: 0, duration: 0.3 }, '+=0.6')
    .to(mine, { fillOpacity: 0, duration: 0.4, attr: { stroke: 'rgba(255,255,255,.16)' } }, '+=1.6')
    .to(q('.taken'), { fillOpacity: 0, duration: 0.3 }, '<');
  return tl;
}

// ---------- This website: an exploded view of its three layers ----------
function site(el) {
  const layer = (z, style, inner = '') => `<div class="ly" style="position:absolute;inset:0;margin:auto;width:62%;height:58%;border-radius:14px;transform:translateZ(${z}px);border:1px solid rgba(255,255,255,.2);${style}">${inner}</div>`;
  const bar = (l, t, w, h, bg, r = 3) => `<b style="position:absolute;left:${l}%;top:${t}%;width:${w}%;height:${h}%;border-radius:${r}px;background:${bg}"></b>`;
  const key = (bg, label) => `<li style="display:flex;align-items:center;gap:.5rem"><i style="width:.7rem;height:.7rem;border-radius:3px;background:${bg};border:1px solid rgba(255,255,255,.3)"></i>${label}</li>`;
  el.innerHTML = `<div style="position:absolute;inset:0;perspective:900px;display:grid;place-items:center">
    <div class="stack3d" style="position:relative;width:100%;height:100%;transform-style:preserve-3d;transform:rotateX(56deg) rotateZ(-32deg)">
      ${layer(-70, 'background:radial-gradient(circle,rgba(125,138,163,.7) 1.2px,transparent 1.6px) 0 0/12px 12px,#0b0b0c')}
      ${layer(0, 'background:radial-gradient(40% 50% at 40% 45%,rgba(250,250,250,.18),transparent 70%)')}
      ${layer(70, 'background:rgba(242,236,244,.07)', bar(10, 16, 46, 14, 'rgba(242,236,244,.75)', 4) + bar(10, 40, 70, 6, 'rgba(242,236,244,.35)') + bar(10, 52, 58, 6, 'rgba(242,236,244,.35)') + bar(10, 72, 24, 10, '#f5b52e', 20))}
    </div></div>
    <ul style="position:absolute;left:1rem;bottom:1rem;margin:0;padding:0;list-style:none;display:grid;gap:.3rem;font:600 .8rem 'Inter Tight Variable',sans-serif;color:rgba(242,236,244,.75)">
      ${key('rgba(232,237,245,.5)', 'Page content')}${key('rgba(250,250,250,.4)', 'GSAP motion')}${key('#7d8aa3', 'Live GitHub data')}
    </ul>`;
  const q = gsap.utils.selector(el);
  const tl = gsap.timeline({ repeat: -1, yoyo: true, paused: true, defaults: { ease: 'sine.inOut' } });
  tl.to(q('.stack3d'), { rotateZ: -18, rotateX: 50, duration: 3.5 })
    .to(q('.ly'), { z: (i) => (i - 1) * 105, duration: 3.5 }, 0);
  return tl;
}

// ---------- Tabby: receipt is scanned, split, and invoiced ----------
function tabby(el) {
  const items = [96, 70, 84, 58, 62];
  const people = [['S', '18.40', 'Paid'], ['A', '12.75', 'Paid'], ['P', '15.10', 'Nudged']];
  const lines = items.map((w, i) => `<rect x="44" y="${48 + i * 22}" width="${w * 0.9}" height="7" rx="3.5" fill="#0b0b0c" opacity=".55"/><rect class="tag" x="134" y="${46 + i * 22}" width="11" height="11" rx="5.5" fill="${C.accent}" opacity="0"/>`).join('');
  const rows = people.map(([n, amt, st], i) => {
    const y = 52 + i * 52;
    return `<g class="person" opacity="0">
      <circle cx="214" cy="${y}" r="15" fill="none" stroke="${C.paper}" stroke-width="1.5"/>
      <text x="214" y="${y + 4.5}" text-anchor="middle" class="t b">${n}</text>
      <text x="242" y="${y + 4.5}" class="t amt" data-v="${amt}">0.00</text>
      <rect class="pill" x="300" y="${y - 11}" width="74" height="22" rx="11" fill="none" stroke="${C.slate}"/>
      <text class="pill-t" x="337" y="${y + 4}" text-anchor="middle" data-final="${st}">Sent</text>
    </g>`;
  }).join('');
  el.innerHTML = svg(400, 210, `<style>.t{font:600 13px 'Inter Tight Variable',sans-serif;fill:${C.paper}}.b{font-weight:800}.pill-t{font:600 10.5px 'Inter Tight Variable',sans-serif;fill:${C.paper}}</style>
    <path d="M30 22h130v168l-10-6-10 6-10-6-10 6-10-6-10 6-10-6-10 6-10-6-10 6-10-6-10 6z" fill="${C.paper}"/>
    <rect x="44" y="30" width="60" height="8" rx="4" fill="#0b0b0c"/>${lines}
    <rect x="44" y="160" width="102" height="1.5" fill="#0b0b0c" opacity=".5"/><rect x="44" y="167" width="44" height="8" rx="4" fill="#0b0b0c"/>
    <rect class="scan" x="26" y="22" width="138" height="3" rx="1.5" fill="${C.accent}"/>${rows}`);

  const q = gsap.utils.selector(el);
  const tl = gsap.timeline({ repeat: -1, repeatDelay: 1.4, paused: true });
  tl.fromTo(q('.scan'), { y: 0, opacity: 1 }, { y: 150, duration: 1.3, ease: 'sine.inOut' })
    .to(q('.scan'), { opacity: 0, duration: 0.2 })
    .to(q('.tag'), { opacity: 1, duration: 0.25, stagger: 0.12 }, '-=0.2')
    .to(q('.person'), { opacity: 1, duration: 0.35, stagger: 0.15 });
  q('.amt').forEach((t, i) => {
    const n = { v: 0 };
    tl.to(n, { v: +t.dataset.v, duration: 0.8, ease: 'power2.out', onUpdate: () => (t.textContent = n.v.toFixed(2)) }, i ? '<0.1' : '<');
  });
  q('.pill-t').forEach((t, i) => {
    const pill = t.previousElementSibling, paid = t.dataset.final === 'Paid';
    tl.call(() => { t.textContent = t.dataset.final; }, null, `+=${i ? 0.35 : 0.6}`)
      .to(pill, { attr: { fill: paid ? C.accent : 'none', stroke: paid ? C.accent : C.paper }, duration: 0.25 }, '<')
      .to(t, { fill: paid ? '#0b0b0c' : C.paper, duration: 0.25 }, '<');
  });
  tl.to(q('.person, .tag'), { opacity: 0, duration: 0.4 }, '+=1.6')
    .call(() => q('.pill-t').forEach((t) => { t.textContent = 'Sent'; t.style.fill = ''; }))
    .set(q('.pill'), { attr: { fill: 'none', stroke: C.slate } })
    .call(() => q('.amt').forEach((t) => (t.textContent = '0.00')));
  return tl;
}

// ---------- On-device vision: camera -> depth -> segmentation + pose ----------
function vision(el) {
  const scene = (dx, fill, stroke) => `<g transform="translate(${dx} 0)">
      <rect x="18" y="128" width="40" height="34" rx="3" fill="${fill[0]}" stroke="${stroke}" stroke-width="1.5"/>
      <circle cx="84" cy="88" r="10" fill="${fill[1]}" stroke="${stroke}" stroke-width="1.5"/>
      <path d="M68 162v-38a16 16 0 0 1 32 0v38z" fill="${fill[1]}" stroke="${stroke}" stroke-width="1.5"/>
    </g>`;
  const panel = (x, label) => `<rect x="${x}" y="30" width="116" height="150" rx="10" fill="#18171a" stroke="rgba(255,255,255,.12)"/><text x="${x + 58}" y="200" text-anchor="middle" class="l">${label}</text>`;
  el.innerHTML = svg(400, 215, `<style>.l{font:600 10.5px 'Inter Tight Variable',sans-serif;fill:rgba(243,241,236,.6)}</style>
    ${panel(12, 'Camera')}${panel(142, 'Depth')}${panel(272, 'Segment + pose')}
    ${scene(12, ['#6b6a66', '#9a9893'], 'none')}
    <g class="depth" opacity="0">${scene(142, ['#3b3a37', '#e9e6df'], 'none')}</g>
    <g class="seg">${scene(272, ['none', 'none'], C.accent)}</g>
    <g class="pose"><path d="M310 145h22" stroke="${C.paper}" stroke-width="2.5"/><path d="M310 145v-22" stroke="${C.accent}" stroke-width="2.5"/><path d="M310 145l-13 12" stroke="#9a9893" stroke-width="2.5"/></g>
    <rect class="scan" x="14" y="31" width="112" height="2.5" fill="${C.accent}"/>`);

  const q = gsap.utils.selector(el);
  const outlines = q('.seg rect, .seg circle, .seg path');
  outlines.forEach((s) => { const L = s.getTotalLength(); s.style.strokeDasharray = L; s.style.strokeDashoffset = L; });
  const tl = gsap.timeline({ repeat: -1, repeatDelay: 1.2, paused: true });
  tl.set(q('.pose'), { opacity: 0, rotate: 0, svgOrigin: '310 145' })
    .fromTo(q('.scan'), { y: 0, opacity: 1 }, { y: 145, duration: 1.1, ease: 'none' })
    .to(q('.scan'), { opacity: 0, duration: 0.15 })
    .to(q('.depth'), { opacity: 1, duration: 0.6 }, '-=0.5')
    .to(outlines, { strokeDashoffset: 0, duration: 0.7, stagger: 0.15 }, '-=0.2')
    .to(q('.pose'), { opacity: 1, duration: 0.3 })
    .to(q('.pose'), { rotate: 25, duration: 1.2, ease: 'sine.inOut', yoyo: true, repeat: 1 })
    .to(q('.depth, .pose'), { opacity: 0, duration: 0.4 }, '+=0.6')
    .to(outlines, { strokeDashoffset: (i, t) => t.style.strokeDasharray, duration: 0.4 }, '<');
  return tl;
}

// ---------- Code Track: dashboard tiles count up from the real stats ----------
function tracker(el) {
  const lc = cp.leetcode ?? { solved: 0, easy: 0, medium: 0, hard: 0 };
  const tiles = [['LeetCode', lc.solved], ['Codeforces', cp.codeforces?.solved ?? 0], ['PRs merged', prs.total]];
  const max = Math.max(lc.easy, lc.medium, lc.hard, 1);
  const card = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="#18171a" stroke="rgba(255,255,255,.12)"/>`;
  el.innerHTML = svg(400, 215, `<style>.k{font:600 10px 'Inter Tight Variable',sans-serif;fill:rgba(243,241,236,.6)}.n{font:italic 800 26px 'Inter Tight Variable',sans-serif;fill:${C.paper}}</style>
    ${tiles.map(([k, v], i) => `${card(14 + i * 126, 16, 118, 70)}<text x="${26 + i * 126}" y="38" class="k">${k}</text><text x="${26 + i * 126}" y="72" class="n" data-v="${v}">0</text>`).join('')}
    ${card(14, 98, 160, 104)}
    ${[['Easy', lc.easy], ['Medium', lc.medium], ['Hard', lc.hard]].map(([k, v], i) => `<text x="26" y="${126 + i * 26}" class="k">${k}</text><rect x="72" y="${118 + i * 26}" width="88" height="7" rx="3.5" fill="#2e2c28"/><rect class="bar" x="72" y="${118 + i * 26}" width="${(v / max) * 88}" height="7" rx="3.5" fill="${C.accent}"/>`).join('')}
    ${card(182, 98, 204, 104)}
    <text x="194" y="118" class="k">Rating</text>
    <polyline class="rate" points="196,184 250,170 300,140 340,128 372,114" fill="none" stroke="${C.accent}" stroke-width="2.5" stroke-linejoin="round"/>`);

  const q = gsap.utils.selector(el);
  const line = q('.rate')[0], L = line.getTotalLength();
  const tl = gsap.timeline({ repeat: -1, repeatDelay: 1.6, paused: true });
  q('.n').forEach((t, i) => {
    const n = { v: 0 };
    tl.fromTo(n, { v: 0 }, { v: +t.dataset.v, duration: 1.2, ease: 'power2.out', onUpdate: () => (t.textContent = Math.round(n.v)) }, i * 0.15);
  });
  tl.fromTo(q('.bar'), { scaleX: 0, transformOrigin: 'left center' }, { scaleX: 1, duration: 0.9, stagger: 0.12, ease: 'power3.out' }, 0.2)
    .fromTo(line, { strokeDasharray: L, strokeDashoffset: L }, { strokeDashoffset: 0, duration: 1.2, ease: 'power2.inOut' }, 0.3)
    .to(q('.bar'), { scaleX: 0, duration: 0.4 }, '+=2')
    .to(line, { strokeDashoffset: L, duration: 0.4 }, '<');
  return tl;
}

// ---------- Game jam: the torch sweeps the room until it catches the vampire ----------
function jam(el) {
  let floor = '';
  for (let x = 0; x <= 400; x += 25) floor += `<path d="M${x} 0V215" stroke="rgba(255,255,255,.05)"/>`;
  for (let y = 0; y <= 215; y += 25) floor += `<path d="M0 ${y}H400" stroke="rgba(255,255,255,.05)"/>`;
  el.innerHTML = svg(400, 215, `<style>.c{font:700 11px 'Inter Tight Variable',sans-serif}</style>${floor}
    <rect x="300" y="24" width="56" height="34" rx="6" fill="none" stroke="${C.slate}" stroke-width="1.5"/><text x="328" y="45" text-anchor="middle" class="c" fill="${C.slate}">TASK</text>
    <g class="cone"><path d="M90 150 L330 60 A250 250 0 0 1 340 140 Z" fill="${C.accent}" opacity=".22"/></g>
    <g class="vamp"><path d="M300 104l-14 26h28z" fill="#3a3936"/><circle cx="300" cy="98" r="8" fill="#3a3936"/></g>
    <circle cx="90" cy="150" r="9" fill="${C.paper}"/>
    <g class="choice" opacity="0">
      <rect x="236" y="150" width="62" height="24" rx="12" fill="${C.accent}"/><text x="267" y="166" text-anchor="middle" class="c" fill="#0b0b0c">Reveal</text>
      <rect x="306" y="150" width="50" height="24" rx="12" fill="none" stroke="${C.paper}"/><text x="331" y="166" text-anchor="middle" class="c" fill="${C.paper}">Kill</text>
    </g>`);

  const q = gsap.utils.selector(el);
  const vamp = q('.vamp path, .vamp circle');
  const tl = gsap.timeline({ repeat: -1, repeatDelay: 1, paused: true });
  tl.set(q('.cone'), { rotate: -34, opacity: 1, svgOrigin: '90 150' })
    .set(vamp, { fill: '#3a3936' })
    .to(q('.cone'), { rotate: 14, duration: 1.4, ease: 'sine.inOut' })
    .to(q('.cone'), { rotate: -6, duration: 1, ease: 'sine.inOut' })
    .to(q('.cone'), { rotate: 0, duration: 0.6, ease: 'sine.out' })
    .to(vamp, { fill: C.accent, duration: 0.3 })
    .to(q('.vamp'), { x: 4, duration: 0.06, repeat: 5, yoyo: true }, '<')
    .to(q('.choice'), { opacity: 1, duration: 0.4 }, '+=0.2')
    .to(q('.choice, .cone'), { opacity: 0, duration: 0.4 }, '+=1.6');
  return tl;
}

// ---------- Poshan Lens: the phone sweeps past the child, height is measured, the z-score lands in a band ----------
function poshan(el) {
  const ticks = Array.from({ length: 11 }, (_, i) => `<path d="M150 ${170 - i * 12.2}h${i % 5 ? 6 : 12}" stroke="rgba(243,241,236,.4)" stroke-width="1.2"/>`).join('');
  el.innerHTML = svg(400, 215, `<style>.k{font:600 10.5px 'Inter Tight Variable',sans-serif;fill:rgba(243,241,236,.6)}.n{font:italic 800 26px 'Inter Tight Variable',sans-serif;fill:${C.paper}}</style>
    <rect x="12" y="20" width="376" height="175" rx="10" fill="#18171a" stroke="rgba(255,255,255,.12)"/>
    <g fill="#6b6a66"><circle cx="100" cy="60" r="12"/><path d="M86 170v-66a14 14 0 0 1 28 0v66z"/></g>
    <path class="outline" d="M86 170v-66a14 14 0 0 1 28 0v66zM112 60a12 12 0 1 1-24 0a12 12 0 1 1 24 0" fill="none" stroke="${C.accent}" stroke-width="1.5"/>
    <rect class="phone" x="30" y="92" width="16" height="28" rx="3" fill="none" stroke="${C.paper}" stroke-width="1.5"/>
    ${ticks}
    <rect class="meter" x="146" y="48" width="3" height="122" fill="${C.accent}"/>
    <text x="196" y="66" class="k">Height</text><text x="196" y="98" class="n">0.0 cm</text>
    <text x="196" y="128" class="k">Height for age</text>
    <rect x="196" y="140" width="60" height="8" rx="4" fill="#3a3936"/><rect x="258" y="140" width="50" height="8" rx="4" fill="#55524c"/><rect x="310" y="140" width="62" height="8" rx="4" fill="#9a9893"/>
    <path class="mark" d="M330 136l-5-8h10z" fill="${C.accent}"/>
    <text x="196" y="170" class="k">severe · moderate · normal</text>`);

  const q = gsap.utils.selector(el);
  const out = q('.outline')[0], L = out.getTotalLength(), num = q('.n')[0], n = { v: 0 };
  const tl = gsap.timeline({ repeat: -1, repeatDelay: 1.4, paused: true });
  tl.set(out, { strokeDasharray: L, strokeDashoffset: L })
    .set(q('.mark'), { opacity: 0, x: -120 })
    .fromTo(q('.phone'), { x: 0 }, { x: 22, duration: 0.7, ease: 'sine.inOut', yoyo: true, repeat: 1 })
    .to(out, { strokeDashoffset: 0, duration: 1 }, 0.4)
    .fromTo(q('.meter'), { scaleY: 0, transformOrigin: '50% 100%' }, { scaleY: 1, duration: 1, ease: 'power2.out' }, 1.4)
    .fromTo(n, { v: 0 }, { v: 96.4, duration: 1, ease: 'power2.out', onUpdate: () => (num.textContent = `${n.v.toFixed(1)} cm`) }, 1.4)
    .to(q('.mark'), { opacity: 1, x: 0, duration: 0.8, ease: 'power3.out' }, 2.2)
    .to(q('.meter'), { scaleY: 0, duration: 0.4 }, '+=2')
    .to(q('.mark'), { opacity: 0, duration: 0.3 }, '<')
    .to(out, { strokeDashoffset: L, duration: 0.4 }, '<');
  return tl;
}

// ---------- Compute cluster: scheduler hands jobs out; a worker dies and its job moves on ----------
function cluster(el) {
  const box = (x, y, w, h, cls = '') => `<rect class="${cls}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="#18171a" stroke="rgba(255,255,255,.14)"/>`;
  const workers = [40, 160, 280];
  el.innerHTML = svg(400, 215, `<style>.k{font:600 10.5px 'Inter Tight Variable',sans-serif;fill:rgba(243,241,236,.6)}</style>
    ${box(140, 20, 120, 44)}<text x="200" y="47" text-anchor="middle" class="k">Scheduler</text>
    ${workers.map((x, i) => `<path d="M200 64L${x + 40} 140" stroke="rgba(243,241,236,.18)" stroke-width="1.2"/>${box(x, 140, 80, 44, `w w${i}`)}<text x="${x + 40}" y="167" text-anchor="middle" class="k">Worker ${i + 1}</text>`).join('')}
    <circle class="job" cx="200" cy="64" r="6" fill="${C.accent}"/>
    <circle class="beat" cx="80" cy="140" r="4" fill="${C.paper}"/>
    <path class="x" d="M184 154l16 16M200 154l-16 16" stroke="#c9563c" stroke-width="2.5" opacity="0"/>`);

  const q = gsap.utils.selector(el);
  const tl = gsap.timeline({ repeat: -1, repeatDelay: 1.2, paused: true });
  tl.set(q('.job'), { x: 0, y: 0, opacity: 1 }).set(q('.x'), { opacity: 0 }).set(q('.w1'), { opacity: 1 })
    .fromTo(q('.beat'), { y: 0, opacity: 1 }, { y: -76, x: 120, opacity: 0, duration: 0.8, repeat: 1 })
    .to(q('.job'), { x: 0, y: 82, duration: 0.8, ease: 'power2.inOut' })
    .to(q('.x'), { opacity: 1, duration: 0.2 }, '+=0.6')
    .to(q('.w1'), { opacity: 0.35, duration: 0.3 }, '<')
    .to(q('.job'), { x: 120, y: 82, duration: 0.9, ease: 'power2.inOut' }, '+=0.4')
    .to(q('.job'), { opacity: 0, duration: 0.3 }, '+=1.2');
  return tl;
}

// ---------- Shell + MLFQ: a job-control session types itself out ----------
function shell(el) {
  const lines = ['$ sleep 30 &', '[1] 4121', '$ cat log.txt | grep err > out.txt', '$ vim notes', '^Z  [2] Stopped  vim notes', '$ fg %2'];
  el.innerHTML = svg(400, 215, `<style>.t{font:500 12px ui-monospace,Consolas,monospace;fill:${C.paper}}.d{fill:rgba(243,241,236,.5)}</style>
    <rect x="12" y="16" width="376" height="183" rx="10" fill="#18171a" stroke="rgba(255,255,255,.12)"/>
    ${lines.map((l, i) => `<text x="30" y="${48 + i * 26}" class="t ln ${l.startsWith('$') ? '' : 'd'}">${l.replace(/&/g, '&amp;').replace(/>/g, '&gt;')}</text>`).join('')}
    <rect class="cur" x="30" y="38" width="7" height="13" fill="${C.accent}"/>`);
  const q = gsap.utils.selector(el);
  const tl = gsap.timeline({ repeat: -1, repeatDelay: 1.6, paused: true });
  tl.set(q('.ln'), { opacity: 0 });
  q('.ln').forEach((t, i) => tl.to(t, { opacity: 1, duration: 0.05 }, i * 0.55).set(q('.cur'), { y: i * 26 + 26 }, i * 0.55));
  tl.to(q('.ln'), { opacity: 0, duration: 0.3 }, '+=2');
  return tl;
}

// ---------- Mastermind over UDP: DATA goes out, gets lost once, is re-sent and ACKed ----------
function mastermind(el) {
  const end = (x, label) => `<rect x="${x}" y="40" width="96" height="136" rx="10" fill="#18171a" stroke="rgba(255,255,255,.12)"/><text x="${x + 48}" y="196" text-anchor="middle" class="k">${label}</text>`;
  const pkt = (cls, label, fill) => `<g class="${cls}"><rect x="112" y="0" width="52" height="20" rx="4" fill="${fill}"/><text x="138" y="14" text-anchor="middle" class="p">${label}</text></g>`;
  el.innerHTML = svg(400, 215, `<style>.k{font:600 10.5px 'Inter Tight Variable',sans-serif;fill:rgba(243,241,236,.6)}.p{font:700 9.5px ui-monospace,Consolas,monospace;fill:#0e0e0e}</style>
    ${end(14, 'Player 1')}${end(290, 'Player 2')}
    <path d="M110 108h180" stroke="rgba(243,241,236,.15)" stroke-dasharray="4 5"/>
    <g transform="translate(0 70)">${pkt('d1', 'DATA 7', C.accent)}</g>
    <g transform="translate(0 70)">${pkt('d2', 'DATA 7', C.accent)}</g>
    <g transform="translate(0 116)">${pkt('ack', 'ACK 7', C.paper)}</g>
    <text class="lost" x="200" y="64" text-anchor="middle" style="font:600 10.5px 'Inter Tight Variable',sans-serif;fill:#c9563c">lost</text>`);
  const q = gsap.utils.selector(el);
  const tl = gsap.timeline({ repeat: -1, repeatDelay: 1.2, paused: true });
  tl.set(q('.d1, .d2, .ack'), { x: 0, opacity: 0 }).set(q('.lost'), { opacity: 0 })
    .to(q('.d1'), { opacity: 1, duration: 0.1 })
    .to(q('.d1'), { x: 60, duration: 0.6, ease: 'none' })
    .to(q('.d1'), { opacity: 0, duration: 0.2 }).to(q('.lost'), { opacity: 1, duration: 0.2 }, '<')
    .to(q('.d2'), { opacity: 1, duration: 0.1 }, '+=0.5').to(q('.lost'), { opacity: 0, duration: 0.2 }, '<')
    .to(q('.d2'), { x: 128, duration: 1, ease: 'none' })
    .to(q('.d2'), { opacity: 0, duration: 0.15 })
    .set(q('.ack'), { x: 128, opacity: 1 })
    .to(q('.ack'), { x: 0, duration: 1, ease: 'none' })
    .to(q('.ack'), { opacity: 0, duration: 0.3 }, '+=0.6');
  return tl;
}

// ---------- Parallel Bellman-Ford: measured runtimes, and the jump once threads spill onto E cores ----------
function bellman(el) {
  const runs = [['1 thread', 84.2], ['6 threads', 19.1], ['8 threads', 28.7]]; // ms; 1-thread = 19.1 x 4.41 speedup from the report
  const h = (ms) => (ms / 84.2) * 130;
  el.innerHTML = svg(400, 215, `<style>.k{font:600 10.5px 'Inter Tight Variable',sans-serif;fill:rgba(243,241,236,.6)}.v{font:700 12px 'Inter Tight Variable',sans-serif;fill:${C.paper}}</style>
    <rect x="12" y="16" width="376" height="183" rx="10" fill="#18171a" stroke="rgba(255,255,255,.12)"/>
    <path d="M40 168h330" stroke="rgba(243,241,236,.2)"/>
    ${runs.map(([k, ms], i) => `<rect class="bar" x="${60 + i * 110}" y="${168 - h(ms)}" width="70" height="${h(ms)}" rx="4" fill="${i === 2 ? C.accent : '#55524c'}"/>
      <text x="${95 + i * 110}" y="${160 - h(ms)}" text-anchor="middle" class="v">${ms} ms</text><text x="${95 + i * 110}" y="186" text-anchor="middle" class="k">${k}</text>`).join('')}`);
  const q = gsap.utils.selector(el);
  const tl = gsap.timeline({ repeat: -1, repeatDelay: 2, paused: true });
  tl.fromTo(q('.bar'), { scaleY: 0, transformOrigin: '50% 100%' }, { scaleY: 1, duration: 0.8, stagger: 0.35, ease: 'power3.out' })
    .to(q('.bar'), { scaleY: 0, duration: 0.4 }, '+=2.4');
  return tl;
}

const BUILDERS = { shuttle, site, tabby, vision, tracker, jam, poshan, cluster, shell, mastermind, bellman };

export function mountVisuals(root, { reduced }) {
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const tl = e.target._tl;
      if (!tl || reduced) continue;
      e.isIntersecting ? tl.play() : tl.pause();
    }
  }, { threshold: 0.25 });
  root.querySelectorAll('[data-visual]').forEach((el) => {
    const build = BUILDERS[el.dataset.visual];
    if (!build) return;
    el._tl = build(el);
    // Reduced motion: show the finished state as a still image.
    if (reduced) el._tl.progress(0.6).pause();
    io.observe(el);
  });
}
