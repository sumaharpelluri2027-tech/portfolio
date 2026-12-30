// Q Branch: the BAJA buggy on a blueprint bench. Each part is a skill; tap it to see the proof.
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { createBuggy, type PartId } from "../scene/buggy";

export const PARTS: Record<PartId, { name: string; skill: string; big: string; label: string; text: string; go: { tab?: number; id: string } }> = {
  brakes: { name: "Brakes", skill: "Data trust", big: "SQL + Python", label: "to check data at the source", text: "Daily checks that stop bad rows before they reach a report.", go: { tab: 0, id: "work" } },
  engine: { name: "Engine", skill: "Operations", big: "SOPs + KPIs", label: "so work doesn't depend on memory", text: "Every repeat task gets an owner, clear steps and a number. Then I automate it.", go: { tab: 0, id: "work" } },
  accelerator: { name: "Accelerator", skill: "Growth", big: "Zoho CRM + Looker", label: "to see where leads drop off", text: "Funnel dashboards first, then automating the follow-up.", go: { tab: 0, id: "work" } },
  steering: { name: "Steering", skill: "Strategy", big: "Teardowns", label: "before anyone commits money", text: "How competitors sell, and what our version would cost against what it could earn.", go: { tab: 0, id: "work" } },
  fuel: { name: "Fuel tank", skill: "Finance", big: "Mutual funds", label: "from KYC to registrars", text: "I know how fund data moves between investors, distributors and registrars.", go: { tab: 1, id: "work" } },
  nav: { name: "Navigation", skill: "AI products", big: "AI coding agents", label: "to ship small tools fast", text: "Next.js, Supabase, Swift and Gemini, picked by what the job needs.", go: { tab: 3, id: "work" } },
  cluster: { name: "Gauges", skill: "Reporting", big: "Apps Script + Sheets", label: "for numbers people open", text: "Simple reports a founder can read without asking me what they mean.", go: { tab: 5, id: "work" } },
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
