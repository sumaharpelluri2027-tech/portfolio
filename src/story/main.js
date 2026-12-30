import { MISSIONS } from './missions.js';
import { startHost } from './host.js';
import { playDriveScore } from './score.js';
// The Sumahar File: identity-scan portrait, declassify-on-scroll, case tabs, voice briefing.
import * as THREE from 'three';

const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* ---------- 1. identity scan: my photo assembles from particles ---------- */
function scan() {
  const cv = $('#scan');
  let r;
  try { r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); } catch { cv.classList.add('fallback'); stamp(); return; }
  const mobile = innerWidth < 900;
  r.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.6 : 2));
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
  cam.position.set(0, 0, 9);
  const img = new Image(); img.src = '/assets/me/clean.webp';
  img.onload = () => {
    const W = mobile ? 120 : 170, H = Math.round(W * img.height / img.width);
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, W, H);
    const d = x.getImageData(0, 0, W, H).data;
    const tgt = [], col = [], lum = [];
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const k = (j * W + i) * 4, R = d[k], G = d[k + 1], B = d[k + 2];
      const l = (0.3 * R + 0.59 * G + 0.11 * B) / 255;
      if (R > 232 && G > 232 && B > 232) continue; // white backdrop
      tgt.push((i / W - 0.5) * 4.6, -(j / H - 0.48) * 4.6 * H / W, (l - 0.5) * 0.5);
      lum.push(l);
    }
    const N = lum.length, start = new Float32Array(N * 3), end = new Float32Array(tgt), L = new Float32Array(lum), seed = new Float32Array(N);
    for (let n = 0; n < N; n++) {
      const a = Math.random() * Math.PI * 2, rr = 4 + Math.random() * 6;
      start.set([Math.cos(a) * rr, (Math.random() - 0.5) * 9, Math.sin(a) * rr - 2], n * 3); seed[n] = Math.random();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(end, 3));
    g.setAttribute('start', new THREE.BufferAttribute(start, 3));
    g.setAttribute('lum', new THREE.BufferAttribute(L, 1));
    g.setAttribute('seed', new THREE.BufferAttribute(seed, 1));
    const u = { p: { value: still ? 1 : 0 }, t: { value: 0 }, scanY: { value: 3 }, px: { value: r.getPixelRatio() } };
    const m = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false,
      vertexShader: `uniform float p,t,scanY,px;attribute vec3 start;attribute float lum,seed;varying float vL;varying float vS;
        void main(){float k=clamp(p*1.25-seed*0.25,0.,1.);k=k*k*(3.-2.*k);vec3 q=mix(start,position,k);
          q.x+=sin(t*.8+seed*20.)*.012;q.y+=cos(t*.7+seed*17.)*.012;
          vL=lum;vS=smoothstep(.18,0.,abs(q.y-scanY));vec4 mv=modelViewMatrix*vec4(q,1.);gl_Position=projectionMatrix*mv;
          gl_PointSize=(1.6+lum*1.9+vS*2.5)*px*(9./-mv.z);}`,
      fragmentShader: `varying float vL;varying float vS;void main(){vec2 c=gl_PointCoord-.5;if(length(c)>.5)discard;
          vec3 dark=vec3(.36,.24,.10),amber=vec3(.98,.80,.46);vec3 col=mix(dark,amber,pow(vL,.8));col=mix(col,vec3(1.,.95,.8),vS*.7);
          gl_FragColor=vec4(col,.55+vL*.45);}` });
    const pts = new THREE.Points(g, m); scene.add(pts);
    if (mobile) pts.position.y = 0.15;
    const size = () => { const w = cv.clientWidth, h = cv.clientHeight; r.setSize(w, h, false); cam.aspect = w / h; cam.position.z = w / h < 0.9 ? 8.2 : 7.6; cam.updateProjectionMatrix(); };
    size(); new ResizeObserver(size).observe(cv);
    let mx = 0, my = 0; addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; });
    const t0 = performance.now(); let stamped = false, visible = true;
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(cv);
    (function f(now) {
      requestAnimationFrame(f); if (!visible) return;
      const s = (now - t0) / 1000; u.t.value = s;
      if (!still) u.p.value = Math.min(1, s / 2.6);
      u.scanY.value = still ? 9 : (s < 3.4 ? 2.8 - s * 1.75 : 9);
      if (u.p.value >= 1 && !stamped) { stamped = true; stamp(); }
      pts.rotation.y += ((mx * 0.5) - pts.rotation.y) * 0.05; pts.rotation.x += ((my * 0.25) - pts.rotation.x) * 0.05;
      r.render(scene, cam);
    })(t0);
  };
  img.onerror = () => { cv.classList.add('fallback'); stamp(); };
}
function stamp() { $('#stamp').classList.add('on'); setTimeout(() => document.querySelector('.hero').classList.add('revealed'), still ? 0 : 600); }
/* ---------- 1b. opening titles: my BAJA buggy drives through four chapter gates, then the page opens ---------- */
const CHAPTERS = [
  { word: 'ENGINEER', line: "VIT · MECHANICAL · ENDURO STUDENT INDIA", big: 'All India Rank 8', img: '' },
  { word: 'ANALYST', line: 'MYNTRA · CONVERSION-FUNNEL ANALYSIS', big: 'Deck reached the CEO', img: '' },
  { word: 'OPERATOR', line: 'RABBIT INVEST · 2ND HIRE → LEAD', big: '₹2,000 Cr platform', img: '' },
  { word: 'BUILDER', line: "MASTERS' UNION · AI PRODUCTS", big: 'NutriSathi, live', img: '' },
];
function intro() {
  const el = $('#intro');
  let seen = false; try { seen = sessionStorage.getItem('introSeen') === '1'; } catch {}
  if (still || seen || !el || /^#file-/.test(location.hash)) { el && el.classList.add('gone'); scan(); return; }
  document.documentElement.style.overflow = 'hidden';
  el.style.setProperty('--x', innerWidth / 2 + 'px'); el.style.setProperty('--y', innerHeight / 2 + 'px');
  const full = Math.hypot(innerWidth, innerHeight) / 2 + 40;
  let music = null, drive = null, over = false, hintT = 0;
  let raf = 0; const tweenR = (to, ms) => { cancelAnimationFrame(raf); const from = parseFloat(el.style.getPropertyValue('--r')) || 0, t0 = performance.now();
    (function f(now) { const k = Math.min(1, (now - t0) / ms), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; el.style.setProperty('--r', from + (to - from) * e + 'px'); if (k < 1) raf = requestAnimationFrame(f); })(t0); };
  const finish = (fast) => {
    if (over) return; over = true; try { sessionStorage.setItem('introSeen', '1'); } catch {}
    clearTimeout(hintT); scan(); $('#igate').classList.add('off'); $('#ihint').classList.remove('on');
    if (music) fast ? music.stop() : setTimeout(() => music.stop(), 3000);
    tweenR(full, fast ? 450 : 1000);
    setTimeout(() => { if (drive) drive.stop(); el.classList.add('gone'); document.documentElement.style.overflow = ''; }, (fast ? 450 : 1000) + 40);
  };
  const start = async () => {
    $('#igate').classList.add('off');
    try { music = playDriveScore(); window.__score = music; } catch {}
    try { await document.fonts.ready; } catch {}
    let mod; try { mod = await import('./drive.ts'); } catch { finish(true); return; }
    try {
      drive = mod.startDrive($('#drive'), CHAPTERS, {
        onGate(i) { const c = CHAPTERS[i], ch = $('#ich'); ch.classList.remove('on'); void ch.offsetWidth;
          ch.querySelector('small').textContent = 'CHAPTER 0' + (i + 1); ch.querySelector('b').textContent = c.word; ch.querySelector('span').textContent = c.line; ch.querySelector('em').textContent = c.big; ch.classList.add('on');
          clearInterval(window.__ty); const PL = ['VELLORE · 2018–22', 'BENGALURU · 2022', 'NEW DELHI · 2024–26', 'GURUGRAM · 2026–']; if (PL[i]) $('#icode').textContent = 'NOW ENTERING: ' + PL[i];
          if (music) music.gate(i); },
        onFx(name, d) { if (music && music.sfx) music.sfx(name, d); },
        onBoost(on) { $('#ihint').classList.toggle('b', on); $('#ihint').textContent = on ? 'BOOST' : 'HOLD TO BOOST · DRAG TO STEER'; if (music) music.boost(on); },
        onFinale() { $('#ihint').classList.remove('on'); $('#ich').classList.remove('on'); $('#iname').classList.add('on'); if (music) music.finale(); setTimeout(() => finish(false), 3600); },
      });
    } catch { finish(true); return; }
    $('#ihint').classList.add('on'); hintT = setTimeout(() => $('#ihint').classList.remove('on'), 6000);
    const code = 'MISSION: MEET THE OPERATOR · SRIKAKULAM'; let i = 0; const ty = window.__ty = setInterval(() => { $('#icode').textContent = code.slice(0, ++i); if (i >= code.length) clearInterval(ty); }, 30);
  };
  $('#igo').addEventListener('click', start);
  $('#igo').focus();
  $('#iskip').addEventListener('click', () => finish(true));
  addEventListener('keydown', function k(e) { if (e.key === 'Escape') { removeEventListener('keydown', k); finish(true); } });
}
intro();

/* ---------- 2. declassify on scroll: redaction bars lift, highlighter swipes ---------- */
const io = new IntersectionObserver((es) => es.forEach((e) => {
  if (!e.isIntersecting) return;
  const el = e.target; io.unobserve(el);
  setTimeout(() => el.classList.add('on'), +(el.dataset.d || 0));
  if (el.classList.contains('ct')) count(el);
}), { rootMargin: '0px 0px -12% 0px' });
$$('.rd').forEach((el, i) => { el.dataset.d = 250 + (i % 2) * 350; io.observe(el); });
$$('mark').forEach((el) => { el.dataset.d = 200; io.observe(el); });
$$('.ct').forEach((el) => io.observe(el));
function count(el) {
  if (still) return;
  const to = +el.dataset.to, pre = el.dataset.pre || '', suf = el.dataset.suf || '', t0 = performance.now();
  const fmt = (v) => pre + Math.round(v).toLocaleString('en-IN') + suf;
  (function f(now) { const k = Math.min(1, (now - t0) / 1300), e = 1 - Math.pow(1 - k, 3); el.textContent = fmt(to * e); if (k < 1) requestAnimationFrame(f); })(t0);
}

/* ---------- 3. mission select ---------- */
const tabs = $$('.m');
function openTab(i, focus) {
  tabs.forEach((t, k) => { t.setAttribute('aria-selected', k === i); t.tabIndex = k === i ? 0 : -1; $('#' + t.getAttribute('aria-controls')).classList.toggle('on', k === i); });
  if (focus) tabs[i].focus();
  if (window.__arc) window.__arc(i);
  $$('#mp' + (i + 1) + ' mark').forEach((m) => setTimeout(() => m.classList.add('on'), 250));
}
tabs.forEach((t, i) => {
  t.addEventListener('click', () => openTab(i));
  t.addEventListener('keydown', (e) => { if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); openTab((i + 1) % tabs.length, true); } if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); openTab((i + tabs.length - 1) % tabs.length, true); } });
});

/* ---------- 3b. Q Branch: the car, loaded when it comes near the screen ---------- */
let qb = null, PARTS = null;
function showPart(id) {
  const p = PARTS[id]; $('#pk').textContent = (p.name + ' · ' + p.skill).toUpperCase(); $('#pb').textContent = p.big; $('#pl').textContent = p.label; $('#pd').textContent = p.text;
  const g = $('#pgo'); g.hidden = false; g.textContent = p.go.id === 'record' ? 'See where I\'ve worked →' : 'See the mission →'; g.onclick = () => { if (p.go.tab !== undefined) openTab(p.go.tab); $('#' + p.go.id).scrollIntoView({ behavior: still ? 'auto' : 'smooth' }); };
  $$('.chips button').forEach((b) => b.classList.toggle('on', b.dataset.p === id)); $('#hint').style.opacity = 0;
  if (qb) qb.select(id);
}
const qo = new IntersectionObserver(async ([e]) => {
  if (!e.isIntersecting) return; qo.disconnect();
  const mod = await import('./qbranch.ts'); PARTS = mod.PARTS;
  showPart('brakes'); try { qb = mod.startQBranch($('#buggy'), showPart); } catch { $('#buggy').style.display = 'none'; }
}, { rootMargin: '400px' });
qo.observe($('#car'));
$$('.chips button').forEach((b) => b.addEventListener('click', async () => { if (!PARTS) PARTS = (await import('./qbranch.ts')).PARTS; showPart(b.dataset.p); }));

/* ---------- 4. voice: one unlocked player, single clips and the 60-second briefing ---------- */
const player = new Audio(); player.preload = 'none';
const BRIEF = [
  { k: 'story-1', step: 'WHO I AM', t: "Hi, I'm Sumahar. I make businesses run better.", go: '#who' },
  { k: 'story-2', step: 'WHERE I STARTED', t: 'Mechanical engineer from VIT. Our BAJA buggy ranked eighth in India.', go: '#record' },
  { k: 'story-3', step: 'FIRST JOB', t: 'Then Myntra. My funnel analysis reached a CEO-level budget call.', go: '#record' },
  { k: 'story-5', step: 'THE BIG ONE', t: 'At Rabbit Invest, I built ops from zero and made the case for B2B2C. The platform grew to two thousand crore in assets.', go: '#work', tab: 0 },
  { k: 'story-6', step: 'NOW', t: "Now at Masters' Union: shipping AI products, and leading the AI Wing.", go: '#work', tab: 1 },
  { k: 'tour-5b', step: 'SELLING', t: 'I also sold for our D2C brand, Decco Store.', go: '#work', tab: 3 },
  { k: 'me/v07', step: 'RABBIT INVEST', t: 'Then I owned the outcome: AUM accuracy 50% to 95%, turnaround 5 days to half a day, ₹2,000 crore AUM.' },
  { k: 'me/v08', step: 'DECCO STORE', t: "Seven of us set up a Decco Store stall in Gurugram. ₹4 lakh in revenue." },
  { k: 'tour-6a', step: 'YOUR MOVE', t: 'And my CV, email and WhatsApp are here.', go: '#contact' },
];
const bar = $('#brief'), cap = $('#bcap'), stepEl = $('#bstep');
let run = 0;
function play(key, text, label) {
  return new Promise((res) => {
    cap.textContent = text || ''; stepEl.textContent = label || 'IN MY VOICE'; bar.classList.add('on');
    player.src = `/assets/voice/${key}.mp3`; player.currentTime = 0;
    const done = () => { player.onended = player.onerror = null; res(); };
    player.onended = done; player.onerror = done;
    player.play().catch(done);
  });
}
function stop() { run++; player.pause(); bar.classList.remove('on'); }
async function briefing() {
  const id = ++run;
  for (const s of BRIEF) {
    if (id !== run) return;
    const el = $(s.go); if (el) el.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
    if (s.tab !== undefined) openTab(s.tab);
    await play(s.k, s.t, s.step);
    await new Promise((r) => setTimeout(r, 350));
  }
  if (id === run) bar.classList.remove('on');
}

$('#bstop').addEventListener('click', stop);
$$('[data-clip]').forEach((b) => b.addEventListener('click', async () => {
  const id = ++run; const s = BRIEF.find((x) => x.k === b.dataset.clip);
  await play(b.dataset.clip, s ? s.t : '', 'IN MY VOICE'); if (id === run) bar.classList.remove('on');
}));

/* ---------- 5. skip to the work ---------- */
const skip = $('#skip');

$('#skipX').addEventListener('click', () => skip.classList.remove('on'));
const qvb = document.getElementById('qvBtn'); if (qvb) qvb.addEventListener('click', () => { skip.classList.add('on'); skip.scrollTop = 0; $('#skipX').focus(); });
addEventListener('keydown', (e) => { if (e.key === 'Escape') { skip.classList.remove('on'); stop(); } });

/* ---------- 6. top-bar section highlight ---------- */
const links = $$('.bar nav a'), hl = $('.bar .hl');
const slide = () => { const a = links.find((x) => x.classList.contains('on')); if (!hl) return; hl.style.width = a ? a.offsetWidth + 'px' : '0'; if (a) hl.style.transform = `translateX(${a.offsetLeft}px)`; };
addEventListener('resize', slide);
const so = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) links.forEach((a) => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id)); slide(); }), { rootMargin: '-45% 0px -50% 0px' });
['who', 'record', 'work', 'car'].forEach((id) => { const e = $('#' + id); if (e) so.observe(e); });

/* ---------- 7. my story: the buggy drives the chapters as you scroll; "Play my story" narrates them ---------- */
(() => {
  const sec = $('#record'), car = $('#rtcar'), pans = $$('.pan'), stops = $$('.st2'), close = $('#rtclose');
  if (!sec || !pans.length) return;
  const X = stops.map((s) => parseFloat(s.style.getPropertyValue('--x')));
  const carX = (i) => { // panels that share a stop spread out along the road towards the next stop
    const st = +pans[i].dataset.stop, same = pans.filter((p) => +p.dataset.stop === st), k = same.indexOf(pans[i]);
    const next = X[st + 1] !== undefined ? X[st + 1] : X[st];
    return X[st] + (next - X[st]) * 0.7 * (k / Math.max(1, same.length));
  };
  const RY = (x) => 112 + 12 * Math.sin(x * 0.1 + 0.5); // same road curve as the SVG
  const placeCar = (x) => {
    const W = car.parentElement.clientWidth || 1000, y = RY(x), sl = (1.2 * Math.cos(x * 0.1 + 0.5)) / (W / 100);
    car.style.top = (y - 50) + 'px'; car.style.transform = `translateX(-50%) rotate(${Math.atan(sl).toFixed(3)}rad)`;
    const r = document.getElementById('jdoneR'); if (r) r.style.width = (x * 10) + 'px';
    $$('.zt').forEach((z) => z.classList.toggle('lit', +z.dataset.a <= x));
    if (dust) dust.style.top = y + 'px';
  };
  const FLOW = () => innerWidth >= 901 && sec.classList.contains('rflow');
  const stage = sec.querySelector('.stage');
  const PAL = ['#ff9a5a', '#d9733f', '#c0479a', '#6a5fb0', '#1f9a8e', '#3a78e0', '#e8b65a'];
  const HEAR = '▶ Hear it <small>in my voice</small>'; let hearing = null;
  pans.forEach((p, k) => {
    if (k % 2) p.classList.add('flip'); p.style.setProperty('--tint', PAL[+p.dataset.stop] || '#e8b65a');
    const t = p.querySelector('.ptx'), md = p.querySelector('.pmed');
    const toggle = () => { const o = p.classList.toggle('open'); $$('.rd,.rdc', p).forEach((x) => { x.textContent = o ? (x.classList.contains('rd') ? 'Close the file ↑' : 'Close') : (x.classList.contains('rd') ? 'Read the file ↓' : 'Read it'); }); };
    if (md) {
      md.dataset.file = 'FILE ' + String(k).padStart(2, '0'); if (md.firstElementChild && md.firstElementChild.tagName === 'IMG') md.classList.add('photo');
      const bar = document.createElement('div'); bar.className = 'cardbar';
      if (p.dataset.audio) { const b = document.createElement('button'); b.type = 'button'; b.className = 'hear'; b.innerHTML = HEAR; b.addEventListener('click', () => hear(k, b)); bar.appendChild(b); }
      if (t && t.querySelector('.beats')) { const r = document.createElement('button'); r.type = 'button'; r.className = 'rdc'; r.textContent = 'Read it'; r.addEventListener('click', toggle); bar.appendChild(r); } md.appendChild(bar);
    }
    if (t && t.querySelector('.beats')) { const r = document.createElement('button'); r.type = 'button'; r.className = 'rd'; r.textContent = 'Read the file ↓'; r.addEventListener('click', toggle); t.appendChild(r); }
  });
  const jd = document.createElement('nav'); jd.className = 'jdots'; jd.setAttribute('aria-label', 'Jump to a chapter');
  pans.forEach((p, k) => { const b = document.createElement('button'); b.type = 'button'; const t = (p.querySelector('.ptx h3') || {}).textContent || ''; b.dataset.t = String(k).padStart(2, '0') + ' · ' + ((p.querySelector('.ptx small') || {}).textContent || '').split('·').slice(-1)[0].trim(); b.setAttribute('aria-label', 'Chapter ' + k + ': ' + t); b.addEventListener('click', () => (p.querySelector('.ptx') || p).scrollIntoView({ behavior: 'smooth', block: 'center' })); jd.appendChild(b); });
  const rhr = sec.querySelector('.rt-hr'); if (rhr) rhr.prepend(jd);
  const NS = 'http://www.w3.org/2000/svg', rsvg = document.createElementNS(NS, 'svg'); rsvg.setAttribute('class', 'fl-road'); rsvg.setAttribute('aria-hidden', 'true');
  const sLayer = document.createElement('div'); sLayer.setAttribute('aria-hidden', 'true');
  let rp = null, rlen = 0;
  const build = () => {
    if (!FLOW()) return;
    if (rsvg.parentElement !== stage) { stage.prepend(rsvg); stage.appendChild(sLayer); }
    if (car.parentElement !== stage) stage.appendChild(car);
    const W = stage.clientWidth, H = stage.clientHeight, cx = W / 2, A = Math.min(70, W * 0.05);
    rsvg.setAttribute('viewBox', `0 0 ${W} ${H}`); rsvg.style.height = H + 'px';
    const wp = pans.map((p, k) => [cx + (k % 2 ? A : -A), p.offsetTop + p.offsetHeight * 0.42]);
    const pts = [[cx, 0], ...wp, [cx, H]];
    let d = `M${pts[0][0]},${pts[0][1]}`;
    for (let k = 1; k < pts.length; k++) { const [x0, y0] = pts[k - 1], [x1, y1] = pts[k], h = (y1 - y0) / 2; d += ` C${x0},${y0 + h} ${x1},${y1 - h} ${x1},${y1}`; }
    rsvg.innerHTML = `<path d="${d}" fill="none" stroke="#070a0b" stroke-width="46" stroke-linecap="round" opacity=".8"/><path d="${d}" fill="none" stroke="#3a4448" stroke-width="34"/><path d="${d}" fill="none" stroke="#182023" stroke-width="30"/><path d="${d}" fill="none" stroke="#4a5458" stroke-width="2" stroke-dasharray="16 16"/><path d="${d}" fill="none" stroke="#e8b65a" stroke-width="30" stroke-opacity=".07" class="fl-wash"/><path class="fl-done" d="${d}" fill="none" stroke="#e8b65a" stroke-width="3.5" style="filter:drop-shadow(0 0 6px rgba(232,182,90,.9))"/>`;
    rp = rsvg.querySelector('.fl-done'); rlen = rp.getTotalLength(); rp.style.strokeDasharray = rlen + ' ' + rlen;
    const wash = rsvg.querySelector('.fl-wash'); wash.style.strokeDasharray = rlen + ' ' + rlen;
    sLayer.innerHTML = ''; let last = -1;
    pans.forEach((p, k) => {
      const st = +p.dataset.stop, first = st !== last; last = st; const li = stops[st], img = li && li.querySelector('img');
      const el = document.createElement('div'); el.className = 'fl-stop' + (first ? '' : ' dot'); el.dataset.k = k;
      el.style.left = wp[k][0] + 'px'; el.style.top = wp[k][1] + 'px';
      el.innerHTML = first && li ? `<i>${img ? `<img src="${img.getAttribute('src')}" alt="">` : String(st).padStart(2, '0')}</i><b>${li.querySelector('em').textContent} · ${li.querySelector('b').textContent.replace('→ ', '')}</b>` : '<i></i>';
      sLayer.appendChild(el);
    });
    if (!stage.querySelector('.anno')) { const a1 = document.createElement('div'); a1.className = 'anno a1'; a1.innerHTML = 'start here<svg width="60" height="40" viewBox="0 0 60 40"><path d="M4 4c10 18 26 28 48 30m0 0-9-7m9 7-10 4" fill="none" stroke="#cfa865" stroke-width="2" stroke-linecap="round"/></svg>'; const a2 = document.createElement('div'); a2.className = 'anno a2'; a2.textContent = 'scroll to drive ↓'; stage.append(a1, a2); }
    const a1 = stage.querySelector('.a1'), a2 = stage.querySelector('.a2'); a1.style.left = (wp[0][0] + 70) + 'px'; a1.style.top = (wp[0][1] - 150) + 'px'; a2.style.left = (cx + 40) + 'px'; a2.style.top = '4px';
    flowUpd();
  };
  const flowUpd = () => {
    if (!rp) return;
    const yv = innerHeight * 0.5 - stage.getBoundingClientRect().top;
    let lo = 0, hi = rlen; for (let n = 0; n < 20; n++) { const mid = (lo + hi) / 2; if (rp.getPointAtLength(mid).y < yv) lo = mid; else hi = mid; }
    const L = Math.max(0, Math.min(rlen, lo)), P = rp.getPointAtLength(L), Q = rp.getPointAtLength(Math.min(rlen, L + 6));
    rp.style.strokeDashoffset = rlen - L; rsvg.querySelector('.fl-wash').style.strokeDashoffset = rlen - L;
    const dx = Q.x - P.x, dy = Q.y - P.y, f = dx < -0.2 ? -1 : 1, tilt = Math.max(-14, Math.min(14, Math.atan2(dy, Math.abs(dx) + 4) * 57.3 * 0.2));
    car.style.opacity = L > rlen - 30 ? '0' : '1'; car.dataset.f = f; car.style.transform = `translate(${(P.x - 48).toFixed(1)}px,${(P.y - 50).toFixed(1)}px) scaleX(${f}) rotate(${tilt.toFixed(1)}deg)`;
    sec.classList.toggle('deep', stage.getBoundingClientRect().top < 170);
    let i = 0; pans.forEach((p, k) => { const t = p.getBoundingClientRect().top; if (t < innerHeight * 0.55) i = k; if (t < innerHeight * 0.85) p.classList.add('seen'); });
    pans.forEach((p, k) => p.classList.toggle('cur', k === i));
    jd.querySelectorAll('button').forEach((b, k) => { b.classList.toggle('on', k < i); b.classList.toggle('here', k === i); });
    sLayer.querySelectorAll('.fl-stop').forEach((e) => { const k = +e.dataset.k; e.classList.toggle('lit', k <= i); e.classList.toggle('here', k === i); });
    show(i);
  };
  if (window.ResizeObserver) { let raf = 0; new ResizeObserver(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(build); }).observe(stage); }
  addEventListener('load', build);
  let cur = -1, side = false, host = null; const seen = new Set();
  const hlv = $('#hlv'), hxp = $('#hxp'), hsk = $('#hsk'), toast = $('#toast'), lms = $$('.lm'), dust = $('#dust');
  let tT = 0, goT = 0;
  const pop = (txt) => { if (!toast || (host && host.badge(txt))) return; toast.querySelector('b').textContent = txt; toast.classList.add('on'); clearTimeout(tT); tT = setTimeout(() => toast.classList.remove('on'), 2600); };
  const countUp = (b) => { // count the first number in a stat up from zero
    const t = b.dataset.t || (b.dataset.t = b.textContent); const m = t.match(/[\d,.]+/); if (!m || still) return;
    const n = parseFloat(m[0].replace(/,/g, '')), dec = (m[0].split('.')[1] || '').length, comma = m[0].includes(','), t0 = performance.now();
    const f = (now) => { const k = Math.min(1, (now - t0) / 900), v = n * (1 - Math.pow(1 - k, 3));
      let s = v.toFixed(dec); if (comma) s = Number(s).toLocaleString('en-IN'); b.textContent = t.replace(m[0], s); if (k < 1) requestAnimationFrame(f); };
    requestAnimationFrame(f);
  };
  const setSide = (on) => { if (FLOW()) return; if (on === side) return; side = on; pans.forEach((p, k) => p.classList.toggle('side', on && k === cur && p.dataset.sq)); };
  const show = (i) => {
    if (i === cur) return; const prev = cur; cur = i; side = null;
    pans.forEach((p, k) => { if (FLOW()) { if (k === i) p.classList.add('on'); } else p.classList.toggle('on', k === i); }); setSide(false);
    const st = +pans[i].dataset.stop; stops.forEach((s, k) => { s.classList.toggle('on', k === st); s.classList.toggle('passed', k < st); });
    const x = carX(i); if (!FLOW()) { car.style.left = x + '%'; placeCar(x); }
    const vi = Math.min(st, 5), VL = ['STUDENT', 'ENGINEER', 'ANALYST', 'PROJECT ENGINEER', 'OPERATOR', 'BUILDER'];
    $$('.vh', car).forEach((v) => v.classList.toggle('on', +v.dataset.v === vi));
    let vl = car.querySelector('.vlab'); if (!vl) { vl = document.createElement('span'); vl.className = 'vlab'; car.appendChild(vl); } vl.textContent = VL[vi]; lms.forEach((l) => l.classList.toggle('lit', +l.dataset.x <= x + 1));
    if (prev >= 0 && !still && !FLOW()) { car.classList.add('go'); clearTimeout(goT); goT = setTimeout(() => car.classList.remove('go'), 500);
      if (dust) { dust.style.left = x + '%'; for (let k = 0; k < 4; k++) { const d = document.createElement('i'); d.style.left = (-40 - k * 8) + 'px'; d.style.animationDelay = k * 60 + 'ms'; dust.appendChild(d); setTimeout(() => d.remove(), 1000); } } }
    close.classList.toggle('on', i === pans.length - 1);
    $$('mark', pans[i]).forEach((m) => m.classList.add('on'));
    if (hlv) { hlv.textContent = String(i).padStart(2, '0'); hxp.style.width = ((i + 1) / pans.length * 100) + '%';
      hsk.innerHTML = pans.slice(0, i + 1).map((p, k) => p.dataset.skill ? `<em class="${k === i && !seen.has(i) ? 'new' : ''}">${p.dataset.skill}</em>` : '').join(''); }
    const pb = pans[i].querySelector('.pbig b'); if (pb && !seen.has(i)) countUp(pb);
    if (host) host.chapter(i);
    if (!seen.has(i) && pans[i].dataset.ach && prev >= 0) { pop(pans[i].dataset.ach);
      const lf = $('#lflash'); if (lf && !still) { lf.querySelector('b').textContent = 'LEVEL ' + String(i).padStart(2, '0') + ' · ' + (stops[st] ? stops[st].querySelector('em').textContent : ''); lf.classList.remove('on'); void lf.offsetWidth; lf.classList.add('on'); } }
    seen.add(i);
  };
  const upd = () => {
    if (FLOW()) { flowUpd(); return; }
    if (innerWidth < 900 || document.body.classList.contains('speaking')) return;
    const top = sec.getBoundingClientRect().top, span = sec.offsetHeight - innerHeight;
    const p = Math.max(0, Math.min(0.999, -top / span)), f = p * pans.length, i = Math.floor(f); sec.classList.toggle('deep', p > 0.015);
    show(i); setSide(f - i > 0.55);
  };
  addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd(); if (cur < 0) show(0);
  const scrollToPanel = (i, at = 0.3) => {
    if (FLOW()) { const el = at > 0.5 ? (pans[i].querySelector('.sq') || pans[i]) : (pans[i].querySelector('.ptx') || pans[i]); el.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'center' }); return; }
    if (innerWidth < 900) { pans[i].scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'center' }); return; }
    const span = sec.offsetHeight - innerHeight; window.scrollTo({ top: sec.offsetTop + span * ((i + at) / pans.length), behavior: still ? 'auto' : 'smooth' });
  };

  // narration: an AI voice for now (the browser's), my own recordings can replace it later
  const synth = window.speechSynthesis; let token = 0;
  const pickVoice = () => { const v = synth ? synth.getVoices() : []; return v.find((x) => /en-IN/i.test(x.lang)) || v.find((x) => /en-GB/i.test(x.lang)) || v.find((x) => /^en/i.test(x.lang)) || null; };
  let cur_audio = null;
  // soft original music bed under my voice: dips while I speak
  const bed = new Audio('/assets/voice/bed.mp3'); bed.loop = true; bed.volume = 0; let bedT = 0;
  const bedTo = (v, ms = 600) => { clearInterval(bedT); const s = bed.volume, t0 = performance.now(); bedT = setInterval(() => { const k = Math.min(1, (performance.now() - t0) / ms); bed.volume = s + (v - s) * k; if (k >= 1) { clearInterval(bedT); if (v === 0) bed.pause(); } }, 30); };
  const bedOn = () => { if (bed.paused) bed.play().catch(() => {}); bedTo(0.32); };
  const bedOff = () => bedTo(0, 900);
  const speak = (text) => new Promise((res) => {
    if (!synth) { setTimeout(res, Math.max(2500, text.length * 55)); return; }
    const u = new SpeechSynthesisUtterance(text); const v = pickVoice(); if (v) u.voice = v; u.rate = 1; u.pitch = 1;
    let done = false; const fin = () => { if (!done) { done = true; res(); } };
    u.onend = fin; u.onerror = fin; setTimeout(fin, Math.max(4000, text.length * 95));
    synth.speak(u);
  });
  // my own recorded voice first; captions follow the sentence being spoken; the browser voice only if the file fails
  const say = (text, src) => new Promise((res) => {
    if (!src) { speak(text).then(res); return; }
    const parts = text.match(/[^.!?]+[.!?]*\s*/g) || [text]; const tot = parts.reduce((a, b) => a + b.length, 0);
    const a = new Audio(src); cur_audio = a; let done = false; if (host) host.speak(a, src); bedOn(); bedTo(0.11, 400);
    const fin = () => { if (!done) { done = true; cur_audio = null; if (host) host.quiet(); bedTo(0.3, 500); res(); } };
    a.ontimeupdate = () => { const bt = document.getElementById('btime'); if (bt) bt.textContent = new Date(a.currentTime * 1000).toISOString().slice(14, 19); if (!a.duration) return; const at = (a.currentTime / a.duration) * tot; let c = 0; for (const s of parts) { c += s.length; if (c >= at) { bcap.textContent = s.trim(); if (host) host.caption(s.trim()); break; } } };
    a.onended = fin; a.onerror = () => { if (!done) speak(text).then(fin); };
    a.play().catch(() => { if (!done) speak(text).then(fin); });
  });
  const bar = $('#brief'), bcap = $('#bcap'), bstep = $('#bstep');
  const stopStory = () => { bedOff(); bar.classList.remove('story'); $$('.hear').forEach((x) => { x.classList.remove('on'); x.innerHTML = HEAR; }); hearing = null; token++; if (synth) synth.cancel(); if (cur_audio) { cur_audio.pause(); cur_audio.onended && cur_audio.onended(); } bar.classList.remove('on'); document.body.classList.remove('speaking'); $('#playStory').innerHTML = '▶ Play my story <span>in my voice · 4 min</span>'; };
  let idx = 0, skipTo = null;
  const skip = (d) => { if (!document.body.classList.contains('speaking')) return; skipTo = Math.max(0, Math.min(pans.length - 1, idx + d)); if (cur_audio) { cur_audio.pause(); cur_audio.onended && cur_audio.onended(); } else if (synth) synth.cancel(); };
  const playStory = async () => {
    if (document.body.classList.contains('speaking')) { stopStory(); return; }
    stopStory(); const me = ++token; document.body.classList.add('speaking'); bar.classList.add('story'); $('#playStory').innerHTML = '■ Stop';
    idx = 0; skipTo = null;
    while (idx < pans.length) {
      if (me !== token) return;
      const i = idx; scrollToPanel(i); await new Promise((r) => setTimeout(r, 700)); if (me !== token) return; show(i); setSide(false);
      bstep.textContent = 'FILE ' + String(i).padStart(2, '0') + ' · ' + ((pans[i].querySelector('.ptx small').textContent || '').split('·').slice(-1)[0].trim() || 'MY STORY');
      bcap.textContent = pans[i].dataset.say; bar.classList.add('on');
      await say(pans[i].dataset.say, pans[i].dataset.audio);
      for (const [src, txt] of JSON.parse(pans[i].dataset.seq || '[]')) { if (me !== token || skipTo !== null) break; bcap.textContent = txt; await say(txt, src); }
      if (skipTo !== null) { idx = skipTo; skipTo = null; continue; }
      const sq = pans[i].querySelector('.sq');
      if (sq && me === token) { scrollToPanel(i, 0.8); setSide(true); bstep.textContent = 'FILE ' + String(i).padStart(2, '0') + ' · SIDE QUEST'; bcap.textContent = sq.dataset.say; await say(sq.dataset.say, sq.dataset.audio); }
      if (skipTo !== null) { idx = skipTo; skipTo = null; continue; }
      await new Promise((r) => setTimeout(r, 300)); idx++;
    }
    if (me === token) stopStory();
  };
  $('#bprev').addEventListener('click', () => skip(-1)); $('#bnext').addEventListener('click', () => skip(1));
  const hear = async (k, b) => {
    if (hearing === b) { stopStory(); return; }
    stopStory(); const me = token; hearing = b; b.classList.add('on'); b.innerHTML = '■ Stop';
    bar.classList.add('on'); bstep.textContent = 'IN MY VOICE'; bcap.textContent = pans[k].dataset.say;
    await say(pans[k].dataset.say, pans[k].dataset.audio);
    const sq = pans[k].querySelector('.sq');
    if (sq && sq.dataset.audio && me === token) { bstep.textContent = 'SIDE QUEST'; bcap.textContent = sq.dataset.say; await say(sq.dataset.say, sq.dataset.audio); }
    if (me === token) stopStory();
  };
  host = startHost({ sec, pans, still, stop: () => stopStory(), hearChapter: (k) => { const b = pans[k].querySelector('.hear'); if (b) hear(k, b); } });
  host.chapter(Math.max(0, cur));
  $('#playStory').addEventListener('click', playStory);
  $('#briefBtn').addEventListener('click', () => { sec.scrollIntoView({ behavior: still ? 'auto' : 'smooth' }); setTimeout(playStory, 600); });
  $('#bstop').addEventListener('click', stopStory);
  if (synth) synth.getVoices();
})();

/* ---------- side missions: filter by skill, open a mission file with the short journey ---------- */
(() => {
  const grid = $('#sm2grid'); if (!grid) return;
  const nice = (t) => t.replace(/&#x27;/g, "'").split(' ').map((w) => /[a-z]/.test(w) || /^(VIT|AI|ODC|101)$/.test(w) || !/[A-Z]/.test(w) ? w : w === 'OF' ? 'of' : w.split('–').map((x) => x[0] + x.slice(1).toLowerCase()).join('–')).join(' ');
  grid.innerHTML = MISSIONS.map((m, i) => `<article class="sm2" data-k="${m.k}"><button class="sm2-f" data-open="${i}" aria-haspopup="dialog"><span class="sm2-st">${m.st}</span><small>${nice(m.sub)}</small><b>${m.t}</b><span class="sm2-o">${m.o}</span><i class="sm2-x">Open the file →</i></button></article>`).join('');
  const cards = $$('.sm2', grid);
  $$('.sm2-fil button').forEach((b) => b.addEventListener('click', () => {
    $$('.sm2-fil button').forEach((x) => x.classList.toggle('on', x === b));
    const f = b.dataset.f; cards.forEach((c) => c.classList.toggle('off', f !== 'all' && !c.dataset.k.split(' ').includes(f)));
  }));
  const mf = $('#mf'), panel = $('.mf-p', mf), body = $('#mfc'); let cur = -1, opener = null;
  const render = (i) => {
    const m = MISSIONS[i]; cur = i;
    $('#mfn').textContent = `MISSION FILE ${String(i + 1).padStart(2, '0')} / ${MISSIONS.length}`;
    body.innerHTML = `<span class="st">${m.st}</span><small>${m.sub}</small><h3 id="mft">${m.t}</h3><p class="one">${m.o}</p>
      ${m.problem ? `<div class="lab">THE PROBLEM</div><p>${m.problem}</p>` : ''}<p class="role">My role: ${m.role}</p>
      ${m.journey ? `<div class="lab">THE JOURNEY</div><ol class="jr">${m.journey.map((j, k) => `<li style="animation-delay:${0.08 * k + 0.1}s"><i>${k + 1}</i><b>${j[0]}</b><p>${j[1]}</p></li>`).join('')}</ol>
      <div class="lab">THE OUTCOME</div><div class="oc"><b>${m.outcome[0]}</b><span>${m.outcome[1]}</span></div>` : ''}${m.solved ? `<p class="sv">${m.solved}</p>` : ''}${m.next ? `<p class="nx">${m.next}</p>` : ''}
      <div class="lab">THE PROOF</div>${m.proof ? `${(m.proof.pics || []).map((q) => `<figure class="pf"><button class="pf-z" aria-label="Enlarge: ${q[1].replace(/"/g, '')}"><img src="${q[0]}" alt="${q[1].replace(/"/g, '')}" loading="lazy"></button><figcaption>${q[1]}</figcaption></figure>`).join('')}<div class="pf-l">${(m.proof.links || []).map((l) => `<a class="lk2" href="${l[0]}" target="_blank" rel="noopener">${l[1]} ↗</a>`).join('')}</div>` : `<p class="pf-none">${m.none || 'The deck is private to the course.'} <a href="#contact" data-close>Ask me and I&#x27;ll walk you through it →</a></p>`}
      <div class="sk">${m.skills.map((x) => `<em>${x}</em>`).join('')}</div>`;
    $$('[data-close]', body).forEach((x) => x.addEventListener('click', close));
    $$('.pf-z', body).forEach((b) => b.addEventListener('click', () => b.closest('.pf').classList.toggle('big')));
    body.scrollTop = 0;
    if (location.hash !== '#file-' + m.id) history.replaceState(null, '', '#file-' + m.id);
  };
  const open = (i, from) => { opener = from || document.activeElement; mf.hidden = false; document.body.classList.add('mf-open'); render(i); panel.focus(); };
  const close = () => { mf.hidden = true; document.body.classList.remove('mf-open'); history.replaceState(null, '', location.pathname + location.search); if (opener && opener.focus) opener.focus(); };
  grid.addEventListener('click', (e) => { const b = e.target.closest('[data-open]'); if (b) open(+b.dataset.open, b); });
  $$('[data-close]', mf).forEach((x) => x.addEventListener('click', close));
  $('#mfprev').addEventListener('click', () => render((cur - 1 + MISSIONS.length) % MISSIONS.length));
  $('#mfnext').addEventListener('click', () => render((cur + 1) % MISSIONS.length));
  addEventListener('keydown', (e) => {
    if (mf.hidden) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowRight') $('#mfnext').click(); else if (e.key === 'ArrowLeft') $('#mfprev').click();
    else if (e.key === 'Tab') { const f = $$('button, a[href]', panel); if (!f.length) return; const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); } }
  });
  const fromHash = () => { const m = location.hash.match(/^#file-(.+)$/); if (!m) return; const i = MISSIONS.findIndex((x) => x.id === m[1]); if (i >= 0) { $('#side').scrollIntoView(); open(i); } };
  addEventListener('hashchange', fromHash); fromHash();
})();

/* ---------- ask me: questions answered in my own words ---------- */
(() => {
  const btn = document.getElementById('askb'), pane = document.getElementById('askp'); if (!btn || !pane) return;
  const WA = 'https://wa.me/918331957491?text=Hi%20Sumahar%2C%20I%20saw%20your%20portfolio.%20Let%27s%20talk.';
  const QA = [
    ['Why founder\'s office?', ['At Wipro I helped other people hit their numbers. I wanted to own the outcome myself, so I joined Rabbit Invest as its second hire, a week after it started.', 'There I set up operations, fixed the data, and made the case for a new business model. That mix of operations, data and the founder\'s next problem is the work I want, and I want to grow as the company grows.'], '/assets/voice/me/v10.mp3'],
    ['What did you own at Rabbit Invest?', ['Operations, from day one. I picked the exchange, benchmarked the KYC flows and built our fund recommendation engine in 2 to 3 days.', 'Later I automated the data across CAMS, KFin and AMFI, wrote the SOPs, built the team, and was promoted from Senior Associate to Lead.'], '/assets/voice/me/v05.mp3'],
    ['Your biggest result?', ['AUM data accuracy went from 50% to 95%, and turnaround from 5 days to half a day. Sales conversion went from 10% to 50%.', 'The B2B2C platform I made the case for reached 50+ distributors and ₹2,000 Cr AUM.'], '/assets/voice/me/v07.mp3'],
    ['Why an MBA after a job that was going well?', ['I knew operations and data. I wanted other lenses: other functions and other industries. Masters\' Union teaches by doing, which is how I learn best.'], '/assets/voice/me/v08.mp3'],
    ['What are you building now?', ['Fund X-Ray, a mutual fund analyst that explains every number: 305 funds screened, 10 X-rayed. NutriSathi, an AI app for food and nutrition, live on Product Hunt. ShareSafe, a Mac app I built in about 48 hours. And I am VP of the AI & Analytics Wing.', 'Our team also came 2nd runner-up in the Product Growth one-day challenge.'], '/assets/voice/me/v09.mp3'],
    ['Can you work with data?', ['Yes. At Myntra I traced a fall in add-to-cart to purchase by category, product and region, and the deck went to the CEO.', 'At Rabbit I automated the data pipelines in Python and built the dashboards that took conversion from 10% to 50%.'], null],
    ['How do I reach you?', ['WhatsApp is fastest. Bring a problem, and I will come back with where I would look first.'], 'contact'],
  ];
  const qs = document.getElementById('askq'), an = document.getElementById('aska'); let au = null;
  const stopAu = () => { if (au) { au.pause(); au = null; } };
  QA.forEach(([q, a, src], k) => {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = q;
    b.addEventListener('click', () => {
      stopAu(); qs.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b));
      an.innerHTML = a.map((t) => `<p>${t}</p>`).join('');
      if (src === 'contact') an.insertAdjacentHTML('beforeend', `<a class="go" href="${WA}" target="_blank" rel="noopener">WhatsApp ↗</a><a class="go" href="mailto:sumahar.pelluri2027@mastersunion.org">Email ↗</a><a class="go" href="https://www.linkedin.com/in/sumaharpelluri" target="_blank" rel="noopener">LinkedIn ↗</a>`);
      else if (src) { const h = document.createElement('button'); h.className = 'me'; h.type = 'button'; h.textContent = '▶ Hear it in my voice'; h.addEventListener('click', () => { if (au) { stopAu(); h.textContent = '▶ Hear it in my voice'; return; } au = new Audio(src); au.play().catch(() => {}); h.textContent = '■ Stop'; au.onended = () => { au = null; h.textContent = '▶ Hear it in my voice'; }; }); an.appendChild(h); }
    });
    qs.appendChild(b);
  });
  const open = (o) => { pane.hidden = !o; btn.setAttribute('aria-expanded', String(o)); if (!o) stopAu(); else qs.querySelector('button').focus(); };
  btn.addEventListener('click', () => open(pane.hidden));
  document.getElementById('askx').addEventListener('click', () => open(false));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !pane.hidden) open(false); });
})();

/* ---------- photos grow big when you point at them (tap on touch screens) ---------- */
(() => {
  const SEL = '.fp img, .pmed img, .sq-pics img, .wall img, .mf img, .who img, .life img, .qv img, .gallery img, figure img';
  const SKIP = '.plogo, .lrail, .pin, .fl-stop, .orbit, .vh, .msel, .lg, .askp';
  const z = document.createElement('div'); z.className = 'zoomv'; z.setAttribute('aria-hidden', 'true');
  z.innerHTML = '<figure><img alt=""><figcaption></figcaption></figure>'; document.body.appendChild(z);
  const zi = z.querySelector('img'), zc = z.querySelector('figcaption');
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  let t = 0, curEl = null;
  const ok = (el) => el && el.matches && el.matches(SEL) && !el.closest(SKIP) && el.naturalWidth > 120;
  const cap = (el) => { const f = el.closest('figure'); const c = f && f.querySelector('figcaption'); return (c && c.textContent.trim()) || el.alt || ''; };
  const show = (el) => { curEl = el; zi.src = el.currentSrc || el.src; zc.textContent = cap(el); z.classList.add('on'); };
  const hide = () => { clearTimeout(t); curEl = null; z.classList.remove('on'); };
  if (fine) {
    document.addEventListener('mouseover', (e) => { const el = e.target; if (!ok(el) || el === curEl) return; clearTimeout(t); t = setTimeout(() => show(el), 160); });
    document.addEventListener('mouseout', (e) => { if (e.target === curEl || ok(e.target)) hide(); });
    addEventListener('scroll', hide, { passive: true });
  } else {
    z.classList.add('touch');
    document.addEventListener('click', (e) => { if (z.classList.contains('on')) { hide(); e.preventDefault(); return; } const el = e.target; if (ok(el) && !el.closest('a,button')) { e.preventDefault(); show(el); } }, true);
  }
  addEventListener('keydown', (e) => { if (e.key === 'Escape') hide(); });
})();

// v10: 30-second brief + section dock
(() => {
  const b = document.getElementById('b30'); if (!b) return;
  const open = () => { b.classList.add('on'); document.getElementById('b30x').focus(); };
  const close = () => b.classList.remove('on');
  document.querySelectorAll('[data-b30]').forEach(x => x.addEventListener('click', open));
  document.getElementById('b30x').addEventListener('click', close);
  b.addEventListener('click', e => { if (e.target === b) close(); });
  addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  document.getElementById('b30full').addEventListener('click', () => { close(); document.getElementById('record').scrollIntoView({ behavior: 'smooth' }); });
  const dock = document.getElementById('dock'), links = [...dock.querySelectorAll('a')];
  const secs = links.map(a => document.querySelector(a.getAttribute('href')));
  const hero = document.querySelector('.hero'), brief = document.getElementById('brief');
  const upd = () => {
    const past = hero.getBoundingClientRect().bottom < 0;
    dock.classList.toggle('on', past); document.body.classList.toggle('past', past);
    document.body.classList.toggle('playing', !!(brief && brief.classList.contains('on')));
    const y = innerHeight * 0.4; let cur = -1;
    secs.forEach((s, i) => { if (s && s.getBoundingClientRect().top < y) cur = i; });
    links.forEach((a, i) => a.classList.toggle('cur', i === cur));
  };
  addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); setInterval(upd, 800); upd();
})();

// v11: tool cursors drifting like collaborators, visitor cursor, copy email
(() => {
  const SETS = {
    hero: [['Python','automating',"#7dd3fc"],['SQL','querying',"#fca5a5"],['SOPs','writing',"#bef264"]],
    contact: [['Excel','modelling',"#86efac"],['Shopify','shipping',"#f9a8d4"],['Claude Code','pairing',"#fdba74"],['Zoho CRM','onboarding',"#93c5fd"]]
  };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const arrow = c => `<svg viewBox="0 0 16 16"><path d="M1 1l5 14 2-6 6-2z" fill="${c}" stroke="#111" stroke-width="1.2"/></svg>`;
  // keep clear of the face and the headline: drift in the gap beside the photo or at the right edge
  const rx = i => i % 2 ? 0.85 + Math.random() * 0.06 : 0.42 + Math.random() * 0.08, ry = () => 0.14 + Math.random() * 0.66;
  const all = [];
  document.querySelectorAll('[data-curs]').forEach(box => {
    (SETS[box.dataset.curs] || []).forEach(([t, v, c], i) => {
      const el = document.createElement('div'); el.className = 'tcur';
      el.innerHTML = arrow(c) + `<span style="background:${c}">${t}<em>${v}…</em></span>`;
      box.appendChild(el);
      all.push({ el, box, x: rx(i), y: ry(), tx: rx(i), ty: ry(), i, wait: i * 40 });
    });
  });
  if (!reduce && all.length) {
    let last = 0;
    const tick = t => {
      const dt = Math.min(50, t - last); last = t;
      all.forEach(c => {
        const r = c.box.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) return;
        if (c.wait > 0) { c.wait -= dt / 16; return; }
        const dx = c.tx - c.x, dy = c.ty - c.y, d = Math.hypot(dx, dy);
        if (d < 0.01) { c.tx = rx(c.i); c.ty = ry(); c.wait = 40 + Math.random() * 120; return; }
        const sp = 0.00018 * dt; c.x += dx / d * Math.min(sp, d); c.y += dy / d * Math.min(sp, d);
        c.el.style.transform = `translate(${c.x * r.width}px,${c.y * r.height}px)`;
      });
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
  // visitor cursor + WhatsApp intro
  const me = document.getElementById('meCur'), f = document.getElementById('vis');
  const wa = document.querySelector('#contact a.b1');
  let who = null; try { who = JSON.parse(localStorage.getItem('sp_vis') || 'null'); } catch (e) {}
  const apply = () => {
    if (!who || !who.n) return;
    me.querySelector('span').textContent = who.n + (who.c ? ' · ' + who.c : '');
    if (matchMedia('(pointer:fine)').matches) me.classList.add('on');
    if (wa) wa.href = 'https://wa.me/918331957491?text=' + encodeURIComponent(`Hi Sumahar, I'm ${who.n}${who.c ? ' from ' + who.c : ''}. I saw your portfolio. Let's talk.`);
    const m = document.getElementById('visM'); if (m) m.textContent = `Hi ${who.n}! The WhatsApp button above now carries your intro.`;
    const vn = document.getElementById('visN'), vc = document.getElementById('visC'); if (vn) vn.value = who.n; if (vc) vc.value = who.c || '';
  };
  addEventListener('pointermove', e => { me.style.transform = `translate(${e.clientX + 2}px,${e.clientY + 2}px)`; }, { passive: true });
  document.addEventListener('mouseleave', () => me.classList.remove('on'));
  document.addEventListener('mouseenter', () => { if (who && who.n && matchMedia('(pointer:fine)').matches) me.classList.add('on'); });
  if (f) f.addEventListener('submit', e => {
    e.preventDefault();
    const n = document.getElementById('visN').value.trim().slice(0, 40), c = document.getElementById('visC').value.trim().slice(0, 50);
    if (!n) { document.getElementById('visN').focus(); return; }
    who = { n, c }; try { localStorage.setItem('sp_vis', JSON.stringify(who)); } catch (err) {}
    apply();
  });
  apply();
  const cm = document.getElementById('copyMail');
  if (cm) cm.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(cm.dataset.mail); cm.textContent = 'Copied ✓'; } catch (e) { cm.textContent = cm.dataset.mail; }
    setTimeout(() => { cm.textContent = 'Copy my email'; }, 2200);
  });
})();

// v12: mission arc + pop-in reveals
(() => {
  const sel = document.querySelector('#work .msel'); if (!sel) return;
  const cards = [...sel.querySelectorAll('.m')];
  const wide = matchMedia('(min-width:901px)');
  let cur = Math.max(0, cards.findIndex(c => c.getAttribute('aria-selected') === 'true')), shown = false, turn = 0;
  const lay = () => {
    if (!wide.matches) { cards.forEach(c => { c.style.transform = ''; c.style.opacity = ''; c.style.zIndex = ''; }); return; }
    const n = cards.length, k0 = Math.min(1.06, sel.clientWidth / 1180);
    const POS = { 0: [0, 90, 0, 1], 1: [310, -110, 24, 1], 2: [545, -330, 38, .8], 3: [0, -640, 0, .35] };
    cards.forEach((c, k) => {
      let o = (k - cur - turn) % n; if (o > n / 2) o -= n; if (o <= -n / 2) o += n;
      const a = Math.abs(o), sg = Math.sign(o), [x, z, ry, op] = POS[a];
      c.style.zIndex = 20 - a * 4;
      if (!shown) { c.style.transform = 'translateY(190px) rotateX(55deg) translateZ(-300px)'; c.style.opacity = 0; return; }
      c.style.opacity = op;
      c.style.transform = `translateX(${sg * x * k0}px) translateY(${a === 3 ? -70 : a * -8}px) translateZ(${z}px) rotateY(${-sg * ry}deg)`;
    });
  };
  window.__arc = i => { cur = i; lay(); };
  new IntersectionObserver(([e], ob) => {
    if (!e.isIntersecting) return; ob.disconnect();
    cards.forEach((c, k) => { c.style.transitionDelay = (k * 90) + 'ms'; });
    shown = true; lay();
    setTimeout(() => { cards.forEach(c => c.style.transitionDelay = '');
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      let t = 0; const spin = setInterval(() => { turn = ++t; if (t >= cards.length) { turn = 0; clearInterval(spin); } lay(); }, 420); // one lap, so every card is seen
    }, 1300);
  }, { threshold: 0.35 }).observe(sel);
  addEventListener('resize', lay); lay();
  const els = document.querySelectorAll('.whov .pwrap, .htabs, #desk, #work .eyebrow, #work h2, #work .lead, .mp-wrap, .side2-h, #car .eyebrow, #car h2, #contact .eyebrow, #contact h2, #contact .lead, #contact .btns, .vis');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
  els.forEach((el, i) => { el.classList.add('pop'); el.style.transitionDelay = (i % 4) * 70 + 'ms'; io.observe(el); });
})();


// v16: each chapter hands over to its proof instead of repeating it
document.querySelectorAll('.seework').forEach((b) => b.addEventListener('click', () => {
  const go = (el) => el.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
  if (b.dataset.tab) { openTab(+b.dataset.tab); go(document.getElementById('work')); return; }
  const i = MISSIONS.findIndex((m) => m.id === b.dataset.goto), c = document.querySelector(`#sm2grid [data-open="${i}"]`);
  if (c) c.click();
}));

// v17: the ring turns with arrows, keys and a drag; cards lean towards the pointer
(() => {
  const sel = document.querySelector('#work .msel'); if (!sel) return;
  const cards = [...sel.querySelectorAll('.m')], at = () => cards.findIndex((c) => c.getAttribute('aria-selected') === 'true');
  const step = (d) => cards[(at() + d + cards.length) % cards.length].click();
  const r = document.createElement('div'); r.className = 'ring'; r.innerHTML = '<button type="button" aria-label="Previous mission">←</button><button type="button" aria-label="Next mission">→</button>';
  sel.after(r); r.children[0].onclick = () => step(-1); r.children[1].onclick = () => step(1);
  let x0 = null; sel.addEventListener('pointerdown', (e) => { x0 = e.clientX; });
  sel.addEventListener('dragstart', (e) => e.preventDefault());
  addEventListener('pointerup', (e) => { if (x0 === null) return; const d = e.clientX - x0; x0 = null; if (innerWidth > 900 && Math.abs(d) > 60) { step(d < 0 ? 1 : -1); addEventListener('click', (c) => { c.stopPropagation(); c.preventDefault(); }, { capture: true, once: true }); } });
  if (!still) sel.addEventListener('pointermove', (e) => { const b = sel.getBoundingClientRect(); sel.style.perspectiveOrigin = `${50 + (e.clientX - b.left - b.width / 2) / b.width * 40}% ${50 + (e.clientY - b.top - b.height / 2) / b.height * 40}%`; });
})();

// v17: three problems, each fixed live; moves on by itself until the visitor picks one
(() => {
  const desk = document.getElementById('desk'); if (!desk) return;
  const box = document.querySelector('.htabs'), tabs = [...box.querySelectorAll('button')], sc = [...desk.querySelectorAll('.hscene')];
  let i = 0, auto = !still, seen = false, tm = 0;
  const go = (k) => { i = k; clearTimeout(tm); tabs.forEach((t, n) => { t.setAttribute('aria-selected', n === k); t.tabIndex = n === k ? 0 : -1; }); sc.forEach((s) => s.classList.remove('on')); void desk.offsetWidth; sc[k].classList.add('on'); if (auto && seen) tm = setTimeout(() => go((i + 1) % sc.length), 7500); };
  const stop = () => { auto = false; clearTimeout(tm); box.classList.remove('auto'); };
  tabs.forEach((t, k) => { t.addEventListener('click', () => { stop(); go(k); }); t.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { stop(); go((k + d + 3) % 3); tabs[i].focus(); } }); });
  desk.addEventListener('pointerenter', stop);
  new IntersectionObserver(([e]) => { if (e.isIntersecting && !seen) { seen = true; if (auto) box.classList.add('auto'); go(i); } else if (!e.isIntersecting && seen) { seen = false; clearTimeout(tm); } }, { threshold: 0.35 }).observe(desk);
  const ph = document.querySelector('#who .photo'), who = document.getElementById('who');
  if (ph && !still && matchMedia('(pointer:fine)').matches) who.addEventListener('pointermove', (e) => { const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5; ph.style.transform = `perspective(700px) rotate(-2.5deg) rotateY(${x * 14}deg) rotateX(${-y * 10}deg)`; });
})();

// v19: project panels show the picture whole, in a frame that leans towards the pointer
document.querySelectorAll('.mp .cover').forEach((c) => {
  const u = (c.style.getPropertyValue('--img').match(/url\(["']?(.*?)["']?\)/) || [])[1]; if (!u) return;
  const shot = !/rabbit|decco/.test(u), f = document.createElement('figure'), t = (c.querySelector('h3') || {}).textContent || '';
  f.className = 'shot' + (shot ? ' win' : ''); f.innerHTML = (shot ? '<span><i></i><i></i><i></i></span>' : '') + '<img alt="" loading="lazy" decoding="async">'; f.querySelector('img').src = u; f.querySelector('img').alt = t.split(':')[0];
  c.querySelector('.ct2').append(c.querySelector('.hero-n')); c.append(f); c.classList.add('split');
  if (!still && matchMedia('(pointer:fine)').matches) { c.addEventListener('pointermove', (e) => { const r = c.getBoundingClientRect(); f.style.transform = `perspective(900px) rotateY(${((e.clientX - r.left) / r.width - .5) * 10}deg) rotateX(${-((e.clientY - r.top) / r.height - .5) * 8}deg)`; }); c.addEventListener('pointerleave', () => { f.style.transform = ''; }); }
});
