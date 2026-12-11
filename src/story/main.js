import { MISSIONS } from './missions.js';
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
function stamp() { $('#stamp').classList.add('on'); }
/* ---------- 1b. opening titles: my BAJA buggy drives through four chapter gates, then the page opens ---------- */
const CHAPTERS = [
  { word: 'ENGINEER', line: "VIT · MECHANICAL · BAJA SAE INDIA", big: 'All India Rank 8', img: '' },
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
  try { qb = mod.startQBranch($('#buggy'), showPart); } catch { $('#buggy').style.display = 'none'; }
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
$('#skipBtn').addEventListener('click', () => { skip.classList.add('on'); $('#skipX').focus(); });
$('#skipX').addEventListener('click', () => skip.classList.remove('on'));
addEventListener('keydown', (e) => { if (e.key === 'Escape') { skip.classList.remove('on'); stop(); } });

/* ---------- 6. top-bar section highlight ---------- */
const links = $$('.bar nav a');
const so = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) links.forEach((a) => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id)); }), { rootMargin: '-45% 0px -50% 0px' });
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
  let cur = -1, side = false; const seen = new Set();
  const hlv = $('#hlv'), hxp = $('#hxp'), hsk = $('#hsk'), toast = $('#toast'), lms = $$('.lm'), dust = $('#dust');
  let tT = 0, goT = 0;
  const pop = (txt) => { if (!toast) return; toast.querySelector('b').textContent = txt; toast.classList.add('on'); clearTimeout(tT); tT = setTimeout(() => toast.classList.remove('on'), 2600); };
  const countUp = (b) => { // count the first number in a stat up from zero
    const t = b.dataset.t || (b.dataset.t = b.textContent); const m = t.match(/[\d,.]+/); if (!m || still) return;
    const n = parseFloat(m[0].replace(/,/g, '')), dec = (m[0].split('.')[1] || '').length, comma = m[0].includes(','), t0 = performance.now();
    const f = (now) => { const k = Math.min(1, (now - t0) / 900), v = n * (1 - Math.pow(1 - k, 3));
      let s = v.toFixed(dec); if (comma) s = Number(s).toLocaleString('en-IN'); b.textContent = t.replace(m[0], s); if (k < 1) requestAnimationFrame(f); };
    requestAnimationFrame(f);
  };
  const setSide = (on) => { if (on === side) return; side = on; pans.forEach((p, k) => p.classList.toggle('side', on && k === cur && p.dataset.sq)); };
  const show = (i) => {
    if (i === cur) return; const prev = cur; cur = i; side = null;
    pans.forEach((p, k) => p.classList.toggle('on', k === i)); setSide(false);
    const st = +pans[i].dataset.stop; stops.forEach((s, k) => { s.classList.toggle('on', k === st); s.classList.toggle('passed', k < st); });
    const x = carX(i); car.style.left = x + '%';
    const vi = Math.min(st, 5), VL = ['STUDENT', 'ENGINEER', 'ANALYST', 'PROJECT ENGINEER', 'OPERATOR', 'BUILDER'];
    $$('.vh', car).forEach((v) => v.classList.toggle('on', +v.dataset.v === vi));
    let vl = car.querySelector('.vlab'); if (!vl) { vl = document.createElement('span'); vl.className = 'vlab'; car.appendChild(vl); } vl.textContent = VL[vi]; lms.forEach((l) => l.classList.toggle('lit', +l.dataset.x <= x + 1));
    if (prev >= 0 && !still) { car.classList.add('go'); clearTimeout(goT); goT = setTimeout(() => car.classList.remove('go'), 500);
      if (dust) { dust.style.left = x + '%'; for (let k = 0; k < 4; k++) { const d = document.createElement('i'); d.style.left = (-40 - k * 8) + 'px'; d.style.animationDelay = k * 60 + 'ms'; dust.appendChild(d); setTimeout(() => d.remove(), 1000); } } }
    close.classList.toggle('on', i === pans.length - 1);
    $$('mark', pans[i]).forEach((m) => m.classList.add('on'));
    if (hlv) { hlv.textContent = String(i).padStart(2, '0'); hxp.style.width = ((i + 1) / pans.length * 100) + '%';
      hsk.innerHTML = pans.slice(0, i + 1).map((p, k) => p.dataset.skill ? `<em class="${k === i && !seen.has(i) ? 'new' : ''}">${p.dataset.skill}</em>` : '').join(''); }
    const pb = pans[i].querySelector('.pbig b'); if (pb && !seen.has(i)) countUp(pb);
    if (!seen.has(i) && pans[i].dataset.ach && prev >= 0) { pop(pans[i].dataset.ach);
      const lf = $('#lflash'); if (lf && !still) { lf.querySelector('b').textContent = 'LEVEL ' + String(i).padStart(2, '0') + ' · ' + (stops[st] ? stops[st].querySelector('em').textContent : ''); lf.classList.remove('on'); void lf.offsetWidth; lf.classList.add('on'); } }
    seen.add(i);
  };
  const upd = () => {
    if (innerWidth < 900 || document.body.classList.contains('speaking')) return;
    const top = sec.getBoundingClientRect().top, span = sec.offsetHeight - innerHeight;
    const p = Math.max(0, Math.min(0.999, -top / span)), f = p * pans.length, i = Math.floor(f);
    show(i); setSide(f - i > 0.55);
  };
  addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd(); if (cur < 0) show(0);
  const scrollToPanel = (i, at = 0.3) => {
    if (innerWidth < 900) { pans[i].scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'center' }); return; }
    const span = sec.offsetHeight - innerHeight; window.scrollTo({ top: sec.offsetTop + span * ((i + at) / pans.length), behavior: still ? 'auto' : 'smooth' });
  };

  // narration: an AI voice for now (the browser's), my own recordings can replace it later
  const synth = window.speechSynthesis; let token = 0;
  const pickVoice = () => { const v = synth ? synth.getVoices() : []; return v.find((x) => /en-IN/i.test(x.lang)) || v.find((x) => /en-GB/i.test(x.lang)) || v.find((x) => /^en/i.test(x.lang)) || null; };
  const say = (text) => new Promise((res) => {
    if (!synth) { setTimeout(res, Math.max(2500, text.length * 55)); return; }
    const u = new SpeechSynthesisUtterance(text); const v = pickVoice(); if (v) u.voice = v; u.rate = 1; u.pitch = 1;
    let done = false; const fin = () => { if (!done) { done = true; res(); } };
    u.onend = fin; u.onerror = fin; setTimeout(fin, Math.max(4000, text.length * 95));
    synth.speak(u);
  });
  const bar = $('#brief'), bcap = $('#bcap'), bstep = $('#bstep');
  const stopStory = () => { token++; if (synth) synth.cancel(); bar.classList.remove('on'); document.body.classList.remove('speaking'); $('#playStory').innerHTML = '▶ Play my story <span>about 4 min</span>'; };
  const playStory = async () => {
    if (document.body.classList.contains('speaking')) { stopStory(); return; }
    const me = ++token; document.body.classList.add('speaking'); $('#playStory').innerHTML = '■ Stop';
    for (let i = 0; i < pans.length; i++) {
      if (me !== token) return;
      scrollToPanel(i); await new Promise((r) => setTimeout(r, 700)); show(i); setSide(false);
      bstep.textContent = (pans[i].querySelector('small').textContent || '').split('·').slice(-1)[0].trim() || 'MY STORY';
      bcap.textContent = pans[i].dataset.say; bar.classList.add('on');
      await say(pans[i].dataset.say);
      const sq = pans[i].querySelector('.sq');
      if (sq && me === token) { scrollToPanel(i, 0.8); setSide(true); bstep.textContent = 'SIDE QUEST'; bcap.textContent = sq.dataset.say; await say(sq.dataset.say); }
      await new Promise((r) => setTimeout(r, 300));
    }
    if (me === token) stopStory();
  };
  $('#playStory').addEventListener('click', playStory);
  $('#briefBtn').addEventListener('click', () => { sec.scrollIntoView({ behavior: still ? 'auto' : 'smooth' }); setTimeout(playStory, 600); });
  $('#bstop').addEventListener('click', stopStory);
  if (synth) synth.getVoices();
})();

/* ---------- side missions: filter by skill, open a mission file with the short journey ---------- */
(() => {
  const grid = $('#sm2grid'); if (!grid) return;
  grid.innerHTML = MISSIONS.map((m, i) => `<article class="sm2" data-k="${m.k}"><button class="sm2-f" data-open="${i}" aria-haspopup="dialog"><span class="sm2-st">${m.st}</span><small>${m.sub}</small><b>${m.t}</b><span class="sm2-o">${m.o}</span><i class="sm2-x">OPEN MISSION FILE →</i></button></article>`).join('');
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
      <div class="lab">THE PROBLEM</div><p>${m.problem}</p><p class="role">My role: ${m.role}</p>
      <div class="lab">THE JOURNEY</div><ol class="jr">${m.journey.map((j, k) => `<li style="animation-delay:${0.08 * k + 0.1}s"><i>${k + 1}</i><b>${j[0]}</b><p>${j[1]}</p></li>`).join('')}</ol>
      <div class="lab">THE OUTCOME</div><div class="oc"><b>${m.outcome[0]}</b><span>${m.outcome[1]}</span></div><p class="sv">${m.solved}</p>${m.next ? `<p class="nx">${m.next}</p>` : ''}
      <div class="lab">THE PROOF</div>${m.proof ? `${(m.proof.pics || []).map((q) => `<figure class="pf"><button class="pf-z" aria-label="Enlarge: ${q[1].replace(/"/g, '')}"><img src="${q[0]}" alt="${q[1].replace(/"/g, '')}" loading="lazy"></button><figcaption>${q[1]}</figcaption></figure>`).join('')}<div class="pf-l">${(m.proof.links || []).map((l) => `<a class="lk2" href="${l[0]}" target="_blank" rel="noopener">${l[1]} ↗</a>`).join('')}</div>` : `<p class="pf-none">The deck is private to the course. <a href="#contact" data-close>Ask me and I&#x27;ll walk you through it →</a></p>`}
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
