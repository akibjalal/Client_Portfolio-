/* Hero 3D scene: a wireframe architectural massing that "constructs" itself, with scan plane, grid floor and particles. */
window.initScene = function (canvas) {
  "use strict";
  const T = window.THREE;
  if (!T || !canvas) return;
  let renderer;
  try { renderer = new T.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true }); } catch (e) { return; }
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const scene = new T.Scene();
  scene.fog = new T.Fog(0x060912, 16, 48);
  const cam = new T.PerspectiveCamera(48, 1, 0.1, 120);
  const look = new T.Vector3(0, 3.6, 0);

  // floor grid
  const grid = new T.GridHelper(140, 140, 0x5ce1ff, 0x5ce1ff);
  grid.material.transparent = true; grid.material.opacity = 0.28; grid.position.y = -0.01;
  scene.add(grid);

  // seeded random
  let s = 11; const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };

  const city = new T.Group(); scene.add(city);
  const c1 = new T.Color(0x5ce1ff), c2 = new T.Color(0x8b5cff), c3 = new T.Color(0xff4d8d);
  const boxes = [];
  const unit = new T.BoxGeometry(1, 1, 1); unit.translate(0, 0.5, 0);
  const unitEdges = new T.EdgesGeometry(unit);

  function addBox(x, z, w, d, h, delay) {
    const g = new T.Group();
    const col = h < 5 ? c1.clone().lerp(c2, h / 5) : c2.clone().lerp(c3, Math.min((h - 5) / 6, 1));
    g.add(new T.Mesh(unit, new T.MeshBasicMaterial({ color: 0x0c1a36, transparent: true, opacity: 0.55, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 })));
    g.add(new T.LineSegments(unitEdges, new T.LineBasicMaterial({ color: col, transparent: true, opacity: 0.95 })));
    g.position.set(x, 0, z);
    g.scale.set(w, 0.001, d);
    city.add(g);
    boxes.push({ g: g, h: h, delay: delay });
  }

  // hero building: stepped massing + a tall core
  addBox(0, 0, 4.2, 3.2, 2.2, 0.0);
  addBox(-0.4, 0.2, 3.0, 2.4, 4.4, 0.35);
  addBox(0.3, -0.2, 1.9, 1.8, 7.2, 0.7);
  addBox(2.9, 0.6, 1.6, 2.2, 3.0, 0.55);
  addBox(-3.0, -0.5, 1.8, 2.0, 2.6, 0.5);
  addBox(0.1, 0.1, 0.7, 0.7, 9.6, 1.05);
  // surrounding blocks
  for (let i = 0; i < 46; i++) {
    const a = rnd() * Math.PI * 2, r = 7 + rnd() * 18;
    const x = Math.cos(a) * r, z = Math.sin(a) * r * 0.9 - 2;
    addBox(x, z, 0.9 + rnd() * 1.6, 0.9 + rnd() * 1.6, 0.8 + rnd() * rnd() * 7, 0.8 + r * 0.06 + rnd() * 0.6);
  }

  // scanning plane
  const scanG = new T.PlaneGeometry(30, 30); scanG.rotateX(-Math.PI / 2);
  const scan = new T.Mesh(scanG, new T.MeshBasicMaterial({ color: 0x5ce1ff, transparent: true, opacity: 0.07, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending }));
  const scanEdge = new T.LineSegments(new T.EdgesGeometry(scanG), new T.LineBasicMaterial({ color: 0x9beeff, transparent: true, opacity: 0.7 }));
  scan.add(scanEdge); scene.add(scan);

  // particles
  const N = 700, pos = new Float32Array(N * 3), spd = new Float32Array(N);
  for (let i = 0; i < N; i++) { pos[i * 3] = (rnd() - 0.5) * 44; pos[i * 3 + 1] = rnd() * 14; pos[i * 3 + 2] = (rnd() - 0.5) * 44; spd[i] = 0.15 + rnd() * 0.5; }
  const pg = new T.BufferGeometry(); pg.setAttribute("position", new T.BufferAttribute(pos, 3));
  const pts = new T.Points(pg, new T.PointsMaterial({ color: 0x9beeff, size: 0.07, transparent: true, opacity: 0.8, depthWrite: false, blending: T.AdditiveBlending }));
  scene.add(pts);

  // input
  const m = { x: 0, y: 0, tx: 0, ty: 0 };
  window.addEventListener("pointermove", (e) => { m.tx = (e.clientX / innerWidth - 0.5) * 2; m.ty = (e.clientY / innerHeight - 0.5) * 2; }, { passive: true });

  function resize() {
    const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight;
    renderer.setSize(w, h, false); cam.aspect = w / h;
    cam.position.z = w < 700 ? 27 : 19; // pull back on phones
    cam.updateProjectionMatrix();
  }
  resize(); addEventListener("resize", resize);

  const ease = (x) => 1 - Math.pow(1 - Math.min(Math.max(x, 0), 1), 3);
  let t0 = performance.now(), running = true, raf = 0, last = t0;

  function frame(now) {
    const t = reduce ? 6 : (now - t0) / 1000, dt = Math.min((now - last) / 1000, 0.05); last = now;
    m.x += (m.tx - m.x) * 0.05; m.y += (m.ty - m.y) * 0.05;
    boxes.forEach((b) => { b.g.scale.y = Math.max(0.001, ease((t - b.delay) / 1.6) * b.h); });
    city.rotation.y = t * 0.07 + m.x * 0.35;
    cam.position.x = 9 + m.x * 1.6; cam.position.y = 6.4 - m.y * 1.1;
    cam.lookAt(look);
    grid.position.z = reduce ? 0 : (t * 0.7) % 1;
    const sp = (t * 0.35) % 1; scan.position.y = sp * 11; scan.material.opacity = 0.09 * Math.sin(sp * Math.PI); scanEdge.material.opacity = 0.8 * Math.sin(sp * Math.PI);
    if (!reduce) {
      const p = pg.attributes.position.array;
      for (let i = 0; i < N; i++) { p[i * 3 + 1] += spd[i] * dt; if (p[i * 3 + 1] > 14) p[i * 3 + 1] = 0; }
      pg.attributes.position.needsUpdate = true;
    }
    renderer.render(scene, cam);
    if (running && !reduce) raf = requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // pause when hero is off-screen or tab hidden
  const toggle = (on) => { if (on && !running) { running = true; last = performance.now(); raf = requestAnimationFrame(frame); } else if (!on) { running = false; cancelAnimationFrame(raf); } };
  new IntersectionObserver((en) => toggle(en[0].isIntersecting)).observe(canvas);
  document.addEventListener("visibilitychange", () => toggle(!document.hidden));
};
