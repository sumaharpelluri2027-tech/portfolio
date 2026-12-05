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
function stamp() { $('#stamp').classList.add('on'); }
scan();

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

/* ---------- 3. case-file tabs ---------- */
const tabs = $$('.tab');
function openTab(i, focus) {
  tabs.forEach((t, k) => { t.setAttribute('aria-selected', k === i); t.tabIndex = k === i ? 0 : -1; $('#' + t.getAttribute('aria-controls')).classList.toggle('on', k === i); });
  if (focus) tabs[i].focus();
  $$('#c' + (i + 1) + ' mark').forEach((m) => setTimeout(() => m.classList.add('on'), 150));
}
tabs.forEach((t, i) => {
  t.addEventListener('click', () => openTab(i));
  t.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') openTab((i + 1) % tabs.length, true); if (e.key === 'ArrowLeft') openTab((i + tabs.length - 1) % tabs.length, true); });
});

/* ---------- 4. voice: one unlocked player, single clips and the 60-second briefing ---------- */
const player = new Audio(); player.preload = 'none';
const BRIEF = [
  { k: 'story-1', step: 'WHO I AM', t: "Hi, I'm Sumahar. I make businesses run better.", go: '#who' },
  { k: 'story-2', step: 'WHERE I STARTED', t: 'Mechanical engineer from VIT. Our BAJA buggy ranked eighth in India.', go: '#record' },
  { k: 'story-3', step: 'FIRST JOB', t: 'Then Myntra. My funnel analysis reached a CEO-level budget call.', go: '#record' },
  { k: 'story-5', step: 'THE BIG ONE', t: 'At Rabbit Invest, I built ops from zero and made the case for B2B2C. The platform grew to two thousand crore in assets.', go: '#work', tab: 0 },
  { k: 'story-6', step: 'NOW', t: "Now at Masters' Union: shipping AI products, and leading the AI Wing.", go: '#work', tab: 1 },
  { k: 'tour-5b', step: 'SELLING', t: 'I also sold for our D2C brand, Decco Store.', go: '#work', tab: 2 },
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
$('#briefBtn').addEventListener('click', briefing);
$('#bstop').addEventListener('click', stop);
$$('[data-clip]').forEach((b) => b.addEventListener('click', async () => {
  const id = ++run; const s = BRIEF.find((x) => x.k === b.dataset.clip);
  await play(b.dataset.clip, s ? s.t : '', 'IN MY VOICE'); if (id === run) bar.classList.remove('on');
}));

/* ---------- 5. skip to the work ---------- */
const skip = $('#skip');
$('#skipBtn').addEventListener('click', () => { skip.classList.add('on'); $('#skipX').focus(); });
$('#skipX').addEventListener('click', () => skip.classList.remove('on'));
addEventListener('keydown', (e) => { if (e.key === 'Escape') { skip.classList.remove('on'); stop(); } });

/* ---------- 6. top-bar section highlight ---------- */
const links = $$('.bar nav a');
const so = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) links.forEach((a) => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id)); }), { rootMargin: '-45% 0px -50% 0px' });
['who', 'record', 'work', 'next'].forEach((id) => so.observe($('#' + id)));
