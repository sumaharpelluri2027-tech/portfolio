// Mini Sumahar: a hand-drawn guide for the road. His mouth follows my real voice, using loudness read from each clip ahead of time.
import MOUTH from './mouth.json';

const SK = '#d9976b', SD = '#b97748', HR = '#17151a', HL = '#4d4857';
export const FIGURE = `<svg viewBox="0 0 240 320" aria-hidden="true">
<ellipse cx="120" cy="310" rx="62" ry="8" fill="#000" opacity=".35"/>
<g class="h-body">
 <path d="M94 246h22l-2 58H92z M124 246h22l2 58h-22z" class="h-leg"/>
 <path d="M86 300h30v10H84q-3-8 2-10z M124 300h30q5 2 2 10h-32z" class="h-shoe"/>
 <g class="h-armL"><path d="M82 188q-20 14-22 44" fill="none" class="h-slv" stroke-width="21" stroke-linecap="round"/><circle cx="60" cy="238" r="10" fill="${SK}"/></g>
 <path d="M104 160h32v24q-16 12-32 0z" fill="${SD}"/>
 <path d="M76 196q2-18 28-22 16 12 32 0 26 4 28 22l-4 62q-40 10-80 0z" class="h-top"/>
 <g class="fit f0"><path d="M84 216h73v9H83z M83 234h75v9H82z" fill="#fff" opacity=".85"/></g>
 <g class="fit f1"><path d="M116 182h8v78h-8z" fill="#f3c64a"/><circle cx="98" cy="210" r="11" fill="#fff"/><text x="98" y="215" text-anchor="middle" font-family="IBM Plex Sans,Arial" font-weight="700" font-size="13" fill="#17151a">08</text><path d="M82 236h76" stroke="#f3c64a" stroke-width="5"/></g>
 <g class="fit f2"><path d="M104 176q16 16 32 0" fill="none" stroke="#fff" stroke-width="4"/><path d="M92 214h56" stroke="#fff" stroke-width="5" opacity=".8"/></g>
 <g class="fit f3"><path d="M104 174l16 16 16-16 6 10-14 14-8-8-8 8-14-14z" fill="#e8f0fb"/><path d="M120 190v68" stroke="#7d9cc9" stroke-width="2"/><path d="M106 184l14 34 14-34" fill="none" stroke="#e8b65a" stroke-width="3.5"/><rect x="109" y="218" width="22" height="27" rx="3" fill="#fff"/><circle cx="120" cy="227" r="4.5" fill="${SD}"/><path d="M114 238h12" stroke="#99a" stroke-width="2.4"/></g>
 <g class="fit f4"><path d="M100 174q20 26 40 0l6 8q-26 32-52 0z" fill="#20756c"/><path d="M112 194v18M128 194v18" stroke="#efece3" stroke-width="3" stroke-linecap="round"/><path d="M98 228h44l5 20H93z" fill="#247f75"/></g>
 <g class="fit f5"><path d="M106 175l14 60 14-60q-14 10-28 0z" fill="#fff"/><path d="M104 173l-10 14 9 8-6 6 23 38 23-38-6-6 9-8-10-14-16 52z" fill="#3a4768"/><circle cx="120" cy="246" r="2.6" fill="#0b0f1c"/><path d="M140 208l12-3" stroke="#e8b65a" stroke-width="4"/></g>
 <g class="h-armR"><path d="M158 190q20 10 22 42" fill="none" class="h-slv" stroke-width="21" stroke-linecap="round"/><circle cx="181" cy="238" r="11" fill="${SK}"/>
  <g class="fit f0" transform="rotate(12 181 238)"><path d="M177 196h8v44h-8z" fill="#aeb8bd"/><path d="M170 178q-3 18 11 20 14-2 11-20l-6 3v9h-10v-9z" fill="#cfd8dc"/></g>
  <g class="fit f2 f4"><rect x="160" y="206" width="42" height="30" rx="4" fill="#dfe5e8"/><path d="M168 228v-7M177 228v-12M186 228v-17" stroke="#c8332b" stroke-width="5"/></g></g>
</g>
<g class="h-head">
 <path d="M50 74q-6-62 64-66 74-4 78 60 2 26-10 50H60Q50 100 50 74z" fill="${HR}"/>
 <ellipse cx="56" cy="110" rx="10" ry="14" fill="${SD}"/><ellipse cx="184" cy="110" rx="10" ry="14" fill="${SD}"/>
 <path d="M60 88q0-40 60-40t60 40q2 40-14 60-18 24-46 24t-46-24Q58 128 60 88z" fill="${SK}"/>
 <g class="h-beard"><path d="M60 100q3 14 10 26 6 12 16 15 6-9 17-11 10-3 17 0 7-3 17 0 11 2 17 11 10-3 16-15 7-12 10-26 4 26-9 48-19 26-51 26t-51-26Q56 126 60 100z" fill="#241c1d"/><path d="M96 141q8 18 24 18t24-18q-10 6-24 6t-24-6z" fill="${SK}" opacity=".0"/><path d="M99 137q21-7 42 0 0 17-21 18-21-1-21-18z" fill="#c98660"/><path d="M96 138q8-11 24-7 16-4 24 7-8 3-24 1-16 2-24-1z" fill="#241c1d"/><path d="M114 157h12l-3 9h-6z" fill="#241c1d"/></g>
 <ellipse cx="80" cy="122" rx="9" ry="5" fill="#e88a6a" opacity=".45"/><ellipse cx="160" cy="122" rx="9" ry="5" fill="#e88a6a" opacity=".45"/>
 <g class="h-eyes"><ellipse cx="94" cy="100" rx="12" ry="14" fill="#fff"/><ellipse cx="146" cy="100" rx="12" ry="14" fill="#fff"/>
  <g class="h-pup"><ellipse cx="95" cy="102" rx="8" ry="10.5" fill="#4a2a18"/><ellipse cx="145" cy="102" rx="8" ry="10.5" fill="#4a2a18"/><circle cx="95" cy="103" r="4.6" fill="#120a08"/><circle cx="145" cy="103" r="4.6" fill="#120a08"/><circle cx="98" cy="97" r="3.4" fill="#fff"/><circle cx="148" cy="97" r="3.4" fill="#fff"/></g>
  <path d="M80 96q12-15 27-3M133 93q15-12 27 3" fill="none" stroke="#120e12" stroke-width="4.4" stroke-linecap="round"/></g>
 <g class="h-lids"><path d="M82 102q12 9 24 0M134 102q12 9 24 0" fill="none" stroke="#120e12" stroke-width="4.4" stroke-linecap="round"/></g>
 <path class="h-brow" d="M79 82q13-10 29-4l-1 6q-14-4-27 3z M161 82q-13-10-29-4l1 6q14-4 27 3z" fill="${HR}"/>
 <path d="M118 104q-5 12-3 15 5 4 10 0" fill="none" stroke="#a8653a" stroke-width="3.2" stroke-linecap="round"/>
 <g class="h-mouth"><path class="m-shut" d="M106 144q14 9 28 0" fill="none" stroke="#8c4634" stroke-width="4" stroke-linecap="round"/>
  <g class="m-open"><path d="M104 140h32q0 17-16 17t-16-17z" fill="#5c1719"/><path d="M106 140h28v4q-14 4-28 0z" fill="#fff"/><path d="M111 153q9-6 18 0-4 4-9 4t-9-4z" fill="#d8605c"/></g></g>
 <path d="M56 92Q48 40 92 26q50-18 84 14 14 18 8 52-6-18-18-28-26 2-46-14-8 16-34 20-22 6-30 22z" fill="${HR}"/>
 <path d="M66 44Q84 14 122 16q-34 8-44 34zM118 46q26 16 54 10-24-4-40-20z" fill="${HL}"/>
 <path d="M80 20Q92 0 126 4q34 0 46 20-26-14-46-10-22-4-46 6z" fill="${HR}"/>
 <g class="fit f1"><path d="M54 74q-2-64 66-66 68 2 66 66-26-18-66-18T54 74z" fill="#c8332b"/><path d="M112 8h16v48h-16z" fill="#f3c64a"/><path d="M52 72q68-34 136 0l-2 12q-66-28-132 0z" fill="#1d2529"/></g>
</g></svg>`;

export function lipsync(src, t) { // 0..9 loudness at time t, 12 samples a second
  const k = (src || '').match(/v\d\d/), e = k && MOUTH[k[0]];
  return e ? +(e[Math.floor(t * 12)] || 0) : -1;
}

const FIT = [0, 1, 2, 3, 4, 5, 5], COL = ['#e2733c', '#2b57a5', '#e0457b', '#a9c4ea', '#1b5f57', '#2b3657', '#2b3657'];
const HI = ['Hey, I\u2019m Sumahar. Tap me and I\u2019ll tell you this bit myself.', 'My racing days. The brakes on that buggy were mine.', 'First real data job. This one got interesting.', 'Good job, good people. I wanted more of the outcome.', 'A week-old startup. My favourite chapter.', 'Back in class, and building on the side.', 'That\u2019s me so far. What are you working on?'];

export function startHost({ sec, pans, hearChapter, stop, still }) {
  const h = document.createElement('aside'); h.className = 'host'; h.setAttribute('aria-label', 'Mini Sumahar, your guide');
  h.innerHTML = `<div class="h-say" aria-hidden="true"><small></small><p></p></div><button type="button" class="h-fig" aria-label="Hear this chapter in my voice">${FIGURE}</button><button type="button" class="h-x" aria-label="Hide the guide">\u00d7</button>`;
  document.body.appendChild(h);
  const p = h.querySelector('.h-say p'), fig = h.querySelector('.h-fig');
  let ch = -1, away = false, talk = false, hiT = 0, raf = 0, sinceTalk = 0;
  try { away = sessionStorage.getItem('sp_host') === 'off'; } catch (e) {}
  const tag = h.querySelector('.h-say small');
  const text = (t, hold, top = '') => { tag.textContent = top; p.textContent = t; h.classList.add('saying'); clearTimeout(hiT); if (hold) hiT = setTimeout(() => h.classList.remove('saying'), hold); };
  const dress = (i) => { h.classList.remove('k0', 'k1', 'k2', 'k3', 'k4', 'k5'); h.classList.add('k' + FIT[i]); h.style.setProperty('--c', COL[i]); };
  const chapter = (i) => { if (i === ch) return; const first = ch < 0; ch = i; h.classList.remove('hop', 'wave'); void h.offsetWidth; h.classList.add('hop'); setTimeout(() => dress(i), first || still ? 0 : 180); if (i === 0 || i === pans.length - 1) h.classList.add('wave'); if (!talk) text(HI[i] || '', innerWidth < 900 ? 3200 : 5200); };
  const vis = () => { const r = sec.getBoundingClientRect(); const on = !away && (talk || (r.top < innerHeight * .45 && r.bottom > innerHeight * .7)); h.classList.toggle('on', on); document.body.classList.toggle('hosted', on);
    if (innerWidth < 900 && on && !talk) { let k = 0; pans.forEach((q, j) => { if (q.getBoundingClientRect().top < innerHeight * .6) k = j; }); chapter(k); } };
  addEventListener('scroll', vis, { passive: true }); addEventListener('resize', vis);
  fig.addEventListener('click', () => { if (talk) stop(); else hearChapter(Math.max(0, ch)); });
  h.querySelector('.h-x').addEventListener('click', () => { away = true; vis(); try { sessionStorage.setItem('sp_host', 'off'); } catch (e) {} });
  const mouth = h.querySelector('.m-open'); let lv = 0;
  return {
    chapter: (i) => { chapter(i); vis(); },
    badge: (t) => { if (away || !h.classList.contains('on')) return false; if (!talk) text(HI[ch] || '', 5200, 'Unlocked: ' + t); return true; },
    caption: (t) => { if (talk) text(t); },
    speak: (audio, src) => { // follow one clip
      talk = true; h.classList.add('talking'); vis(); clearTimeout(sinceTalk); cancelAnimationFrame(raf);
      const f = () => {
        if (audio.paused && audio.currentTime > 0 || audio.ended) { h.classList.remove('talk'); return; }
        const v = lipsync(src, audio.currentTime); lv += ((v < 0 ? 4 : v) - lv) * .5;
        h.classList.toggle('talk', lv > 1.3); if (!still) mouth.style.transform = `scale(${(.86 + lv * .018).toFixed(3)},${(.35 + lv * .1).toFixed(3)})`;
        raf = requestAnimationFrame(f);
      }; f();
    },
    quiet: () => { cancelAnimationFrame(raf); h.classList.remove('talk'); clearTimeout(sinceTalk); sinceTalk = setTimeout(() => { talk = false; h.classList.remove('talking', 'saying'); vis(); }, 900); },
  };
}
