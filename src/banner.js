import * as THREE from '../vendor/three.module.js';

/* Three.js college banners — official KFUPM palette per college.
   Each banner is its own small WebGL scene; the title stays as a DOM overlay. */

export const PALETTE = {
  CCM: { bg:'#032219', bg2:'#07382A', bright:'#C69529', deep:'#017E40', ink:'#F2F8F5' },
  CEP: { bg:'#071F23', bg2:'#0D3A40', bright:'#85B59D', deep:'#2C5E65', ink:'#F2F8F5' },
  CCH: { bg:'#05251B', bg2:'#0C3B2B', bright:'#85B59D', deep:'#49906D', ink:'#F2F8F5' },
  CDB: { bg:'#2A1C05', bg2:'#45300B', bright:'#F5D181', deep:'#C69529', ink:'#FFF9EA' },
  KBS: { bg:'#04182A', bg2:'#082E4A', bright:'#4070A0', deep:'#005080', ink:'#F2F8F5' },
  CPG: { bg:'#2A0606', bg2:'#471313', bright:'#CC9A22', deep:'#7E1416', ink:'#FFF8EC' },
  CGS: { bg:'#182022', bg2:'#293538', bright:'#85B59D', deep:'#6C757D', ink:'#F2F8F5' }
};
export const NAMES = {
  CCM:'Computing & Mathematics', CEP:'Engineering & Physics', CCH:'Chemistry & Materials',
  CDB:'Design & Built Environment', KBS:'KFUPM Business School', CPG:'Petroleum Engineering & Geosciences',
  CGS:'General Studies'
};

const GOLD = 0xC69529;

function fallback(canvas, C) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const dpr = Math.min(2, devicePixelRatio || 1);
  const w = canvas.clientWidth || 800, h = canvas.clientHeight || 100;
  canvas.width = w * dpr; canvas.height = h * dpr;
  canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const g = ctx.createLinearGradient(0, 0, w, 0);
  g.addColorStop(0, C.bg); g.addColorStop(.55, C.bg2); g.addColorStop(1, C.bg);
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
}

function makeMotif(code, C, root) {
  const bright = new THREE.Color(C.bright);
  const deep = new THREE.Color(C.deep);
  const gold = new THREE.Color(GOLD);
  const g = new THREE.Group();
  root.add(g);
  const updaters = [];
  const lineMat = color => new THREE.LineBasicMaterial({ color, transparent: true, opacity: .55, blending: THREE.AdditiveBlending, depthWrite: false });
  const glowMat = (color, opacity = .8) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false });
  const stdMat = (color) => new THREE.MeshStandardMaterial({ color, metalness: .45, roughness: .4, emissive: color, emissiveIntensity: .08 });

  function network() {
    const nx = 9, ny = 3, nz = 2;
    const nodeGeo = new THREE.SphereGeometry(.045, 8, 8);
    const nodeMat = glowMat(bright, .9);
    for (let x = 0; x < nx; x++) for (let y = 0; y < ny; y++) for (let z = 0; z < nz; z++) {
      const p = new THREE.Vector3((x - (nx - 1) / 2) * 1.9, (y - 1) * .62, (z - .5) * .75);
      const mesh = new THREE.Mesh(nodeGeo, nodeMat);
      mesh.position.copy(p); mesh.userData.base = p.clone(); mesh.userData.phase = x * .4 + y + z;
      g.add(mesh);
    }
    const segs = [];
    for (let x = 0; x < nx; x++) for (let y = 0; y < ny; y++) for (let z = 0; z < nz; z++) {
      const a = new THREE.Vector3((x - (nx - 1) / 2) * 1.9, (y - 1) * .62, (z - .5) * .75);
      if (x < nx - 1) segs.push(a, a.clone().add(new THREE.Vector3(1.9, 0, 0)));
      if (y < ny - 1) segs.push(a, a.clone().add(new THREE.Vector3(0, .62, 0)));
      if (z < nz - 1) segs.push(a, a.clone().add(new THREE.Vector3(0, 0, .75)));
    }
    g.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(segs), lineMat(gold)));
    const scan = new THREE.Mesh(new THREE.PlaneGeometry(.025, 2.8), glowMat(gold, .65));
    scan.position.z = -.45; g.add(scan);
    updaters.push(t => {
      g.rotation.y = Math.sin(t * .18) * .22;
      g.rotation.x = Math.sin(t * .13) * .06;
      g.children.forEach(m => {
        if (m.userData.base) m.position.z = m.userData.base.z + Math.sin(t * 1.2 + m.userData.phase) * .12;
      });
      scan.position.x = Math.sin(t * .55) * 7.4;
    });
  }

  function orbits() {
    [-6.5, 0, 6.5].forEach((cx, i) => {
      const cg = new THREE.Group(); cg.position.set(cx, (i - 1) * .10, 0); g.add(cg);
      cg.add(new THREE.Mesh(new THREE.SphereGeometry(.10, 16, 16), glowMat(i === 1 ? gold : bright, .9)));
      for (let r = 0; r < 3; r++) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(.52 + r * .34, .008, 6, 100), glowMat(r === 1 ? gold : bright, .7));
        ring.rotation.set(Math.PI / 2 + (r - 1) * .45, (r - 1) * .5, 0);
        cg.add(ring);
        const planet = new THREE.Mesh(new THREE.SphereGeometry(.035, 8, 8), glowMat(gold, .95));
        planet.userData.radius = .52 + r * .34; planet.userData.phase = r * 1.2 + i;
        cg.add(planet);
      }
      updaters.push(t => {
        cg.rotation.z = t * .12 * (i % 2 ? -1 : 1);
        cg.children.forEach(m => {
          if (!m.userData.radius) return;
          const a = t * .8 + m.userData.phase;
          m.position.set(Math.cos(a) * m.userData.radius, Math.sin(a) * m.userData.radius, Math.sin(a * .7) * .22);
        });
      });
    });
  }

  function lattice() {
    const geo = new THREE.RingGeometry(.16, .205, 6);
    const inst = new THREE.InstancedMesh(geo, glowMat(gold, .66), 48);
    const dummy = new THREE.Object3D();
    g.add(inst);
    const linkPts = [];
    for (let x = 0; x < 7; x++) linkPts.push(new THREE.Vector3((x - 3.5) * 2.15, -1.42, 0), new THREE.Vector3((x - 2.5) * 2.15, -1.42, 0));
    g.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(linkPts), lineMat(gold)));
    updaters.push(t => {
      g.rotation.y = Math.sin(t * .2) * .08;
      for (let x = 0; x < 8; x++) for (let y = 0; y < 3; y++) for (let z = 0; z < 2; z++) {
        const idx = x * 6 + y * 2 + z;
        dummy.position.set((x - 3.5) * 2.15, (y - 1) * .66, (z - .5) * .62);
        dummy.rotation.set(0, 0, Math.PI / 6 + t * .12);
        dummy.scale.setScalar(.9 + .28 * Math.sin(t * 1.15 + x * .5 + y));
        dummy.updateMatrix(); inst.setMatrixAt(idx, dummy.matrix);
      }
      inst.instanceMatrix.needsUpdate = true;
    });
  }

  function skyline() {
    const cols = 11;
    for (let i = 0; i < cols; i++) {
      const x = (i - (cols - 1) / 2) * 1.5;
      const h = .55 + Math.abs(Math.sin(i * 1.7)) * 1.05;
      const z = Math.sin(i * .8) * .38;
      const body = new THREE.Mesh(new THREE.BoxGeometry(.22, h, .26), stdMat(i % 3 ? deep : bright));
      body.position.set(x, -1.3 + h / 2, z); g.add(body);
      const edge = new THREE.LineSegments(new THREE.EdgesGeometry(body.geometry), lineMat(gold));
      edge.position.copy(body.position); g.add(edge);
      const seam = new THREE.Mesh(new THREE.BoxGeometry(.012, h * .75, .012), glowMat(gold, .55));
      seam.position.set(x, -1.3 + h / 2, z + .14); g.add(seam);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(.3, .02, .32), glowMat(gold, .5));
      cap.position.set(x, -1.3 + h, z); g.add(cap);
      const back = new THREE.Mesh(new THREE.BoxGeometry(.18, h * .68, .2), stdMat(deep));
      back.position.set(x + .55, -1.3 + h * .34, z - .62); g.add(back);
    }
    g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-9, -1.3, -.2), new THREE.Vector3(9, -1.3, -.2)]), lineMat(gold)));
    updaters.push(t => {
      g.rotation.y = Math.sin(t * .16) * .10;
      g.position.y = Math.sin(t * .3) * .03;
    });
  }

  function bars() {
    const n = 34, base = -1.3;
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * .42;
      const b = new THREE.Mesh(new THREE.BoxGeometry(.18, 1, .22), stdMat(i % 6 === 0 ? bright : deep));
      b.position.set(x, base, 0); b.userData.phase = i * .34; g.add(b);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(.22, .018, .26), glowMat(i % 6 === 0 ? gold : bright, .6));
      cap.userData.bar = b; g.add(cap);
      const back = new THREE.Mesh(new THREE.BoxGeometry(.14, 1, .18), stdMat(deep));
      back.position.set(x, base, -.34); back.userData.phase = i * .34 + 1.25; g.add(back);
    }
    const linePts = [];
    for (let i = 0; i < n; i++) linePts.push(new THREE.Vector3((i - (n - 1) / 2) * .42, 0, 0));
    const wave = new THREE.Line(new THREE.BufferGeometry().setFromPoints(linePts), lineMat(gold));
    g.add(wave);
    updaters.push(t => {
      g.children.forEach(m => {
        if (m.userData.bar) {
          const b = m.userData.bar;
          m.position.set(b.position.x, b.position.y + b.scale.y, b.position.z);
        } else if (m.userData.phase !== undefined) {
          const h = .22 + (.5 + .5 * Math.sin(t * .95 + m.userData.phase)) * 1.12;
          m.scale.y = h; m.position.y = base + h / 2;
        }
      });
      const pos = wave.geometry.attributes.position;
      for (let i = 0; i < n; i++) {
        pos.setX(i, (i - (n - 1) / 2) * .42);
        pos.setY(i, -.04 + Math.sin(t * 1.3 + i * .35) * .13);
      }
      pos.needsUpdate = true;
    });
  }

  function strata() {
    const rows = 6;
    for (let r = 0; r < rows; r++) {
      const pts = [];
      for (let i = 0; i <= 120; i++) pts.push(new THREE.Vector3(-9 + (i / 120) * 18, (r - (rows - 1) / 2) * .27, Math.sin(i * .13 + r) * .35));
      const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), lineMat(r === 2 ? gold : bright));
      line.userData.r = r; g.add(line);
    }
    const spark = new THREE.Mesh(new THREE.SphereGeometry(.055, 10, 10), glowMat(gold, 1));
    g.add(spark);
    updaters.push(t => {
      g.children.forEach(m => {
        if (m.userData.r === undefined) return;
        const pos = m.geometry.attributes.position;
        for (let i = 0; i <= 120; i++) {
          const x = -9 + (i / 120) * 18;
          pos.setY(i, (m.userData.r - (rows - 1) / 2) * .27 + Math.sin(x * .5 + t * .8 + m.userData.r) * .10);
          pos.setZ(i, Math.sin(i * .13 + m.userData.r + t * .5) * .35);
        }
        pos.needsUpdate = true;
      });
      spark.position.set(((t * .8) % 18) - 9, Math.sin(t * 2) * .1, .4);
    });
  }

  if (code === 'CCM') network();
  else if (code === 'CEP') orbits();
  else if (code === 'CCH') lattice();
  else if (code === 'CDB') skyline();
  else if (code === 'KBS') bars();
  else if (code === 'CPG') strata();
  else orbits();
  return { group: g, update: t => updaters.forEach(fn => fn(t)) };
}

export function createCollegeBanner(container, collegeCode = 'CCM', options = {}) {
  if (!container) throw new Error('createCollegeBanner: container is required');
  const code = String(collegeCode || '').toUpperCase();
  const C = PALETTE[code] || PALETTE.CCM;
  const resolvedName = options.name || NAMES[code] || code;
  const manual = !!options.manual;

  container.classList.add('college-banner');
  container.dataset.college = code;
  container.setAttribute('role', 'img');
  container.setAttribute('aria-label', resolvedName);
  container.style.background = `radial-gradient(ellipse at 50% 55%, ${C.bright}26 0%, transparent 58%), linear-gradient(90deg, ${C.bg} 0%, ${C.bg2} 55%, ${C.bg} 100%)`;
  container.replaceChildren();

  const title = document.createElement('div');
  title.className = 'banner-title';
  title.textContent = resolvedName;
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  container.append(canvas, title);

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  } catch (e) {
    fallback(canvas, C);
    return { dispose() { canvas.remove(); title.remove(); container.classList.remove('college-banner'); }, canvas, title, code, name: resolvedName, palette: C, drawAt() {} };
  }
  renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, .1, 100);
  camera.position.set(0, .05, 4.5);
  camera.lookAt(0, 0, 0);

  scene.add(new THREE.AmbientLight(0xffffff, 1.1));
  const key = new THREE.DirectionalLight(0xffe6b8, 2.2); key.position.set(-3, 4, 5); scene.add(key);
  const rim = new THREE.PointLight(new THREE.Color(C.bright), 14, 14); rim.position.set(4, -2, 2); scene.add(rim);

  const gridPts = [];
  for (let i = -10; i <= 10; i++) gridPts.push(new THREE.Vector3(i, -1.65, -2.2), new THREE.Vector3(i, 1.65, -2.2));
  for (let i = -1; i <= 1; i++) gridPts.push(new THREE.Vector3(-10, i * 1.2, -2.2), new THREE.Vector3(10, i * 1.2, -2.2));
  scene.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(gridPts), new THREE.LineBasicMaterial({ color: GOLD, transparent: true, opacity: .08, blending: THREE.AdditiveBlending, depthWrite: false })));
  const dustGeo = new THREE.BufferGeometry();
  const dust = new Float32Array(180 * 3);
  for (let i = 0; i < 180; i++) { dust[i * 3] = (Math.random() - .5) * 20; dust[i * 3 + 1] = (Math.random() - .5) * 2.8; dust[i * 3 + 2] = (Math.random() - .5) * 2.5; }
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dust, 3));
  const dustPts = new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: GOLD, size: .035, transparent: true, opacity: .55, blending: THREE.AdditiveBlending, depthWrite: false }));
  scene.add(dustPts);

  const root = new THREE.Group(); scene.add(root);
  const motif = makeMotif(code, C, root);

  let running = false, raf = 0, lastMs = 0;
  let w = 1, h = 1;
  function drawAt(ms) {
    lastMs = ms; const t = ms / 1000;
    motif.update(t);
    root.rotation.y = Math.sin(t * .12) * .025;
    dustPts.rotation.y = t * .01;
    camera.position.y = .05 + Math.sin(t * .23) * .035;
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
  }
  function resize() {
    w = Math.max(1, container.clientWidth); h = Math.max(1, container.clientHeight);
    renderer.setSize(w, h, false);
    const aspect = w / h;
    camera.aspect = aspect;
    camera.position.z = aspect < 6 ? 5.2 : 4.5;
    camera.updateProjectionMatrix();
    root.scale.set(aspect < 6 ? 1 : 2.15, aspect < 6 ? .72 : 1, aspect < 6 ? .72 : 1);
    if (!running) drawAt(lastMs);
  }
  function loop(now) {
    if (!running) return;
    raf = requestAnimationFrame(loop);
    drawAt(now);
  }

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  resize();
  drawAt(0);
  if (!reduced && !manual) { running = true; raf = requestAnimationFrame(loop); }
  const ro = new ResizeObserver(resize); ro.observe(container);

  function dispose() {
    running = false; cancelAnimationFrame(raf); ro.disconnect();
    renderer.dispose();
    scene.traverse(o => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) Array.isArray(o.material) ? o.material.forEach(m => m.dispose()) : o.material.dispose();
    });
    canvas.remove(); title.remove();
    container.classList.remove('college-banner');
  }

  return { dispose, destroy: dispose, drawAt, canvas, title, code, name: resolvedName, palette: C, renderer, scene, camera };
}

/* Zero-config: <div data-college-banner data-college="CCM"></div> */
const mounted = new WeakMap();
export function mountBanners(root = document) {
  root.querySelectorAll('[data-college-banner]').forEach(el => {
    if (mounted.has(el)) return;
    mounted.set(el, createCollegeBanner(el, el.dataset.college || 'CCM', { name: el.dataset.name }));
  });
}
if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => mountBanners(), { once: true });
  else mountBanners();
}
