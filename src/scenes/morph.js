import * as THREE from 'three';

// One set of particles moves through three states, so the story never cuts to a new illustration.
export function mountMorph(stage, motion) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' }); }
  catch { return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.className = 'morph-canvas';
  renderer.domElement.setAttribute('aria-hidden', 'true');
  stage.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, .1, 100);
  camera.position.z = 10;
  const group = new THREE.Group();
  scene.add(group);
  const count = 360;
  const positions = [new Float32Array(count * 3), new Float32Array(count * 3), new Float32Array(count * 3)];
  const put = (state, i, x, y, z) => positions[state].set([x, y, z], i * 3);
  // The service layer has one incoming route, a central processor and three outgoing routes.
  const apiRoute = (branch, t) => {
    const ease = t * t * (3 - 2 * t);
    return [.56 + t * 1.72, branch * .92 * ease, 0];
  };
  // The final state is a structured workspace: header, navigation, summary and table.
  const uiSegments = [];
  const line = (x1, y1, x2, y2) => uiSegments.push([[x1, y1, 0], [x2, y2, 0]]);
  const box = (x1, y1, x2, y2) => { line(x1,y1,x2,y1); line(x2,y1,x2,y2); line(x2,y2,x1,y2); line(x1,y2,x1,y1); };
  box(-2.3, 1.5, 2.3, -1.5);
  line(-2.3, 1.13, 2.3, 1.13); line(-1.38, 1.13, -1.38, -1.5);
  line(-2.08, 1.31, -1.52, 1.31); line(1.3, 1.31, 2.03, 1.31);
  for (let i = 0; i < 6; i++) line(-2.1, .78-i*.28, -1.58 + (i%2)*.18, .78-i*.28);
  line(-1.08, .82, -.13, .82); line(-1.08, .66, -.45, .66);
  box(-1.08, .43, -.12, -.03); box(.03, .43, .99, -.03); box(1.14, .43, 2.1, -.03);
  for (let i = 0; i < 3; i++) { const x = -.96 + i * 1.11; line(x,.27,x+.55,.27); line(x,.11,x+.3,.11); }
  box(-1.08, -.24, 2.1, -1.24);
  for (let i = 0; i < 4; i++) { const y = -.44-i*.2; line(-.92,y,1.92,y); line(.55,y+.04,.55,y-.04); line(1.24,y+.04,1.24,y-.04); }
  // A structured volume of records becomes a network, then resolves into a coherent interface.
  for (let i = 0; i < count; i++) {
    const col = i % 12, row = Math.floor(i / 12) % 10, depth = Math.floor(i / 120);
    put(0, i, (col - 5.5) * .27, (row - 4.5) * .22, (depth - 1) * .58);
    if (i < 120) {
      const angle = (i % 40) / 40 * Math.PI * 2;
      const radius = .30 + Math.floor(i / 40) * .12;
      put(1, i, Math.cos(angle) * radius, Math.sin(angle) * radius, 0);
    } else if (i < 180) {
      const t = (i - 120) / 59;
      put(1, i, -2.28 + t * 1.72, 0, 0);
    } else {
      const branch = Math.floor((i - 180) / 60) - 1;
      const t = ((i - 180) % 60) / 59;
      put(1, i, ...apiRoute(branch, t));
    }
    const uiLine = uiSegments[i % uiSegments.length];
    const t = (Math.floor(i / uiSegments.length) + .5) / Math.ceil(count / uiSegments.length);
    put(2, i, uiLine[0][0] + (uiLine[1][0] - uiLine[0][0]) * t,
      uiLine[0][1] + (uiLine[1][1] - uiLine[0][1]) * t, .02);
  }
  const geometry = new THREE.BufferGeometry();
  const current = new Float32Array(positions[0]);
  geometry.setAttribute('position', new THREE.BufferAttribute(current, 3).setUsage(THREE.DynamicDrawUsage));
  const material = new THREE.PointsMaterial({ color: 0xd0f36a, size: .075, transparent: true, opacity: 1, sizeAttenuation: true });
  const points = new THREE.Points(geometry, material);
  group.add(points);

  // Topology lines morph with the particles: layers, routes, then a precise interface frame.
  const segmentCount = 70;
  const wireStates = Array.from({ length: 3 }, () => new Float32Array(segmentCount * 6));
  const segment = (state, n, a, b) => wireStates[state].set([...a, ...b], n * 6);
  for (let i = 0; i < segmentCount; i++) {
    const layer = i % 3, r = Math.floor(i / 3), y = (layer - 1) * .52;
    const x = (r % 12 - 5.5) * .27, z = (Math.floor(r / 12) - .5) * .78;
    segment(0, i, [x, y, z], [x + .20, y, z]);
    if (i < 20) {
      const a = i / 20 * Math.PI * 2, b = (i + 1) / 20 * Math.PI * 2;
      segment(1, i, [Math.cos(a) * .56, Math.sin(a) * .56, 0], [Math.cos(b) * .56, Math.sin(b) * .56, 0]);
    } else if (i < 34) {
      const t = (i - 20) / 14, next = (i - 19) / 14;
      segment(1, i, [-2.28 + t * 1.72, 0, 0], [-2.28 + next * 1.72, 0, 0]);
    } else {
      const n = i - 34, branch = Math.floor(n / 12) - 1, t = (n % 12) / 12;
      segment(1, i, apiRoute(branch, t), apiRoute(branch, t + 1 / 12));
    }
    const uiLine = uiSegments[i % uiSegments.length];
    segment(2, i, uiLine[0], uiLine[1]);
  }
  const wireGeometry = new THREE.BufferGeometry();
  const wires = new Float32Array(wireStates[0]);
  wireGeometry.setAttribute('position', new THREE.BufferAttribute(wires, 3).setUsage(THREE.DynamicDrawUsage));
  const wireMaterial = new THREE.LineBasicMaterial({ color: 0x8fae79, transparent: true, opacity: .65 });
  group.add(new THREE.LineSegments(wireGeometry, wireMaterial));
  let visible = true, frame = 0, progress = 0, px = 0, py = 0;
  const mixArrays = (target, states, value) => {
    const first = value < 1 ? 0 : 1, blend = value < 1 ? value : value - 1;
    const smooth = blend * blend * (3 - 2 * blend);
    for (let i = 0; i < target.length; i++) target[i] = states[first][i] + (states[first + 1][i] - states[first][i]) * smooth;
  };
  const resize = () => {
    const { width, height } = stage.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.position.z = camera.aspect < 1 ? 10 : 8.2;
    camera.updateProjectionMatrix();
  };
  const draw = time => {
    if (!visible || document.hidden || !motion.matches) { frame = 0; return; }
    progress += (Number(stage.dataset.progress || 0) - progress) * .065;
    mixArrays(current, positions, progress);
    mixArrays(wires, wireStates, progress);
    // The data particles drift independently; their motion settles as the network forms.
    const drift = Math.max(0, 1 - progress * 1.5);
    for (let i = 0; i < count; i++) {
      const offset = i * 3;
      const phase = i * 0.73;
      current[offset] += Math.sin(time * .00065 + phase) * .075 * drift;
      current[offset + 1] += Math.cos(time * .00085 + phase * 1.3) * .1 * drift;
      current[offset + 2] += Math.sin(time * .00055 + phase * .8) * .07 * drift;
    }
    // Lines are introduced only as the API connections take shape.
    wireMaterial.opacity = Math.min(.65, Math.max(0, progress * 1.3));
    geometry.attributes.position.needsUpdate = true;
    wireGeometry.attributes.position.needsUpdate = true;
    group.rotation.y += ((-.28 + px * .23) * (1 - progress / 3) - group.rotation.y) * .04;
    group.rotation.x += ((.2 - py * .14) * (1 - progress / 3) - group.rotation.x) * .04;
    group.position.y = Math.sin(time * .0006) * .07;
    renderer.render(scene, camera);
    frame = requestAnimationFrame(draw);
  };
  const resume = () => { if (!frame && visible && !document.hidden && motion.matches) frame = requestAnimationFrame(draw); };
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; resume(); }).observe(stage);
  stage.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; const r = stage.getBoundingClientRect(); px = (e.clientX-r.left)/r.width-.5; py = (e.clientY-r.top)/r.height-.5; }, { passive: true });
  stage.addEventListener('pointerleave', () => { px = 0; py = 0; });
  const theme = () => { const light = document.documentElement.dataset.theme === 'light'; material.color.set(light ? 0x456d20 : 0xd0f36a); wireMaterial.color.set(light ? 0x708d5b : 0x8fae79); };
  new MutationObserver(theme).observe(document.documentElement, { attributes:true, attributeFilter:['data-theme'] });
  window.addEventListener('resize', resize, { passive:true });
  document.addEventListener('visibilitychange', resume);
  motion.addEventListener('change', () => { stage.classList.toggle('has-morph', motion.matches); resume(); });
  renderer.domElement.addEventListener('webglcontextlost', () => stage.classList.remove('has-morph'));
  theme(); resize(); stage.classList.add('has-morph'); resume();
}
