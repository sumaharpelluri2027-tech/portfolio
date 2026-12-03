// "Sumahar delivers": a 3D night ride through Blinkit's problems, solved with the skills I've used.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const PROBLEMS = [
  { p: 'ORDER RUNNING LATE', s: 'SOP', how: 'I write the SOP for the common case, so the store stops improvising.', proof: 'Ops built from zero at Rabbit Invest' },
  { p: 'STOCK-OUT AT THE STORE', s: 'DEMAND VIEW', how: 'Cut demand by SKU and area to see the stock-out before it happens.', proof: 'Myntra: 15% fall traced by SKU' },
  { p: 'INVENTORY DATA MISMATCH', s: 'QC CHECKS', how: 'Checks where the data comes in, not at month-end.', proof: '50% → 95% accuracy, 7 vendor APIs' },
  { p: 'MANUAL HAND-OFFS', s: 'AUTOMATION', how: 'Script the repeat work and give it an owner.', proof: '80% of manual ops automated' },
  { p: 'CART DROP-OFFS', s: 'FUNNEL FIX', how: 'Find the step where people leave, fix that one first.', proof: 'Conversion 10% → 50%' },
];

export function startRide(host, hud, onDone) {
  const mobile = matchMedia('(max-width: 860px)').matches || matchMedia('(pointer: coarse)').matches;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new THREE.WebGLRenderer({ antialias: !mobile, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.25 : 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = !mobile; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  host.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0b0a1a); scene.fog = new THREE.Fog(0x0b0a1a, 26, 110);
  const camera = new THREE.PerspectiveCamera(56, 1, 0.1, 300);
  const composer = new EffectComposer(renderer); composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), mobile ? 0.55 : 0.8, 0.5, 0.82); composer.addPass(bloom); composer.addPass(new OutputPass());

  // light
  scene.add(new THREE.HemisphereLight(0x8fa0ff, 0x1a1020, 0.65));
  const moon = new THREE.DirectionalLight(0xb9c4ff, 0.9); moon.position.set(-20, 30, -10); moon.castShadow = !mobile;
  moon.shadow.mapSize.set(1024, 1024); Object.assign(moon.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, far: 80 }); scene.add(moon); scene.add(moon.target);

  const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };

  // road: wet asphalt with moving dashes
  const roadTex = canvasTex(256, 512, (g, w, h) => { g.fillStyle = '#17161f'; g.fillRect(0, 0, w, h); for (let i = 0; i < 1800; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * 0.05})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
    g.fillStyle = '#f8cb46'; g.fillRect(w * 0.33 - 3, 0, 6, h * 0.5); g.fillRect(w * 0.66 - 3, 0, 6, h * 0.5); g.fillStyle = '#ffffff'; g.fillRect(6, 0, 6, h); g.fillRect(w - 12, 0, 6, h); });
  roadTex.wrapS = roadTex.wrapT = THREE.RepeatWrapping; roadTex.repeat.set(1, 14);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(10.5, 220), new THREE.MeshStandardMaterial({ map: roadTex, roughness: 0.35, metalness: 0.4 }));
  road.rotation.x = -Math.PI / 2; road.position.z = -90; road.receiveShadow = true; scene.add(road);
  const walk = new THREE.MeshStandardMaterial({ color: 0x2a2838, roughness: 0.8 });
  for (const sx of [-1, 1]) { const s = new THREE.Mesh(new THREE.BoxGeometry(5, 0.3, 220), walk); s.position.set(sx * 7.75, 0.15, -90); s.receiveShadow = true; scene.add(s); }

  // city: instanced buildings with lit windows
  const winTex = canvasTex(128, 256, (g, w, h) => { g.fillStyle = '#121022'; g.fillRect(0, 0, w, h); for (let y = 6; y < h; y += 14) for (let x = 6; x < w; x += 14) { const r = Math.random(); g.fillStyle = r < 0.35 ? '#ffd27a' : r < 0.45 ? '#8fe3ff' : '#1d1a30'; g.fillRect(x, y, 8, 9); } });
  const bMat = new THREE.MeshStandardMaterial({ map: winTex, emissive: 0xffffff, emissiveMap: winTex, emissiveIntensity: 0.55, roughness: 0.9 });
  const N = 60, bld = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), bMat, N); const bData = [];
  const m4 = new THREE.Matrix4();
  for (let i = 0; i < N; i++) { const side = i % 2 ? 1 : -1, w = 5 + Math.random() * 5, h = 6 + Math.random() * 22, d = 6 + Math.random() * 6; bData.push({ x: side * (13 + w / 2 + Math.random() * 3), z: -Math.floor(i / 2) * 7.4, w, h, d }); }
  scene.add(bld);
  // neon shop signs
  const SIGNS = ['DARK STORE', '24×7', 'GROCERY', '10 MIN', 'MILK · BREAD', 'PHARMACY', 'OPEN', 'FRESH'];
  const signs = []; const neonCols = ['#f8cb46', '#2bff88', '#ff5fb0', '#5ad1ff'];
  for (let i = 0; i < 14; i++) { const txt = SIGNS[i % SIGNS.length], col = neonCols[i % 4];
    const t = canvasTex(512, 128, (g, w, h) => { g.fillStyle = '#0c0b14'; g.fillRect(0, 0, w, h); g.strokeStyle = col; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, h - 16); g.font = '800 64px Inter, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = col; g.shadowBlur = 18; g.fillStyle = col; g.fillText(txt, w / 2, h / 2 + 4); });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 1.1), new THREE.MeshBasicMaterial({ map: t, toneMapped: false }));
    const side = i % 2 ? 1 : -1; m.position.set(side * 10.3, 3.6 + Math.random() * 2, -i * 15 - 8); m.rotation.y = -side * Math.PI / 2.3; scene.add(m); signs.push(m); }
  // street lights
  const poleM = new THREE.MeshStandardMaterial({ color: 0x3b3a48, metalness: 0.6, roughness: 0.4 }), bulbM = new THREE.MeshBasicMaterial({ color: 0xffd9a0, toneMapped: false });
  const lamps = [];
  for (let i = 0; i < 12; i++) { const g = new THREE.Group(), side = i % 2 ? 1 : -1; const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 6.5, 8), poleM); pole.position.y = 3.25; g.add(pole);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.08, 0.08), poleM); arm.position.set(-side * 0.8, 6.4, 0); g.add(arm); const b = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 8), bulbM); b.position.set(-side * 1.5, 6.25, 0); g.add(b);
    g.position.set(side * 5.9, 0, -i * 18); scene.add(g); lamps.push(g); }
  const pl1 = new THREE.PointLight(0xffc98a, 30, 22, 1.6); pl1.position.set(0, 5.5, -8); scene.add(pl1);

  // scooter + me
  const rider = new THREE.Group(); scene.add(rider);
  const yel = new THREE.MeshStandardMaterial({ color: 0xf8cb46, metalness: 0.35, roughness: 0.3 }), blk = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.6 }), chrome = new THREE.MeshStandardMaterial({ color: 0xcfd3da, metalness: 1, roughness: 0.2 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.5, 1.9), yel); body.position.set(0, 0.75, 0); rider.add(body);
  const floor = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.12, 1.0), blk); floor.position.set(0, 0.48, -0.1); rider.add(floor);
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.14, 0.9), blk); seat.position.set(0, 1.07, 0.35); rider.add(seat);
  const front = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.0, 0.35), yel); front.position.set(0, 1.0, -0.85); front.rotation.x = -0.25; rider.add(front);
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.1, 8), chrome); bar.rotation.z = Math.PI / 2; bar.position.set(0, 1.62, -0.95); rider.add(bar);
  const head = new THREE.Mesh(new THREE.CircleGeometry(0.17, 20), new THREE.MeshBasicMaterial({ color: 0xfff4d0, toneMapped: false })); head.position.set(0, 1.35, -1.05); head.rotation.y = Math.PI; rider.add(head);
  const spot = new THREE.SpotLight(0xfff2cc, 60, 40, 0.5, 0.6, 1.2); spot.position.set(0, 1.4, -1.0); spot.target.position.set(0, 0, -14); rider.add(spot); rider.add(spot.target);
  const wheelG = new THREE.TorusGeometry(0.32, 0.12, 12, 24);
  const wheels = [0.75, -0.8].map((z) => { const w = new THREE.Mesh(wheelG, blk); w.rotation.y = Math.PI / 2; w.position.set(0, 0.36, z); rider.add(w); return w; });
  const boxTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#0c831f'; g.fillRect(0, 0, w, h); g.fillStyle = '#f8cb46'; g.font = '900 88px Inter, sans-serif'; g.textAlign = 'center'; g.fillText('10', w / 2, 120); g.font = '800 40px Inter, sans-serif'; g.fillText('MIN', w / 2, 168); g.fillStyle = '#fff'; g.font = '700 22px Inter, sans-serif'; g.fillText('SUMAHAR', w / 2, 220); });
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.85, 0.75), [yel, yel, yel, yel, new THREE.MeshStandardMaterial({ map: boxTex, roughness: 0.5 }), yel]);
  box.material[0] = box.material[1] = box.material[2] = box.material[3] = box.material[5] = new THREE.MeshStandardMaterial({ color: 0x0c831f, roughness: 0.5 });
  box.scale.setScalar(0.8); box.position.set(0, 1.4, 0.95); rider.add(box);
  rider.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  // me, as a cut-out on the seat
  const meTex = new THREE.TextureLoader().load('/assets/img/me-cut.webp'); meTex.colorSpace = THREE.SRGBColorSpace;
  const me = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.82), new THREE.MeshBasicMaterial({ map: meTex, color: 0xd8d8d8, transparent: true, alphaTest: 0.05, side: THREE.DoubleSide, depthTest: false }));
  me.renderOrder = 10; me.position.set(0, 2.05, 0.3); rider.add(me);
  // rim light behind me so the cut-out pops
  const halo = new THREE.Mesh(new THREE.RingGeometry(0.92, 1.0, 48), new THREE.MeshBasicMaterial({ color: 0xf8cb46, transparent: true, opacity: 0.9, toneMapped: false, depthTest: false })); halo.renderOrder = 9; halo.position.set(0, 2.35, 0.3); rider.add(halo);

  // problem walls and skill orbs
  const lanes = [-3.4, 0, 3.4];
  const label = (txt, bg, fg, w = 1024, h = 220, size = 84) => canvasTex(w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = fg; g.lineWidth = 10; g.strokeRect(10, 10, w - 20, h - 20); g.fillStyle = fg; g.font = `900 ${size}px Inter, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + 4); });
  const events = PROBLEMS.map((pr, i) => {
    const lane = [1, 0, 2, 1, 0][i];
    const wall = new THREE.Group();
    const tRed = label('⚠ ' + pr.p, 'rgba(70,0,10,0.85)', '#ff4d5e'), tGrn = label('✓ SOLVED · ' + pr.s, 'rgba(0,50,20,0.85)', '#2bff88');
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 0.72), new THREE.MeshBasicMaterial({ map: tRed, transparent: true, toneMapped: false, side: THREE.DoubleSide }));
    panel.position.y = 2.6; wall.add(panel);
    const barrier = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.1, 0.4), new THREE.MeshStandardMaterial({ color: 0xff3b4d, emissive: 0xff1030, emissiveIntensity: 1.4, transparent: true, opacity: 0.85 }));
    barrier.position.y = 0.7; wall.add(barrier);
    const orb = new THREE.Group();
    const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 1), new THREE.MeshStandardMaterial({ color: 0x2bff88, emissive: 0x2bff88, emissiveIntensity: 2.2, toneMapped: false }));
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.05, 8, 40), new THREE.MeshBasicMaterial({ color: 0xf8cb46, toneMapped: false }));
    const ol = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.5), new THREE.MeshBasicMaterial({ map: label(pr.s, 'rgba(0,0,0,0)', '#2bff88', 768, 160, 92), transparent: true, toneMapped: false }));
    ol.position.y = 1.1; orb.add(core, ring, ol); orb.position.y = 1.1;
    scene.add(wall, orb);
    return { ...pr, lane, wall, panel, barrier, orb, tGrn, z: 0, got: false, solved: false, popT: 0 };
  });

  // particles
  const PN = 240, pGeo = new THREE.BufferGeometry(), pPos = new Float32Array(PN * 3), pVel = new Float32Array(PN * 3), pLife = new Float32Array(PN);
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const parts = new THREE.Points(pGeo, new THREE.PointsMaterial({ color: 0x2bff88, size: 0.16, transparent: true, toneMapped: false, depthWrite: false }));
  scene.add(parts); let pi = 0;
  const burst = (x, y, z, n = 60) => { for (let k = 0; k < n; k++) { const i = (pi++ % PN); pPos[i * 3] = x; pPos[i * 3 + 1] = y; pPos[i * 3 + 2] = z; pVel[i * 3] = (Math.random() - 0.5) * 9; pVel[i * 3 + 1] = Math.random() * 7; pVel[i * 3 + 2] = (Math.random() - 0.5) * 9; pLife[i] = 1; } };
  // speed streaks
  const SN = 80, sGeo = new THREE.BufferGeometry(), sPos = new Float32Array(SN * 6);
  for (let i = 0; i < SN; i++) { const x = (Math.random() - 0.5) * 24, y = 0.5 + Math.random() * 7, z = -Math.random() * 100; sPos.set([x, y, z, x, y, z + 2.5], i * 6); }
  sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
  scene.add(new THREE.LineSegments(sGeo, new THREE.LineBasicMaterial({ color: 0x9fb4ff, transparent: true, opacity: 0.25 })));

  // the dark store at the end
  const storeT = label('BLINKIT DARK STORE · YOUR TEAM', '#0c831f', '#f8cb46', 1024, 200, 66);
  const store = new THREE.Group();
  const facade = new THREE.Mesh(new THREE.BoxGeometry(14, 6, 1), new THREE.MeshStandardMaterial({ color: 0x1c1b29 }));
  facade.position.y = 3; store.add(facade);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(10, 1.9), new THREE.MeshBasicMaterial({ map: storeT, toneMapped: false })); sign.position.set(0, 5.1, 0.55); store.add(sign);
  const door = new THREE.Mesh(new THREE.PlaneGeometry(4, 3.4), new THREE.MeshBasicMaterial({ color: 0xfff1b0, toneMapped: false })); door.position.set(0, 1.7, 0.55); store.add(door);
  scene.add(store);

  // state
  const TOTAL = still ? 1 : 30; // seconds for the whole ride
  const DIST = 260; let dist = 0, speed = 0, t = 0, x = lanes[1], target = 1, lastInput = -9, done = false, solved = 0;
  events.forEach((e, i) => { e.z = 40 + i * 42; });
  const setHud = (k, v) => { const el = hud.querySelector(k); if (el) el.innerHTML = v; };
  setHud('[data-k=solved]', '0/5');
  const card = hud.querySelector('[data-k=card]');
  const showCard = (e, solvedNow) => { card.className = 'rcard on ' + (solvedNow ? 'ok' : 'bad'); card.innerHTML = solvedNow ? `<small>SOLVED WITH</small><b>${e.s}</b><span>${e.how}</span><em>${e.proof}</em>` : `<small>PROBLEM AHEAD</small><b>${e.p}</b><span>Grab the <i>${e.s}</i> orb</span>`; };
  // input
  const steer = (d) => { target = Math.max(0, Math.min(2, target + d)); lastInput = t; };
  const kd = (e) => { if (e.key === 'ArrowLeft' || e.key === 'a') { steer(-1); e.preventDefault(); } if (e.key === 'ArrowRight' || e.key === 'd') { steer(1); e.preventDefault(); } };
  addEventListener('keydown', kd);
  host.addEventListener('pointerdown', (e) => { const r = host.getBoundingClientRect(); steer(e.clientX - r.left < r.width / 2 ? -1 : 1); });

  const resize = () => { const w = host.clientWidth, h = host.clientHeight; renderer.setSize(w, h, false); composer.setSize(w, h); bloom.setSize(w, h); camera.aspect = w / h; camera.fov = w < 700 ? 70 : 56; camera.updateProjectionMatrix(); };
  resize(); const ro = new ResizeObserver(resize); ro.observe(host);
  const clock = new THREE.Clock(); let raf = 0, alive = true;
  const camPos = new THREE.Vector3(2.4, 3.4, 6.2);

  function frame() {
    if (!alive) return; raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, clock.getDelta()); t += dt;
    if (!done) { speed += (DIST / TOTAL * 1.05 - speed) * Math.min(1, dt * 1.5); dist += speed * dt; }
    else speed *= 0.94;
    const sv = speed * dt;
    roadTex.offset.y += sv / 15.7;
    // recycle city
    bData.forEach((b, i) => { b.z += sv; if (b.z > 12) b.z -= N / 2 * 7.4; m4.compose(new THREE.Vector3(b.x, b.h / 2, b.z), new THREE.Quaternion(), new THREE.Vector3(b.w, b.h, b.d)); bld.setMatrixAt(i, m4); }); bld.instanceMatrix.needsUpdate = true;
    signs.forEach((s) => { s.position.z += sv; if (s.position.z > 10) s.position.z -= 14 * 15; });
    lamps.forEach((l) => { l.position.z += sv; if (l.position.z > 10) l.position.z -= 12 * 18; });
    for (let i = 0; i < SN; i++) { sPos[i * 6 + 2] += sv * 2.2; sPos[i * 6 + 5] += sv * 2.2; if (sPos[i * 6 + 2] > 8) { sPos[i * 6 + 2] -= 108; sPos[i * 6 + 5] -= 108; } } sGeo.attributes.position.needsUpdate = true;
    // events: world z relative to rider (rider at z=0, events ahead at negative z)
    let next = null;
    events.forEach((e) => {
      const ez = -(e.z - dist), lx = lanes[e.lane];
      e.wall.position.set(lx, 0, ez); e.orb.position.set(lx, 1.1 + Math.sin(t * 3) * 0.15, ez + 7); e.orb.rotation.y += dt * 2;
      e.wall.visible = ez < 4 && ez > -120; e.orb.visible = !e.got && e.wall.visible;
      if (!e.solved && ez < -2 && !next) next = e;
      if (!e.got && Math.abs(ez + 7) < 1.2 && Math.abs(x - lx) < 1.4) { e.got = true; burst(lx, 1.2, 0, 30); }
      if (!e.solved && ez > -0.8) {
        if (e.got) { e.solved = true; solved++; e.panel.material.map = e.tGrn; e.panel.material.needsUpdate = true; e.barrier.material.color.set(0x2bff88); e.barrier.material.emissive.set(0x10c060); e.popT = 1; burst(lx, 1.2, ez, 80); showCard(e, true); setHud('[data-k=solved]', solved + '/5'); }
        else if (Math.abs(x - lx) < 1.6) { e.got = true; e.solved = true; solved++; e.panel.material.map = e.tGrn; e.panel.material.needsUpdate = true; e.barrier.material.color.set(0x2bff88); e.barrier.material.emissive.set(0x10c060); e.popT = 1; burst(lx, 1.2, ez, 80); showCard(e, true); setHud('[data-k=solved]', solved + '/5'); }
        else { e.solved = true; e.wall.visible = false; }
      }
      if (e.popT > 0) { e.popT -= dt * 2.5; e.barrier.scale.setScalar(1 + (1 - Math.max(0, e.popT)) * 0.3); e.barrier.material.opacity = Math.max(0, e.popT) * 0.85; if (e.popT <= 0) e.barrier.visible = false; }
    });
    // autopilot steers to the next orb's lane when you're not steering
    if (next && t - lastInput > 1.4) target = next.lane;
    if (next && -(next.z - dist) > -60 && card.dataset.for !== next.p) { card.dataset.for = next.p; showCard(next, false); }
    x += (lanes[target] - x) * Math.min(1, dt * 5);
    rider.position.set(x, 0, 0); rider.rotation.z = (lanes[target] - x) * -0.09; rider.rotation.y = (lanes[target] - x) * 0.04;
    wheels.forEach((w) => { w.rotation.x -= sv / 0.32; });
    me.lookAt(camera.position.x, me.getWorldPosition(new THREE.Vector3()).y, camera.position.z); me.rotation.x = 0; halo.quaternion.copy(me.quaternion); halo.rotation.z = t * 0.6;
    moon.position.set(x - 20, 30, -10); moon.target.position.set(x, 0, -6);
    // particles
    for (let i = 0; i < PN; i++) { if (pLife[i] <= 0) { pPos[i * 3 + 1] = -99; continue; } pLife[i] -= dt * 1.2; pVel[i * 3 + 1] -= 12 * dt; pPos[i * 3] += pVel[i * 3] * dt; pPos[i * 3 + 1] += pVel[i * 3 + 1] * dt; pPos[i * 3 + 2] += (pVel[i * 3 + 2] + speed) * dt; } pGeo.attributes.position.needsUpdate = true;
    // store
    const sz = -(DIST + 8 - dist); store.position.set(0, 0, sz); store.visible = sz > -110;
    if (!done && dist >= DIST) { done = true; burst(x, 2, -4, 160); onDone && onDone(solved); }
    // HUD
    const left = Math.max(0, 600 * (1 - dist / DIST)); setHud('[data-k=eta]', `${String(Math.floor(left / 60)).padStart(2, '0')}:${String(Math.floor(left % 60)).padStart(2, '0')}`);
    setHud('[data-k=bar]', `<i style="width:${Math.min(100, dist / DIST * 100)}%"></i>`);
    // camera
    const want = new THREE.Vector3(x + 2.2, 3.2, 6.0); camPos.lerp(want, Math.min(1, dt * 3)); camera.position.copy(camPos);
    camera.lookAt(x * 0.8, 1.6, -8);
    composer.render();
  }
  frame();
  return () => { alive = false; cancelAnimationFrame(raf); removeEventListener('keydown', kd); ro.disconnect(); renderer.dispose(); host.innerHTML = ''; };
}
