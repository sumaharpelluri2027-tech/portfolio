// A voice orb: ~9k particles on a sphere that breathe and ripple with my recorded voice.
import * as THREE from 'three';
export function createOrb(host) {
  const mobile = matchMedia('(max-width: 860px)').matches;
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  r.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.5 : 2)); host.appendChild(r.domElement);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, 1, 0.1, 100); cam.position.z = 6.2;
  const N = mobile ? 5000 : 9000, pos = new Float32Array(N * 3), seed = new Float32Array(N);
  for (let i = 0; i < N; i++) { const y = 1 - (i / (N - 1)) * 2, rad = Math.sqrt(1 - y * y), th = Math.PI * (3 - Math.sqrt(5)) * i; pos.set([Math.cos(th) * rad, y, Math.sin(th) * rad], i * 3); seed[i] = Math.random(); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('seed', new THREE.BufferAttribute(seed, 1));
  const u = { t: { value: 0 }, lvl: { value: 0 }, px: { value: r.getPixelRatio() } };
  const m = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `uniform float t,lvl,px;attribute float seed;varying float vC;varying float vA;
      float n(vec3 p){return sin(p.x*3.1+t*1.3)*sin(p.y*2.7-t*1.1)*sin(p.z*3.3+t*0.9);}
      void main(){vec3 p=position;float w=n(p*1.6)*(0.10+lvl*0.55)+sin(t*2.0+seed*6.28)*0.015;p*=1.55+w+lvl*0.18;
        vC=clamp((p.y+1.6)/3.2+w*1.5,0.0,1.0);vA=0.35+0.65*seed;vec4 mv=modelViewMatrix*vec4(p,1.0);gl_Position=projectionMatrix*mv;gl_PointSize=(1.6+seed*2.2+lvl*3.0)*px*(5.5/-mv.z);}`,
    fragmentShader: `varying float vC;varying float vA;void main(){vec2 c=gl_PointCoord-0.5;float d=length(c);if(d>0.5)discard;
      vec3 a=vec3(0.545,0.482,1.0),b=vec3(1.0,0.478,0.184);gl_FragColor=vec4(mix(a,b,vC),(1.0-d*2.0)*vA);}` });
  const pts = new THREE.Points(g, m); scene.add(pts);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.25, 0.008, 8, 160), new THREE.MeshBasicMaterial({ color: 0xff7a2f, transparent: true, opacity: 0.5 })); ring.rotation.x = Math.PI / 2.4; scene.add(ring);
  const ring2 = ring.clone(); ring2.material = ring.material.clone(); ring2.material.color.set(0x8b7bff); ring2.rotation.x = -Math.PI / 3; ring2.scale.setScalar(1.08); scene.add(ring2);
  const size = () => { const w = host.clientWidth, h = host.clientHeight; r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
  size(); new ResizeObserver(size).observe(host);
  let lvl = 0, target = 0, mx = 0, my = 0; const clock = new THREE.Clock(), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  host.addEventListener('pointermove', (e) => { const b = host.getBoundingClientRect(); mx = (e.clientX - b.left) / b.width - 0.5; my = (e.clientY - b.top) / b.height - 0.5; });
  (function f() { requestAnimationFrame(f); const dt = Math.min(0.05, clock.getDelta()); u.t.value += still ? 0 : dt; lvl += (target - lvl) * Math.min(1, dt * 10); u.lvl.value = lvl;
    pts.rotation.y += dt * (0.12 + lvl * 0.6); pts.rotation.x += ((my * 0.5) - pts.rotation.x) * dt * 2; pts.rotation.z += ((-mx * 0.4) - pts.rotation.z) * dt * 2;
    ring.rotation.z += dt * 0.3; ring2.rotation.z -= dt * 0.22; ring.scale.setScalar(1 + lvl * 0.12); r.render(scene, cam); })();
  return { setLevel: (v) => { target = v; } };
}
