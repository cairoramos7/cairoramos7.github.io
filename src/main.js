import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { createIcons, Menu, Moon, Sun } from 'lucide';

createIcons({ icons: { Menu, Moon, Sun }, attrs: { width: 18, height: 18, 'stroke-width': 1.6 } });
gsap.registerPlugin(ScrollTrigger);

const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
const desktopPointer = window.matchMedia('(min-width: 1024px) and (hover: hover) and (pointer: fine)');
let cleanup = () => {};

function configureMotion() {
  cleanup();
  if (!motion.matches) return;

  const context = gsap.context(() => {
    gsap.from('.hero h1, .hero .who, .hero .actions, .hero .code', {
      y: 20, opacity: 0, duration: 0.8, stagger: 0.1, ease: 'power3.out', clearProps: 'all'
    });
    gsap.from('.intro h2, .intro-copy', { y: 28, opacity: 0, duration: 0.9, stagger: 0.12, ease: 'power3.out', clearProps: 'all', scrollTrigger: { trigger: '.intro', start: 'top 75%', once: true } });
    document.querySelectorAll('.project-visual').forEach((visual) => {
      gsap.from(visual, {
        y: 32, opacity: 0, duration: 0.9, ease: 'power3.out', clearProps: 'all',
        scrollTrigger: { trigger: visual, start: 'top 90%', once: true }
      });
    });
    document.querySelectorAll('.head').forEach((heading) => {
      gsap.from(heading, {
        y: 18, opacity: 0, duration: 0.7, ease: 'power2.out', clearProps: 'all',
        scrollTrigger: { trigger: heading, start: 'top 88%', once: true }
      });
    });
  });

  let lenis;
  let tick;
  if (desktopPointer.matches) {
    lenis = new Lenis({ duration: 1.05, smoothWheel: true, anchors: { offset: -64 } });
    window.siteLenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    tick = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
  }
  cleanup = () => {
    context.revert();
    if (tick) gsap.ticker.remove(tick);
    if (lenis) lenis.destroy();
    delete window.siteLenis;
  };
}
configureMotion();
motion.addEventListener('change', configureMotion);
desktopPointer.addEventListener('change', configureMotion);

// Load WebGL when an eligible desktop is available, including after preference changes.
let sceneStarted = false;
function startScene() {
  if (sceneStarted || !motion.matches || !desktopPointer.matches) return;
  sceneStarted = true;
  import('./scene.js').then(({ createScene }) => createScene(document.querySelector('.hero-art'), motion, desktopPointer)).catch(() => {});
}
startScene();
motion.addEventListener('change', startScene);
desktopPointer.addEventListener('change', startScene);
