// The opening titles: my BAJA buggy drives a night road through four chapter gates.
// Light interaction only: hold to boost, drag or arrow keys to steer. It drives itself if you do nothing.
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { createBuggy } from "../scene/buggy";

export interface Chapter { word: string; line: string; big: string; img: string }
export interface DriveHooks { onGate(i: number): void; onFinale(): void; onBoost(on: boolean): void; onFx?(name: string, delay: number): void }

const GAP = 62, FIRST = 46;
// the world changes with my timeline: hometown dawn -> VIT dusk -> Bengaluru commerce -> Delhi fintech night -> Gurugram glass and AI
const THEMES = [
  { bg: 0x120d16, lamp: 0xffb36b, win: 0xffcf8a, bld: 0x0e0b10, hemi: 0x9a7fb0, lo: 3, hi: 8 },
  { bg: 0x170d07, lamp: 0xff9a3c, win: 0xffb35c, bld: 0x120c08, hemi: 0xc48a5a, lo: 5, hi: 14 },
  { bg: 0x13081a, lamp: 0xff6fae, win: 0xff9fd0, bld: 0x100a14, hemi: 0xb07fb8, lo: 8, hi: 22 },
  { bg: 0x05110f, lamp: 0xe8c25a, win: 0x6ee7a0, bld: 0x08110e, hemi: 0x6fb89a, lo: 10, hi: 28 },
  { bg: 0x050b17, lamp: 0x7fc8ff, win: 0x9fd8ff, bld: 0x0c1528, hemi: 0x7fa6e0, lo: 18, hi: 40 },
];

function gateTexture(c: Chapter, no: number) {
  const cv = document.createElement("canvas"); cv.width = 1024; cv.height = 300; const x = cv.getContext("2d")!;
  x.fillStyle = "rgba(5,6,7,.88)"; x.fillRect(0, 0, 1024, 300);
  x.strokeStyle = "#e8b65a"; x.lineWidth = 6; x.strokeRect(8, 8, 1008, 284);
  x.fillStyle = "#e8b65a"; x.font = "600 30px 'IBM Plex Mono', monospace"; x.fillText(`CHAPTER 0${no}`, 40, 64);
  x.fillStyle = "#f4f2eb"; x.font = "800 132px 'Big Shoulders Stencil Display', Impact, sans-serif"; x.fillText(c.word, 36, 196);
  x.fillStyle = "#cfcabd"; x.font = "500 34px 'IBM Plex Mono', monospace"; x.fillText(c.line, 40, 262);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

export function startDrive(canvas: HTMLCanvasElement, chapters: Chapter[], hooks: DriveHooks) {
  const mobile = innerWidth < 900;
  const r = new THREE.WebGLRenderer({ canvas, antialias: !mobile });
  r.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.5 : 2));
  r.toneMapping = THREE.ACESFilmicToneMapping; r.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x05070a); scene.fog = new THREE.Fog(0x05070a, 30, 150);
  const pm = new THREE.PMREMGenerator(r); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.35;
  const hemi = new THREE.HemisphereLight(0x7fa6c4, 0x0a0a0a, 0.35); scene.add(hemi);
  const moon = new THREE.DirectionalLight(0xbfd4ff, 1.1); moon.position.set(-6, 10, 4); scene.add(moon);
  const cam = new THREE.PerspectiveCamera(52, 1, 0.1, 400);

  // road
  const LEN = FIRST + GAP * chapters.length + 120;
  const gateZ = chapters.map((_, i) => -(FIRST + i * GAP));
  const zoneOf = (z: number) => { let k = 0; gateZ.forEach((g, i) => { if (z < g - 4) k = i + 1; }); return Math.min(k, THEMES.length - 1); };
  const tmpA = new THREE.Color(), tmpB = new THREE.Color();
  const themeColor = (z: number, key: "bg" | "lamp" | "win" | "bld" | "hemi", out: THREE.Color) => {
    out.set(THEMES[0][key]);
    gateZ.forEach((g, i) => { if (i + 1 >= THEMES.length) return; const k = Math.min(1, Math.max(0, (g + 10 - z) / 26)); const e = k * k * (3 - 2 * k); if (e > 0) out.lerp(tmpA.set(THEMES[i + 1][key]), e); });
    return out;
  };
  const road = new THREE.Mesh(new THREE.PlaneGeometry(9, LEN + 200), new THREE.MeshStandardMaterial({ color: 0x15181b, roughness: 0.75, metalness: 0.1 }));
  road.rotation.x = -Math.PI / 2; road.position.z = -(LEN / 2); scene.add(road);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, LEN + 400), new THREE.MeshStandardMaterial({ color: 0x07090b, roughness: 1 }));
  ground.rotation.x = -Math.PI / 2; ground.position.set(0, -0.02, -(LEN / 2)); scene.add(ground);
  // lane dashes and edge lines (instanced)
  const dashG = new THREE.PlaneGeometry(0.16, 2.4), dashM = new THREE.MeshBasicMaterial({ color: 0xe8b65a });
  const nD = Math.ceil(LEN / 6) + 30, dashes = new THREE.InstancedMesh(dashG, dashM, nD); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0));
  for (let i = 0; i < nD; i++) { m4.compose(new THREE.Vector3(0, 0.01, 20 - i * 6), q, new THREE.Vector3(1, 1, 1)); dashes.setMatrixAt(i, m4); } scene.add(dashes);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.PlaneGeometry(0.12, LEN + 200), new THREE.MeshBasicMaterial({ color: 0xdfe6ea })); e.rotation.x = -Math.PI / 2; e.position.set(4.2 * s, 0.01, -(LEN / 2)); scene.add(e); }
  // street lights
  const poleG = new THREE.CylinderGeometry(0.06, 0.08, 6, 6), poleM = new THREE.MeshStandardMaterial({ color: 0x2a2f33, metalness: 0.6, roughness: 0.4 });
  const lampG = new THREE.SphereGeometry(0.22, 10, 8), lampM = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const nP = Math.ceil(LEN / 18) + 6, poles = new THREE.InstancedMesh(poleG, poleM, nP * 2), lamps = new THREE.InstancedMesh(lampG, lampM, nP * 2);
  for (let i = 0; i < nP; i++) for (const [k, s] of [[0, -1], [1, 1]] as const) { const z = 10 - i * 18; m4.makeTranslation(6.2 * s, 3, z); poles.setMatrixAt(i * 2 + k, m4); m4.makeTranslation(5.6 * s, 6, z); lamps.setMatrixAt(i * 2 + k, m4); lamps.setColorAt(i * 2 + k, themeColor(z, "lamp", tmpB)); }
  scene.add(poles, lamps);
  const glowTex = (() => { const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d")!; const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, "rgba(255,255,255,.9)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  for (let i = 0; i < nP; i++) for (const s of [-1, 1]) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: themeColor(10 - i * 18, "lamp", new THREE.Color()) })); sp.scale.set(3, 3, 1); sp.position.set(5.6 * s, 6, 10 - i * 18); scene.add(sp); }
  // pools of light on the road
  const poolTex = (() => { const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d")!; const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "rgba(255,255,255,.26)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
  const poolM = new THREE.MeshBasicMaterial({ map: poolTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  for (let i = 0; i < nP; i++) for (const s of [-1, 1]) { const pm2 = poolM.clone(); pm2.color = themeColor(10 - i * 18, "lamp", new THREE.Color()); const p = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), pm2); p.rotation.x = -Math.PI / 2; p.position.set(3.2 * s, 0.02, 10 - i * 18); scene.add(p); }
  // city silhouette
  const bG = new THREE.BoxGeometry(1, 1, 1), bM = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 }), nB = 120, blds = new THREE.InstancedMesh(bG, bM, nB);
  const towers: { x: number; z: number; w: number; h: number }[] = [];
  for (let i = 0; i < nB; i++) { const s = i % 2 ? 1 : -1, bz = 20 - Math.random() * (LEN + 60), th = THEMES[zoneOf(bz)], h = th.lo + Math.random() * (th.hi - th.lo), w = 4 + Math.random() * 8, bx = s * (16 + Math.random() * 30);
    m4.compose(new THREE.Vector3(bx, h / 2, bz), new THREE.Quaternion(), new THREE.Vector3(w, h, w)); blds.setMatrixAt(i, m4); blds.setColorAt(i, themeColor(bz, "bld", tmpB)); if (zoneOf(bz) === 4 && h > 26) towers.push({ x: bx, z: bz, w, h }); }
  scene.add(blds);
  // window lights
  const wG = new THREE.PlaneGeometry(0.6, 0.9), wM = new THREE.MeshBasicMaterial({ color: 0xffffff }), nW = 500, wins = new THREE.InstancedMesh(wG, wM, nW);
  for (let i = 0; i < nW; i++) { const s = Math.random() < 0.5 ? 1 : -1, wz = 20 - Math.random() * (LEN + 60), wth = THEMES[zoneOf(wz)]; wins.setColorAt(i, themeColor(wz, "win", tmpB)); m4.compose(new THREE.Vector3(s * (14 + Math.random() * 4), 1.5 + Math.random() * Math.min(18, wth.hi - 2), wz), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, s > 0 ? -Math.PI / 2 : Math.PI / 2, 0)), new THREE.Vector3(1, 1, 1)); wins.setMatrixAt(i, m4); }
  scene.add(wins);

  // landmarks that place each stretch of the road in my timeline
  const board = (lines: string[], fg: string, bg: string, bx: number, bz: number, w = 7, h = 3.4, y = 5) => {
    const c = document.createElement("canvas"); c.width = 512; c.height = 248; const g = c.getContext("2d")!;
    g.fillStyle = bg; g.fillRect(0, 0, 512, 248); g.strokeStyle = fg; g.lineWidth = 8; g.strokeRect(6, 6, 500, 236); g.fillStyle = fg; g.textAlign = "center";
    g.font = "600 28px 'IBM Plex Mono', monospace"; g.fillText(lines[0], 256, 62);
    g.font = "800 86px 'Big Shoulders Stencil Display', Impact, sans-serif"; g.fillText(lines[1], 256, 160);
    if (lines[2]) { g.font = "500 26px 'IBM Plex Mono', monospace"; g.fillText(lines[2], 256, 212); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const grp = new THREE.Group(); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, toneMapped: false }));
    m.position.y = y; m.rotation.y = bx > 0 ? -0.5 : 0.5; grp.add(m);
    for (const sx of [-w * 0.3, w * 0.3]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.15, y - h / 2, 0.15), new THREE.MeshStandardMaterial({ color: 0x222222 })); leg.position.set(sx * Math.cos(m.rotation.y), (y - h / 2) / 2, -sx * Math.sin(m.rotation.y)); grp.add(leg); }
    grp.position.set(bx, 0, bz); scene.add(grp);
  };
  // hometown: coconut palms along the road
  const trunkM = new THREE.MeshStandardMaterial({ color: 0x3a2a1c, roughness: 1 }), leafM = new THREE.MeshStandardMaterial({ color: 0x1d3a22, roughness: 1, side: THREE.DoubleSide });
  for (let i = 0; i < 8; i++) for (const s of [-1, 1]) { const tz = 6 - i * 7 - (s > 0 ? 3 : 0); if (zoneOf(tz) !== 0) continue; const tree = new THREE.Group();
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.2, 6, 6), trunkM); tr.position.y = 3; tr.rotation.z = s * 0.08; tree.add(tr);
    for (let k = 0; k < 6; k++) { const lf = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 2.6), leafM); lf.position.set(Math.cos(k) * 0.9 + s * 0.24, 6, Math.sin(k) * 0.9); lf.rotation.set(Math.PI / 2.6, k * 1.05, 0); tree.add(lf); }
    tree.position.set(s * (8 + (i % 3)), 0, tz); scene.add(tree); }
  board(["SRIKAKULAM", "THE START", "a kid who built things"], "#ffcf8a", "#1a1218", -9.5, -22);
  board(["VIT · VELLORE", "BAJA BUGGY", "Team Kshatriya · AIR 8"], "#ffb35c", "#1c1008", 9.5, gateZ[0] - 28);
  board(["BENGALURU · E-COMMERCE", "ADD TO CART", "visits → cart → purchase"], "#ff8fc2", "#1a0b1c", -9.5, gateZ[1] - 24);
  board(["GURUGRAM · AI", "SHIP IT", "build → test → launch"], "#9fd8ff", "#081222", 10.5, gateZ[3] - 40);
  // Delhi: an India Gate-style arch on the horizon
  { const am = new THREE.MeshStandardMaterial({ color: 0x1d2a22, roughness: 0.8 }), arch = new THREE.Group();
    for (const sx of [-4, 4]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(3, 14, 3), am); leg.position.set(sx, 7, 0); arch.add(leg); }
    const top = new THREE.Mesh(new THREE.BoxGeometry(11, 3, 3.2), am); top.position.y = 15.5; arch.add(top); const cap = new THREE.Mesh(new THREE.BoxGeometry(6, 1.6, 2.4), am); cap.position.y = 17.8; arch.add(cap);
    const rim = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(11, 3, 3.2)), new THREE.LineBasicMaterial({ color: 0xe8c25a })); rim.position.y = 15.5; arch.add(rim);
    arch.position.set(-22, 0, gateZ[2] - 52); arch.rotation.y = 0.35; scene.add(arch); }
  // Gurugram: glass towers outlined in light
  const edgeM = new THREE.LineBasicMaterial({ color: 0x7fc8ff, transparent: true, opacity: 0.55 });
  towers.slice(0, 10).forEach((tw) => { const e = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(tw.w, tw.h, tw.w)), edgeM); e.position.set(tw.x, tw.h / 2, tw.z); scene.add(e); });

  // gates
  chapters.forEach((c, i) => {
    const g = new THREE.Group(); g.position.z = gateZ[i];
    const fm = new THREE.MeshStandardMaterial({ color: 0x1b1f22, metalness: 0.7, roughness: 0.35 });
    for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.35, 6.2, 0.35), fm); p.position.set(4.9 * s, 3.1, 0); g.add(p); const l = new THREE.Mesh(new THREE.BoxGeometry(0.08, 6.2, 0.08), new THREE.MeshBasicMaterial({ color: 0xe8b65a })); l.position.set(4.68 * s, 3.1, 0.2); g.add(l); }
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(9.6, 2.82), new THREE.MeshBasicMaterial({ map: gateTexture(c, i + 1), transparent: true }));
    panel.position.set(0, 6.0, 0.1); g.add(panel); scene.add(g);
  });

  // the buggy, with headlights
  const buggy = createBuggy(); const car = new THREE.Group(); car.add(buggy.root); buggy.root.rotation.y = Math.PI; scene.add(car);
  const head = new THREE.SpotLight(0xfff2dc, 40, 40, 0.5, 0.6, 1.4); head.position.set(0, 1.1, -0.9); head.target.position.set(0, 0, -14); car.add(head, head.target);
  const tail = new THREE.PointLight(0xff2a1a, 3, 5); tail.position.set(0, 0.8, 1.1); car.add(tail);
  // dust / speed streaks behind the car
  const N = 260, dp = new Float32Array(N * 3); for (let i = 0; i < N; i++) dp.set([(Math.random() - 0.5) * 8, Math.random() * 3, Math.random() * -60 + 10], i * 3);
  const dust = new THREE.Points(new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(dp, 3)), new THREE.PointsMaterial({ color: 0xffd9a0, size: 0.06, transparent: true, opacity: 0.6 })); scene.add(dust);

  const size = () => { const w = canvas.clientWidth, h = canvas.clientHeight; r.setSize(w, h, false); cam.aspect = w / h; cam.fov = w / h < 0.8 ? 68 : 52; cam.updateProjectionMatrix(); };
  size(); addEventListener("resize", size);

  // input: hold to boost, drag or arrows to steer
  let boost = false, steer = 0, dragX: number | null = null, keyL = false, keyR = false;
  const setBoost = (b: boolean) => { if (b !== boost) { boost = b; hooks.onBoost(b); } };
  canvas.addEventListener("pointerdown", (e) => { setBoost(true); dragX = e.clientX; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener("pointermove", (e) => { if (dragX !== null) steer = Math.max(-1, Math.min(1, (e.clientX - dragX) / 120)); });
  const up = () => { setBoost(false); dragX = null; steer = 0; }; canvas.addEventListener("pointerup", up); canvas.addEventListener("pointercancel", up);
  const kd = (e: KeyboardEvent) => { if (e.code === "Space" || e.key === "ArrowUp") { e.preventDefault(); setBoost(true); } if (e.key === "ArrowLeft") keyL = true; if (e.key === "ArrowRight") keyR = true; };
  const ku = (e: KeyboardEvent) => { if (e.code === "Space" || e.key === "ArrowUp") setBoost(false); if (e.key === "ArrowLeft") keyL = false; if (e.key === "ArrowRight") keyR = false; };
  addEventListener("keydown", kd); addEventListener("keyup", ku);


  /* ---------- story effects, one per chapter, each tells that chapter ---------- */
  type Fx = { t: number; update(dt: number, t: number): boolean };
  const fxs: Fx[] = [];
  const sfx = (n: string, d = 0) => hooks.onFx && hooks.onFx(n, d);
  const label = (lines: string[], bg: string, fg: string, w = 512, h = 256) => {
    const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d")!;
    x.fillStyle = bg; x.fillRect(0, 0, w, h); x.strokeStyle = fg; x.lineWidth = 8; x.strokeRect(6, 6, w - 12, h - 12);
    x.fillStyle = fg; x.textAlign = "center";
    if (!lines[0]) { x.font = `800 ${Math.round(h * 0.5)}px 'Big Shoulders Stencil Display', Impact, sans-serif`; x.fillText(lines[1], w / 2, h * 0.68); }
    else {
      x.font = "600 30px 'IBM Plex Mono', monospace"; x.fillText(lines[0], w / 2, h * 0.27);
      x.font = "800 74px 'Big Shoulders Stencil Display', Impact, sans-serif"; x.fillText(lines[1], w / 2, h * 0.62);
      if (lines[2]) { x.font = "500 28px 'IBM Plex Mono', monospace"; x.fillText(lines[2], w / 2, h * 0.84); }
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  };
  // 1 ENGINEER: a hard brake test, sparks off the wheels and glowing discs (I designed the brakes)
  function fxBrake() {
    const n = 260, pos = new Float32Array(n * 3), vel: THREE.Vector3[] = [], life = new Float32Array(n);
    const g = new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const pts = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffb347, size: 0.09, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); scene.add(pts);
    const discs = [-0.74, 0.74].map((sx) => { const d = new THREE.Mesh(new THREE.CircleGeometry(0.2, 20), new THREE.MeshBasicMaterial({ color: 0xff5a10, transparent: true, opacity: 0, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })); d.rotation.y = Math.PI / 2; d.position.set(sx * 1.02, 0.29, -0.72); car.add(d); return d; });
    sfx("brake");
    fxs.push({ t: 0, update(dt) {
      this.t += dt; const T = this.t;
      for (let i = 0; i < n; i++) {
        if (life[i] <= 0 && T < 1.4 && Math.random() < 0.35) { const sx = Math.random() < 0.5 ? -0.75 : 0.75, zz = Math.random() < 0.5 ? -0.72 : 0.8; pos.set([car.position.x + sx, 0.06, car.position.z + zz], i * 3); vel[i] = new THREE.Vector3(sx * (1 + Math.random() * 2), 1 + Math.random() * 2.5, 2 + Math.random() * 4); life[i] = 0.5 + Math.random() * 0.5; }
        if (life[i] > 0) { life[i] -= dt; const v = vel[i]; v.y -= 9 * dt; pos[i * 3] += v.x * dt; pos[i * 3 + 1] = Math.max(0.02, pos[i * 3 + 1] + v.y * dt); pos[i * 3 + 2] += v.z * dt; } else pos[i * 3 + 1] = -5;
      }
      g.attributes.position.needsUpdate = true;
      discs.forEach((d) => { (d.material as THREE.MeshBasicMaterial).opacity = Math.max(0, Math.min(1, T * 3) - Math.max(0, T - 1.6) * 0.8); });
      if (T > 3) { scene.remove(pts); discs.forEach((d) => car.remove(d)); return false; } return true; } });
  }
  // 2 ANALYST: a hologram funnel rises by the road; the last step drops and is marked (the 5% leak)
  function fxFunnel(z0: number) {
    const grp = new THREE.Group(); grp.position.set(-5.4, 0, z0 - 7); grp.rotation.y = 0.9; grp.scale.setScalar(1.15); scene.add(grp);
    const rows = [[4.2, 0x7fc8ff, "VISITS"], [3, 0x7fc8ff, "ADD TO CART"], [1.6, 0xff4d4d, "PURCHASE −5%/yr"]] as const;
    const bars = rows.map(([w, c, txt], i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.9), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
      m.position.y = 3.3 - i * 1.1; grp.add(m);
      const tx = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.8), new THREE.MeshBasicMaterial({ map: label(["", txt as string], "rgba(0,0,0,0)", "#0b1012", 512, 128), transparent: true, opacity: 0, depthWrite: false }));
      tx.position.set(0, m.position.y, 0.02); grp.add(tx); return [m, tx] as const; });
    const beam = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 0.06), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending })); grp.add(beam);
    [0, 0.45, 0.9].forEach((d) => sfx("blip", d)); sfx("alarm", 1.5);
    fxs.push({ t: 0, update(dt) { this.t += dt; const T = this.t;
      bars.forEach(([m, tx], i) => { const a = Math.max(0, Math.min(1, (T - i * 0.45) * 3)); const fade = T > 3.4 ? Math.max(0, 1 - (T - 3.4) * 2) : 1;
        (m.material as THREE.MeshBasicMaterial).opacity = 0.75 * a * fade * (i === 2 && T > 1.5 ? 0.6 + 0.4 * Math.sin(T * 14) : 1); (tx.material as THREE.MeshBasicMaterial).opacity = a * fade;
        m.scale.x = a; if (i === 2 && T > 1.5) m.position.y = 3.3 - 2 * 1.1 - Math.min(0.4, (T - 1.5) * 1.2); });
      beam.position.y = 3.9 - ((T * 2.4) % 3.6); (beam.material as THREE.MeshBasicMaterial).opacity = T < 3.4 ? 0.8 : 0;
      if (T > 4) { scene.remove(grp); return false; } return true; } });
  }
  // 3 OPERATOR: three problems on the roadside; each is shot down and flips to the result
  function fxTargets(z0: number) {
    const probs = [["PROBLEM", "₹2.5 CR", "B2C stuck"], ["PROBLEM", "50%", "data accurate"], ["PROBLEM", "MANUAL", "ops by hand"]];
    const sols = [["FIXED", "B2B2C", "₹2,000 Cr AUM"], ["FIXED", "95%", "data accurate"], ["FIXED", "~80%", "ops automated"]];
    const tg = probs.map((p, i) => { const side = i % 2 ? 1 : -1; const m = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.3), new THREE.MeshBasicMaterial({ map: label(p, "#2a0b0b", "#ff4d4d"), side: THREE.DoubleSide }));
      m.position.set(side * 4.2, 2.4, z0 - 9 - i * 6); m.rotation.y = -side * 0.5; scene.add(m);
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.8, 0.08), new THREE.MeshStandardMaterial({ color: 0x333333 })); post.position.set(m.position.x, 0.9, m.position.z); scene.add(post); return { m, post, hit: false, i }; });
    const tracers: { l: THREE.Line; t: number }[] = [];
    const flash = new THREE.PointLight(0xffc56b, 0, 8); scene.add(flash);
    tg.forEach((_, i) => { sfx("shot", 0.45 + i * 0.65); sfx("ping", 0.52 + i * 0.65); });
    fxs.push({ t: 0, update(dt) { this.t += dt; const T = this.t;
      tg.forEach((o) => { const at = 0.45 + o.i * 0.65;
        if (!o.hit && T > at) { o.hit = true; (o.m.material as THREE.MeshBasicMaterial).map = label(sols[o.i], "#0b2a14", "#6ee7a0"); (o.m.material as THREE.MeshBasicMaterial).needsUpdate = true;
          const geo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(car.position.x, 1.1, car.position.z - 0.8), o.m.position.clone()]);
          const l = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: 0xffd28a, transparent: true })); scene.add(l); tracers.push({ l, t: 0 });
          flash.position.set(car.position.x, 1.2, car.position.z - 1); flash.intensity = 30; }
        if (o.hit) { const k = Math.min(1, (T - at) * 4); o.m.rotation.x = Math.sin(k * Math.PI) * 0.6; } });
      tracers.forEach((tr) => { tr.t += dt; (tr.l.material as THREE.LineBasicMaterial).opacity = Math.max(0, 1 - tr.t * 6); });
      flash.intensity *= Math.pow(0.0005, dt);
      if (T > 5.5) { tg.forEach((o) => { scene.remove(o.m); scene.remove(o.post); }); tracers.forEach((tr) => scene.remove(tr.l)); scene.remove(flash); return false; } return true; } });
  }
  // 4 BUILDER: blueprint wireframes rise up beside the road, one per thing I'm building now
  function fxBuild(z0: number) {
    const things = [["DECCO", "≈₹2 lakh"], ["AI WING", "VP"], ["NUTRISATHI", "live"]];
    const parts = things.map((tt, i) => { const side = i % 2 ? 1 : -1, h = 3 + i * 1.4;
      const box = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(2.4, h, 2.4)), new THREE.LineBasicMaterial({ color: i === 2 ? 0xe8b65a : 0x7fc8ff, transparent: true }));
      box.position.set(side * 6.5, h / 2, z0 - 8 - i * 6); box.scale.y = 0.001; scene.add(box);
      const tag = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.3), new THREE.MeshBasicMaterial({ map: label(["BUILDING", tt[0], tt[1]], "rgba(10,34,54,.85)", "#cfe6f7"), transparent: true, opacity: 0, side: THREE.DoubleSide }));
      tag.position.set(side * 6.5, h + 1, box.position.z); tag.rotation.y = -side * 0.4; scene.add(tag); return { box, tag, h, i }; });
    parts.forEach((_, i) => sfx("build", 0.3 + i * 0.55));
    fxs.push({ t: 0, update(dt) { this.t += dt; const T = this.t;
      parts.forEach((o) => { const k = Math.max(0.001, Math.min(1, (T - 0.3 - o.i * 0.55) * 1.6)); o.box.scale.y = k * (2 - k); o.box.position.y = (o.h * o.box.scale.y) / 2; (o.tag.material as THREE.MeshBasicMaterial).opacity = Math.max(0, Math.min(1, (T - 0.9 - o.i * 0.55) * 3)); });
      if (T > 6) { parts.forEach((o) => { scene.remove(o.box); scene.remove(o.tag); }); return false; } return true; } });
  }
  const chapterFx = (i: number) => { const z0 = gateZ[i]; if (i === 0) fxBrake(); else if (i === 1) fxFunnel(z0); else if (i === 2) fxTargets(z0); else if (i === 3) fxBuild(z0); };

  // drive + cinematic cameras: chase, low front, side tracking, overhead, by chapter
  let z = 8, x = 0, speed = 0, slowT = 0, yawV = 0, next = 0, finale = false, done = false, ft = 0, t = 0, alive = true;
  const shots = ["chase", "front", "side", "chase", "low"];
  const clock = new THREE.Clock(); const camPos = new THREE.Vector3(0, 3, 16), look = new THREE.Vector3();
  function loop() {
    if (!alive) return; requestAnimationFrame(loop);
    const dt = Math.min(0.05, clock.getDelta()); t += dt;
    slowT = Math.max(0, slowT - dt);
    const target = finale ? 0 : slowT > 0 ? 6 : boost ? 38 : 20; speed += (target - speed) * Math.min(1, dt * (finale ? 2.2 : slowT > 0 ? 3.5 : 1.4));
    z -= speed * dt;
    const want = (keyL ? -1 : 0) + (keyR ? 1 : 0) + steer; x += (want * 2.6 - x) * Math.min(1, dt * 3); x = Math.max(-2.8, Math.min(2.8, x));
    yawV += ((-(want * 2.6 - x) * 0.12) - yawV) * Math.min(1, dt * 6);
    car.position.set(x, 0, z); car.rotation.y = yawV; car.rotation.z = Math.sin(t * 30) * 0.004 * (speed / 30);
    buggy.update(dt, t);
    themeColor(z - 18, "bg", tmpB); (scene.background as THREE.Color).copy(tmpB); (scene.fog as THREE.Fog).color.copy(tmpB); themeColor(z - 18, "hemi", hemi.color);
    if (next < gateZ.length && z < gateZ[next] + 6) { hooks.onGate(next); chapterFx(next); next++; slowT = next === 3 ? 3.6 : 2.8; }
    for (let i = fxs.length - 1; i >= 0; i--) if (!fxs[i].update(dt, t)) fxs.splice(i, 1);
    if (!finale && next >= gateZ.length && z < gateZ[gateZ.length - 1] - 30) { finale = true; hooks.onFinale(); }
    if (finale) ft += dt;
    // dust follows
    const pa = dust.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < N; i++) { let pz = pa.getZ(i); if (pz > z + 12 || pz < z - 50) { pa.setXYZ(i, x + (Math.random() - 0.5) * 8, Math.random() * 3, z + Math.random() * -40 - 4); } } pa.needsUpdate = true;
    // cameras
    const shot = finale ? "hero" : shots[Math.min(next, shots.length - 1)];
    const p = new THREE.Vector3();
    if (shot === "chase") { p.set(x * 0.6, 2.4, z + 7.5); look.set(x, 1, z - 8); }
    else if (shot === "front") { p.set(x - 1.4, 0.9, z - 9); look.set(x, 0.8, z); }
    else if (shot === "side") { p.set(x + 6, 1.4, z - 1.5); look.set(x, 0.9, z - 2); }
    else if (shot === "low") { p.set(x - 3.2, 0.55, z + 3.5); look.set(x, 1.1, z - 7); }
    else { const a = Math.min(1, ft / 2.2); p.set(x + 3.6 - a * 1.2, 1.2 + a * 0.6, z - 4.5 - a); look.set(x, 0.9, z); }
    const snap = camPos.distanceTo(p) > 9; if (snap) camPos.copy(p); else camPos.lerp(p, Math.min(1, dt * 5));
    cam.position.copy(camPos); cam.lookAt(look);
    if (!finale) cam.position.y += Math.sin(t * 24) * 0.012 * (speed / 30);
    r.render(scene, cam);
    if (finale && ft > 3.2 && !done) done = true;
  }
  loop();
  return {
    stop() { alive = false; removeEventListener("keydown", kd); removeEventListener("keyup", ku); removeEventListener("resize", size); r.dispose(); },
  };
}
