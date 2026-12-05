// Q Branch: the BAJA buggy on a blueprint bench. Each part is a skill; tap it to see the proof.
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { createBuggy, type PartId } from "../scene/buggy";

export const PARTS: Record<PartId, { name: string; skill: string; big: string; label: string; text: string; go: { tab?: number; id: string } }> = {
  brakes: { name: "Brakes", skill: "Data trust", big: "50% → 95%", label: "data accuracy at Rabbit Invest", text: "I designed the braking system on our BAJA car. At Rabbit Invest I built the same thing for data: checks across CAMS, KFin and AMFI that stop bad rows before they move.", go: { tab: 0, id: "work" } },
  engine: { name: "Engine", skill: "Operations", big: "~80%", label: "of recurring manual ops automated", text: "Built the operations function from zero: SOPs, KPI tracking, then Python and Apps Script for the repeat work.", go: { tab: 0, id: "work" } },
  accelerator: { name: "Accelerator", skill: "Growth", big: "10% → 50%", label: "sales conversion", text: "Dashboards on sales KPIs and an automated marketing lead flow showed where leads dropped off, and fixed it.", go: { tab: 0, id: "work" } },
  steering: { name: "Steering", skill: "Strategy", big: "₹2,000 Cr", label: "AUM after the B2B2C pivot", text: "A competitor teardown and a cost-vs-revenue case for selling the platform to mutual fund distributors. Live May 2025: 55 distributors, 5,000 investors.", go: { tab: 0, id: "work" } },
  fuel: { name: "Fuel tank", skill: "Finance", big: "~₹2.5 Cr", label: "AUM in the B2C app's first year", text: "Researched the B2C MVP with the founder and built the fund recommendation engine in 2–3 days.", go: { tab: 0, id: "work" } },
  nav: { name: "Navigation", skill: "AI products", big: "9 steps", label: "objective to board memo, live", text: "BoardIQ: an AI that checks the data first and shows every step of its reasoning.", go: { tab: 3, id: "work" } },
  cluster: { name: "Gauges", skill: "Reporting", big: "~5%", label: "yearly drop I traced at Myntra", text: "Where the data habit started: add-to-cart to purchase was falling about 5% a year. I cut the funnel by category and SKU, and the deck reached the CEO.", go: { id: "record" } },
};

export function startQBranch(canvas: HTMLCanvasElement, onPick: (p: PartId) => void) {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  r.setPixelRatio(Math.min(devicePixelRatio, 2));
  r.toneMapping = THREE.ACESFilmicToneMapping; r.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(r); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  const cam = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
  scene.add(new THREE.HemisphereLight(0xcfe6ff, 0x0a2236, 0.6));
  const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(3, 5, 4); scene.add(key);
  const rim = new THREE.DirectionalLight(0x7fc8ff, 1.6); rim.position.set(-4, 2, -3); scene.add(rim);

  const grid = new THREE.GridHelper(8, 32, 0x7fc8ff, 0x2d5375);
  (grid.material as THREE.Material).transparent = true; (grid.material as THREE.Material).opacity = 0.35; scene.add(grid);
  const turntable = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.75, 0.03, 64), new THREE.MeshStandardMaterial({ color: 0x0e2d47, metalness: 0.4, roughness: 0.6 }));
  turntable.position.y = 0.015; scene.add(turntable);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.76, 0.012, 8, 128), new THREE.MeshBasicMaterial({ color: 0x7fc8ff }));
  ring.rotation.x = Math.PI / 2; ring.position.y = 0.035; scene.add(ring);

  const buggy = createBuggy();
  const car = new THREE.Group(); car.add(buggy.root); buggy.root.position.y = 0.03; scene.add(car);

  // map meshes to parts, keep original materials for highlight
  const owner = new Map<THREE.Object3D, PartId>();
  const orig = new Map<THREE.Mesh, THREE.Material | THREE.Material[]>();
  (Object.keys(buggy.parts) as PartId[]).forEach((id) => buggy.parts[id].traverse((o) => { owner.set(o, id); if ((o as THREE.Mesh).isMesh) orig.set(o as THREE.Mesh, (o as THREE.Mesh).material); }));
  let sel: PartId | null = null;
  const glow = new THREE.MeshStandardMaterial({ color: 0xe8b65a, emissive: 0xe8b65a, emissiveIntensity: 1.4, metalness: 0.2, roughness: 0.4 });
  function highlight(id: PartId | null) {
    orig.forEach((m, mesh) => { mesh.material = m; });
    if (id) buggy.parts[id].traverse((o) => { if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).material = glow; });
  }

  const size = () => { const w = canvas.clientWidth, h = canvas.clientHeight; r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
  size(); new ResizeObserver(size).observe(canvas);

  // orbit by drag
  let yaw = -0.7, pitch = 0.32, tyaw = yaw, dist = 5.3, drag: { x: number; y: number; yaw: number; pitch: number; moved: number } | null = null, idle = 0;
  canvas.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, y: e.clientY, yaw: tyaw, pitch, moved: 0 }; canvas.setPointerCapture(e.pointerId); canvas.style.cursor = "grabbing"; });
  canvas.addEventListener("pointermove", (e) => {
    if (drag) { const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.moved = Math.max(drag.moved, Math.abs(dx) + Math.abs(dy)); tyaw = drag.yaw - dx * 0.008; pitch = Math.max(0.08, Math.min(0.85, drag.pitch + dy * 0.004)); idle = performance.now() + 4000; return; }
    const hit = pick(e); canvas.style.cursor = hit ? "pointer" : "grab";
  });
  canvas.addEventListener("pointerup", (e) => { const d = drag; drag = null; canvas.style.cursor = "grab"; if (d && d.moved < 6) { const id = pick(e); if (id) onPick(id); } });

  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  function pick(e: PointerEvent): PartId | null {
    const b = canvas.getBoundingClientRect(); ndc.set(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1);
    ray.setFromCamera(ndc, cam);
    for (const h of ray.intersectObject(buggy.root, true)) { let o: THREE.Object3D | null = h.object; while (o) { const id = owner.get(o); if (id) return id; o = o.parent; } }
    return null;
  }

  let visible = false; new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(canvas);
  const clock = new THREE.Clock(); let t = 0;
  (function f() {
    requestAnimationFrame(f); const dt = Math.min(0.05, clock.getDelta()); if (!visible) return; t += dt;
    if (!drag && !still && performance.now() > idle && !sel) tyaw += dt * 0.25;
    yaw += (tyaw - yaw) * Math.min(1, dt * 6);
    const tx = Math.sin(yaw) * Math.cos(pitch) * dist, tz = Math.cos(yaw) * Math.cos(pitch) * dist, ty = 0.65 + Math.sin(pitch) * dist;
    cam.position.set(tx, ty, tz); cam.lookAt(0, 0.5, 0);
    glow.emissiveIntensity = 1.1 + Math.sin(t * 4) * 0.5;
    buggy.update(dt, t); r.render(scene, cam);
  })();

  // face the selected part toward the camera a little
  const facing: Record<PartId, number> = { brakes: 1.75, engine: Math.PI - 0.6, accelerator: 0.2, steering: 0.3, fuel: Math.PI + 0.5, nav: 0.1, cluster: 0.15 };
  return {
    select(id: PartId) { sel = id; highlight(id); tyaw = facing[id] - Math.PI * 0.15; idle = performance.now() + 6000; },
  };
}
