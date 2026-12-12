import * as THREE from 'three';

export function createScene(container, motion, desktopPointer) {
  if (!container) return;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
  } catch { return; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  container.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.z = 5;
  const geometry = new THREE.IcosahedronGeometry(1.65, 2);
  const material = new THREE.MeshBasicMaterial({ color: 0xff6b4a, wireframe: true, transparent: true, opacity: 0.22 });
  const mesh = new THREE.Mesh(geometry, material);
  scene.add(mesh);
  let frame = 0;
  let visible = true;
  const resize = () => {
    const { width, height } = container.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };
  const render = () => {
    if (!visible || document.hidden || !motion.matches || !desktopPointer.matches) { frame = 0; return; }
    mesh.rotation.y += 0.0015;
    mesh.rotation.x += 0.0006;
    renderer.render(scene, camera);
    frame = requestAnimationFrame(render);
  };
  const resume = () => { if (!frame && visible && !document.hidden && motion.matches && desktopPointer.matches) render(); };
  const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; resume(); });
  observer.observe(container);
  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', resume);
  motion.addEventListener('change', resume);
  desktopPointer.addEventListener('change', () => { resize(); resume(); });
  resize();
  resume();
}
