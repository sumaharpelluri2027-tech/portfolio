// The opening titles: my BAJA buggy drives a night road through four chapter gates.
// Light interaction only: hold to boost, drag or arrow keys to steer. It drives itself if you do nothing.
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { createBuggy } from "../scene/buggy";

export interface Chapter { word: string; line: string; big: string; img: string }
export interface DriveHooks { onGate(i: number): void; onFinale(): void; onBoost(on: boolean): void }

const GAP = 62, FIRST = 46;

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
  scene.add(new THREE.HemisphereLight(0x7fa6c4, 0x0a0a0a, 0.35));
  const moon = new THREE.DirectionalLight(0xbfd4ff, 1.1); moon.position.set(-6, 10, 4); scene.add(moon);
  const cam = new THREE.PerspectiveCamera(52, 1, 0.1, 400);

  // road
  const LEN = FIRST + GAP * chapters.length + 120;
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
  const lampG = new THREE.SphereGeometry(0.22, 10, 8), lampM = new THREE.MeshBasicMaterial({ color: 0xffc56b });
  const nP = Math.ceil(LEN / 18) + 6, poles = new THREE.InstancedMesh(poleG, poleM, nP * 2), lamps = new THREE.InstancedMesh(lampG, lampM, nP * 2);
  for (let i = 0; i < nP; i++) for (const [k, s] of [[0, -1], [1, 1]] as const) { const z = 10 - i * 18; m4.makeTranslation(6.2 * s, 3, z); poles.setMatrixAt(i * 2 + k, m4); m4.makeTranslation(5.6 * s, 6, z); lamps.setMatrixAt(i * 2 + k, m4); }
  scene.add(poles, lamps);
  const glowTex = (() => { const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d")!; const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, "rgba(255,197,107,.9)"); g.addColorStop(1, "rgba(255,197,107,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  for (let i = 0; i < nP; i++) for (const s of [-1, 1]) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); sp.scale.set(3, 3, 1); sp.position.set(5.6 * s, 6, 10 - i * 18); scene.add(sp); }
  // pools of light on the road
  const poolTex = (() => { const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d")!; const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "rgba(255,190,100,.28)"); g.addColorStop(1, "rgba(255,190,100,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
  const poolM = new THREE.MeshBasicMaterial({ map: poolTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  for (let i = 0; i < nP; i++) for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), poolM); p.rotation.x = -Math.PI / 2; p.position.set(3.2 * s, 0.02, 10 - i * 18); scene.add(p); }
  // city silhouette
  const bG = new THREE.BoxGeometry(1, 1, 1), bM = new THREE.MeshStandardMaterial({ color: 0x0b0e12, roughness: 1 }), nB = 120, blds = new THREE.InstancedMesh(bG, bM, nB);
  for (let i = 0; i < nB; i++) { const s = i % 2 ? 1 : -1, h = 6 + Math.random() * 26, w = 4 + Math.random() * 8; m4.compose(new THREE.Vector3(s * (16 + Math.random() * 30), h / 2, 20 - Math.random() * (LEN + 60)), new THREE.Quaternion(), new THREE.Vector3(w, h, w)); blds.setMatrixAt(i, m4); }
  scene.add(blds);
  // window lights
  const wG = new THREE.PlaneGeometry(0.6, 0.9), wM = new THREE.MeshBasicMaterial({ color: 0xffd28a }), nW = 500, wins = new THREE.InstancedMesh(wG, wM, nW);
  for (let i = 0; i < nW; i++) { const s = Math.random() < 0.5 ? 1 : -1; m4.compose(new THREE.Vector3(s * (14 + Math.random() * 4), 2 + Math.random() * 18, 20 - Math.random() * (LEN + 60)), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, s > 0 ? -Math.PI / 2 : Math.PI / 2, 0)), new THREE.Vector3(1, 1, 1)); wins.setMatrixAt(i, m4); }
  scene.add(wins);

  // gates
  const gateZ = chapters.map((_, i) => -(FIRST + i * GAP));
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
    if (next < gateZ.length && z < gateZ[next] + 6) { hooks.onGate(next); next++; slowT = 2.8; }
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
