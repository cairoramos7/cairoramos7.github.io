import * as THREE from 'three';
import { createDataScene } from './data.js';
import { createApiScene } from './api.js';
import { createInterfaceScene } from './interface.js';

export function mountScenes(stage, motion) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
  } catch { return; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.className = 'story-canvas';
  renderer.domElement.setAttribute('aria-hidden', 'true');
  stage.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
  camera.position.set(0, 0, 9.7);
  scene.add(new THREE.AmbientLight(0xdcebd3, 2));
  const light = new THREE.DirectionalLight(0xf4ffe5, 3);
  light.position.set(4, 7, 8);
  scene.add(light);
  const fill = new THREE.DirectionalLight(0x9fd1ac, 1.8);
  fill.position.set(-5, -2, 4);
  scene.add(fill);
  const groups = [createDataScene(THREE), createApiScene(THREE), createInterfaceScene(THREE)];
  groups.forEach(group => { group.scale.setScalar(0.001); scene.add(group); });
  let visible = true, frame = 0, elapsed = 0, previousTime = 0, pointerX = 0, pointerY = 0;
  const resize = () => {
    const { width, height } = stage.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    // Keep the wider API scene inside the frame on narrow screens.
    camera.position.z = camera.aspect < 1 ? 11.8 : 9.7;
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  };
  const render = (time) => {
    if (!visible || document.hidden || !motion.matches) { frame = 0; previousTime = 0; return; }
    if (previousTime) elapsed += Math.min(time - previousTime, 50) / 1000;
    previousTime = time;
    const active = Number(stage.dataset.scene || 0);
    groups.forEach((group, index) => {
      const target = index === active ? 1 : 0.001;
      const scale = THREE.MathUtils.lerp(group.scale.x, target, 0.07);
      group.scale.setScalar(scale);
      group.visible = scale > 0.005;
      group.rotation.y += (pointerX * 0.3 - group.rotation.y) * 0.04;
      group.rotation.x += (-pointerY * 0.18 - group.rotation.x) * 0.04;
      group.position.y = Math.sin(elapsed * 0.8 + index) * 0.06;
      group.userData.update?.(index === 2 ? elapsed * 1000 : elapsed);
    });
    renderer.render(scene, camera);
    frame = requestAnimationFrame(render);
  };
  const resume = () => { if (!frame && visible && !document.hidden && motion.matches) frame = requestAnimationFrame(render); };
  const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; resume(); });
  observer.observe(stage);
  stage.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch') return;
    const rect = stage.getBoundingClientRect();
    pointerX = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    pointerY = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
  }, { passive: true });
  stage.addEventListener('pointerleave', () => { pointerX = 0; pointerY = 0; });
  const updateTheme = () => groups.forEach(group => group.userData.setTheme?.(document.documentElement.dataset.theme));
  new MutationObserver(updateTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  window.addEventListener('resize', resize, { passive: true });
  document.addEventListener('visibilitychange', resume);
  motion.addEventListener('change', () => {
    stage.classList.toggle('has-story-scenes', motion.matches);
    resume();
  });
  renderer.domElement.addEventListener('webglcontextlost', () => stage.classList.remove('has-story-scenes'));
  updateTheme();
  resize();
  stage.classList.add('has-story-scenes');
  resume();
}
