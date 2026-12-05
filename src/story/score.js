// An original spy-style score for the opening drive, made live with Web Audio (nothing downloaded).
// A tense 5/4 bass figure of my own over a low drone and hats; the filter opens when you boost;
// a brass stab and crash on each chapter gate; a boom and a long minor-major chord on the finale.
export function playDriveScore() {
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return { gate() {}, boost() {}, finale() {}, stop() {}, sfx() {} };
  const ctx = new AC();
  const out = ctx.createGain(); out.gain.value = 0.85;
  const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 4; out.connect(comp).connect(ctx.destination);
  const verb = ctx.createConvolver(); { const len = ctx.sampleRate * 2.4, ir = ctx.createBuffer(2, len, ctx.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); } verb.buffer = ir; }
  const vg = ctx.createGain(); vg.gain.value = 0.32; verb.connect(vg).connect(out);
  const noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); { const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const env = (g, t, a, peak, hold, rel) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.setValueAtTime(peak, t + a + hold); g.gain.exponentialRampToValueAtTime(0.0001, t + a + hold + rel); };
  const send = (n, wet) => { n.connect(out); const s = ctx.createGain(); s.gain.value = wet; n.connect(s).connect(verb); };
  const T0 = ctx.currentTime + 0.05;

  // drone
  const drone = ctx.createGain(); drone.gain.setValueAtTime(0.0001, T0); drone.gain.exponentialRampToValueAtTime(0.18, T0 + 1.5); send(drone, 0.3);
  const df = ctx.createBiquadFilter(); df.type = 'lowpass'; df.frequency.value = 260; df.connect(drone);
  const d1 = ctx.createOscillator(), d2 = ctx.createOscillator(); d1.type = d2.type = 'sawtooth'; d1.frequency.value = hz(28); d2.frequency.value = hz(35) * 1.004; d1.connect(df); d2.connect(df); d1.start(T0); d2.start(T0);

  // 5/4 loop at 150 bpm, eighth-note grid (10 steps per bar). Bass: E minor figure grouped 2+3+2+3.
  const STEP = 60 / 150 / 2;
  const BASS = [40, null, 40, 43, null, 40, null, 45, 43, null];
  const BASS2 = [40, null, 40, 43, null, 47, null, 46, 45, null];
  const KICK = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0], SNARE = [0, 0, 0, 1, 0, 0, 0, 0, 1, 0];
  let bassCut = 700, step = 0, nextT = T0 + 0.9, running = true, bar = 0;
  const bassF = (t, m) => { const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain(); o.type = 'sawtooth'; o.frequency.value = hz(m);
    f.type = 'lowpass'; f.Q.value = 7; f.frequency.setValueAtTime(bassCut * 3, t); f.frequency.exponentialRampToValueAtTime(bassCut * 0.5, t + STEP * 0.9);
    env(g, t, 0.004, 0.24, 0.03, STEP * 0.8); o.connect(f).connect(g); send(g, 0.15); o.start(t); o.stop(t + STEP + 0.12); };
  const hat = (t, v) => { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noise; f.type = 'highpass'; f.frequency.value = 8000; env(g, t, 0.002, v, 0, 0.04); s.connect(f).connect(g).connect(out); s.start(t); s.stop(t + 0.07); };
  const kick = (t) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.14); env(g, t, 0.003, 0.7, 0.02, 0.2); o.connect(g).connect(out); o.start(t); o.stop(t + 0.3); };
  const snare = (t) => { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noise; f.type = 'bandpass'; f.frequency.value = 1800; f.Q.value = 0.8; env(g, t, 0.002, 0.28, 0.01, 0.13); s.connect(f).connect(g); send(g, 0.35); s.start(t); s.stop(t + 0.2); };
  const tick = () => {
    if (!running) return;
    while (nextT < ctx.currentTime + 0.12) {
      const i = step % 10, seq = bar % 2 ? BASS2 : BASS;
      if (seq[i] !== null) bassF(nextT, seq[i]);
      hat(nextT, i % 2 ? 0.05 : 0.08);
      if (bar >= 1 && KICK[i]) kick(nextT);
      if (bar >= 2 && SNARE[i]) snare(nextT);
      step++; if (step % 10 === 0) bar++; nextT += STEP;
    }
  };
  const timer = setInterval(tick, 25); tick();

  const stab = (t, notes, peak, rel) => notes.forEach((m) => [-7, 7].forEach((det) => { const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    o.type = 'sawtooth'; o.frequency.value = hz(m); o.detune.value = det; f.type = 'lowpass'; f.frequency.setValueAtTime(700, t); f.frequency.exponentialRampToValueAtTime(3400, t + 0.06); f.frequency.exponentialRampToValueAtTime(900, t + rel);
    env(g, t, 0.015, peak, 0.05, rel); o.connect(f).connect(g); send(g, 0.55); o.start(t); o.stop(t + rel + 0.2); }));
  const crash = (t, v, len) => { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noise; f.type = 'highpass'; f.frequency.value = 4200; env(g, t, 0.004, v, 0, len); s.connect(f).connect(g); send(g, 0.8); s.start(t); s.stop(t + len + 0.2); };
  const CH = [[52, 55, 59, 63], [55, 59, 62, 66], [52, 55, 59, 63, 66], [57, 60, 64, 67]];

  return {
    ctx,
    gate(i) { const t = ctx.currentTime + 0.01; stab(t, CH[i % CH.length], 0.06, 0.5); crash(t, 0.16, 0.9); },

    sfx(name, delay = 0) {
      const t = ctx.currentTime + 0.01 + delay;
      if (name === 'brake') { // tyre screech + low thud
        const o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.setValueAtTime(1900, t); o.frequency.linearRampToValueAtTime(1300, t + 1.1);
        f.type = 'bandpass'; f.frequency.value = 1700; f.Q.value = 6; env(g, t, 0.05, 0.08, 0.7, 0.4); o.connect(f).connect(g); send(g, 0.3); o.start(t); o.stop(t + 1.4);
        const s = ctx.createBufferSource(), nf = ctx.createBiquadFilter(), ng = ctx.createGain(); s.buffer = noise; nf.type = 'highpass'; nf.frequency.value = 2500; env(ng, t, 0.05, 0.12, 0.8, 0.5); s.connect(nf).connect(ng).connect(out); s.start(t); s.stop(t + 1.6);
      } else if (name === 'blip') { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'square'; o.frequency.setValueAtTime(1320, t); o.frequency.setValueAtTime(1760, t + 0.05); env(g, t, 0.004, 0.06, 0.06, 0.08); o.connect(g); send(g, 0.4); o.start(t); o.stop(t + 0.2);
      } else if (name === 'alarm') { [0, 0.22].forEach((d) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.value = 330; env(g, t + d, 0.01, 0.12, 0.1, 0.1); o.connect(g); send(g, 0.4); o.start(t + d); o.stop(t + d + 0.3); });
      } else if (name === 'shot') { // a short suppressed shot: noise crack + thump
        const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noise; f.type = 'lowpass'; f.frequency.setValueAtTime(5000, t); f.frequency.exponentialRampToValueAtTime(400, t + 0.18); env(g, t, 0.001, 0.55, 0.01, 0.2); s.connect(f).connect(g); send(g, 0.5); s.start(t); s.stop(t + 0.3);
        const o = ctx.createOscillator(), og = ctx.createGain(); o.frequency.setValueAtTime(160, t); o.frequency.exponentialRampToValueAtTime(50, t + 0.12); env(og, t, 0.002, 0.5, 0.01, 0.12); o.connect(og).connect(out); o.start(t); o.stop(t + 0.2);
      } else if (name === 'ping') { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(2600, t); o.frequency.exponentialRampToValueAtTime(1400, t + 0.3); env(g, t, 0.002, 0.07, 0.02, 0.35); o.connect(g); send(g, 0.6); o.start(t); o.stop(t + 0.45);
      } else if (name === 'build') { [0, 0.09, 0.18].forEach((d, k) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.value = hz([64, 67, 71][k]); env(g, t + d, 0.003, 0.08, 0.02, 0.4); o.connect(g); send(g, 0.5); o.start(t + d); o.stop(t + d + 0.5); });
      }
    },
    boost(on) { bassCut = on ? 1500 : 700; df.frequency.setTargetAtTime(on ? 520 : 260, ctx.currentTime, 0.2); },
    finale() {
      running = false; clearInterval(timer); const t = ctx.currentTime + 0.02;
      const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(36, t + 0.6); env(g, t, 0.005, 0.9, 0.05, 1.1); o.connect(g).connect(out); o.start(t); o.stop(t + 1.4);
      crash(t, 0.28, 2.2); stab(t, [40, 52, 55, 59, 63, 66, 71], 0.05, 3.4);
      drone.gain.setTargetAtTime(0.0001, t + 2.4, 0.5);
    },
    stop() { running = false; clearInterval(timer); out.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.2); setTimeout(() => { try { d1.stop(); d2.stop(); ctx.close && ctx.close(); } catch {} }, 900); },
  };
}
