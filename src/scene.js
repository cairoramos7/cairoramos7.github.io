import * as THREE from 'three';

export function createScene(container, motion, desktopPointer) {
  if (!container) return;
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' }); }
  catch { return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, .1, 100);
  camera.position.set(0, 0, 7.5);
  const sculpture = new THREE.Group();
  scene.add(sculpture);
  const material = new THREE.MeshPhysicalMaterial({ color: 0xd77d60, metalness: .52, roughness: .3, clearcoat: .75, clearcoatRoughness: .24 });
  const mesh = new THREE.Mesh(new THREE.TorusKnotGeometry(1.35, .43, 260, 32, 2, 3), material);
  sculpture.add(mesh);
  scene.add(new THREE.AmbientLight(0xd5e8d2, 1.1));
  const key = new THREE.DirectionalLight(0xffdfc8, 4.1); key.position.set(-3, 4, 5); scene.add(key);
  const rim = new THREE.DirectionalLight(0xa9d5a8, 3.2); rim.position.set(4, -2, -3); scene.add(rim);
  const point = new THREE.PointLight(0xff6e47, 35, 18); point.position.set(3, 1, 3); scene.add(point);
  let frame = 0, visible = true, pointerX = 0, pointerY = 0;
  const resize = () => { const { width, height } = container.getBoundingClientRect(); if (!width || !height) return; renderer.setSize(width, height, false); camera.aspect = width / height; camera.updateProjectionMatrix(); };
  const render = () => {
    if (!visible || document.hidden || !motion.matches || !desktopPointer.matches) { frame = 0; return; }
    sculpture.rotation.y += .0025; sculpture.rotation.x += (pointerY * .2 - sculpture.rotation.x) * .025; sculpture.rotation.z += (pointerX * .14 - sculpture.rotation.z) * .025;
    renderer.render(scene, camera); frame = requestAnimationFrame(render);
  };
  const resume = () => { if (!frame && visible && !document.hidden && motion.matches && desktopPointer.matches) render(); };
  const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; resume(); }); observer.observe(container);
  window.addEventListener('pointermove', (event) => { pointerX = event.clientX / innerWidth - .5; pointerY = event.clientY / innerHeight - .5; }, { passive:true });
  window.addEventListener('resize', resize); document.addEventListener('visibilitychange', resume); motion.addEventListener('change', resume); desktopPointer.addEventListener('change', () => { resize(); resume(); });
  resize(); renderer.render(scene, camera); container.classList.add('has-scene'); resume();
}
