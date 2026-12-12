import * as THREE from 'three';

// A small architectural assembly: layers, connections and a suspended core.
// All content remains available when WebGL is unavailable or motion is reduced.
export function createScene(container, motion, desktopPointer) {
  if (!container) return;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
  } catch { return; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
  camera.position.set(0, 0, 9.5);
  const assembly = new THREE.Group();
  assembly.rotation.set(-0.5, -0.48, 0.14);
  scene.add(assembly);

  const slate = new THREE.MeshStandardMaterial({ color: 0x202c2d, metalness: 0.68, roughness: 0.31 });
  const pale = new THREE.MeshStandardMaterial({ color: 0x9eaca2, metalness: 0.55, roughness: 0.36 });
  const copper = new THREE.MeshStandardMaterial({ color: 0xf4815e, emissive: 0x5b1b0d, emissiveIntensity: 0.24, metalness: 0.58, roughness: 0.28 });
  const outline = new THREE.LineBasicMaterial({ color: 0xb9d1bd, transparent: true, opacity: 0.5 });
  const trace = new THREE.LineBasicMaterial({ color: 0xf8a481, transparent: true, opacity: 0.75 });
  const plateGeometry = new THREE.BoxGeometry(3.55, 0.10, 2.48);
  const plateEdges = new THREE.EdgesGeometry(plateGeometry);
  [-0.78, 0, 0.78].forEach((height, index) => {
    const plate = new THREE.Mesh(plateGeometry, slate);
    plate.position.y = height;
    assembly.add(plate);
    const edges = new THREE.LineSegments(plateEdges, outline);
    edges.position.y = height;
    assembly.add(edges);

    // Lines follow the planes like circuit traces, without implying real product UI.
    const vertices = [];
    for (let i = 0; i < 5; i++) {
      const z = -0.92 + i * 0.46;
      const x = i % 2 ? -1.48 : 1.48;
      const end = i % 2 ? -0.65 : 0.65;
      vertices.push(x, height + 0.055, z, end, height + 0.055, z,
        end, height + 0.055, z, end * 0.74, height + 0.055, z * 0.7);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    assembly.add(new THREE.LineSegments(geometry, index === 1 ? trace : outline));
  });

  const core = new THREE.Group();
  core.position.y = 0.43;
  const chip = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.24, 0.9), copper);
  core.add(chip);
  const coreEdge = new THREE.LineSegments(new THREE.EdgesGeometry(chip.geometry), new THREE.LineBasicMaterial({ color: 0xffd5bd }));
  core.add(coreEdge);
  const coreTop = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.035, 0.46), pale);
  coreTop.position.y = 0.14;
  core.add(coreTop);
  assembly.add(core);

  const pinGeometry = new THREE.BoxGeometry(0.035, 1.72, 0.035);
  for (const x of [-1.48, 1.48]) {
    for (const z of [-0.95, 0.95]) {
      const pin = new THREE.Mesh(pinGeometry, pale);
      pin.position.set(x, 0, z);
      assembly.add(pin);
    }
  }
  const dotGeometry = new THREE.SphereGeometry(0.045, 8, 8);
  [[-1.42, 0.84, -0.9], [1.42, 0.84, 0.9], [-1.42, -0.72, 0.9], [1.42, -0.72, -0.9]].forEach(([x,y,z]) => {
    const dot = new THREE.Mesh(dotGeometry, copper);
    dot.position.set(x,y,z);
    assembly.add(dot);
  });

  const orbit = new THREE.Group();
  const circle = new THREE.BufferGeometry().setFromPoints(Array.from({ length: 129 }, (_, i) => {
    const angle = (i / 128) * Math.PI * 2;
    return new THREE.Vector3(Math.cos(angle) * 2.75, Math.sin(angle) * 2.75, 0);
  }));
  const orbitLine = new THREE.Line(circle, new THREE.LineBasicMaterial({ color: 0x9db9ac, transparent: true, opacity: 0.24 }));
  orbit.add(orbitLine);
  orbit.rotation.set(0.45, -0.3, 0.2);
  scene.add(orbit);

  scene.add(new THREE.AmbientLight(0xc6ddd0, 1.5));
  const key = new THREE.DirectionalLight(0xffe4d0, 3.2); key.position.set(-3, 5, 6); scene.add(key);
  const rim = new THREE.DirectionalLight(0xa8d9cc, 2.5); rim.position.set(4, -2, -3); scene.add(rim);
  const point = new THREE.PointLight(0xff875c, 18, 15); point.position.set(2, 2, 3); scene.add(point);

  let frame = 0, visible = true, pointerX = 0, pointerY = 0, startTime = 0, finished = false;
  const resize = () => {
    const { width, height } = container.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };
  const render = (time = 0) => {
    if (!visible || document.hidden || !motion.matches || !desktopPointer.matches) { frame = 0; return; }
    if (!startTime) startTime = time;
    if (time - startTime >= 4500) { frame = 0; finished = true; return; }
    assembly.rotation.y += ((-0.48 + pointerX * 0.35) - assembly.rotation.y) * 0.025;
    assembly.rotation.x += ((-0.5 + pointerY * 0.22) - assembly.rotation.x) * 0.025;
    assembly.position.y = Math.sin(time * 0.00065) * 0.08;
    orbit.rotation.z = 0.2 + time * 0.00005;
    renderer.render(scene, camera);
    frame = requestAnimationFrame(render);
  };
  const resume = () => { if (!finished && !frame && visible && !document.hidden && motion.matches && desktopPointer.matches) frame = requestAnimationFrame(render); };
  const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; resume(); });
  observer.observe(container);
  window.addEventListener('pointermove', (event) => { pointerX = event.clientX / innerWidth - 0.5; pointerY = event.clientY / innerHeight - 0.5; }, { passive: true });
  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', resume);
  motion.addEventListener('change', resume);
  desktopPointer.addEventListener('change', () => { resize(); resume(); });
  renderer.domElement.addEventListener('webglcontextlost', () => container.classList.remove('has-scene'));
  resize();
  renderer.render(scene, camera);
  container.classList.add('has-scene');
  resume();
}
