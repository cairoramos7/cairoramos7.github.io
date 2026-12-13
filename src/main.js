import { gsap } from 'gsap';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';

gsap.registerPlugin(ScrollToPlugin);

const root = document.documentElement;
const language = document.querySelector('#language');
const theme = document.querySelector('#theme');

function setLanguage(lang) {
  root.dataset.lang = lang;
  root.lang = lang === 'en' ? 'en' : 'pt-BR';
  document.title = lang === 'en' ? 'Cairo Ramos — Senior Full Stack Developer' : 'Cairo Ramos — Desenvolvedor Full Stack Sênior';
  document.querySelector('.brand').setAttribute('aria-label', lang === 'en' ? 'Cairo Ramos, home' : 'Cairo Ramos, início');
  document.querySelector('.site-header nav').setAttribute('aria-label', lang === 'en' ? 'Main navigation' : 'Navegação principal');
  document.querySelector('.round-link').setAttribute('aria-label', lang === 'en' ? 'View results' : 'Ver resultados');
  document.querySelector('.systems').setAttribute('aria-label', lang === 'en' ? 'Digital systems' : 'Sistemas digitais');
  language.innerHTML = lang === 'en' ? 'PT <span>↗</span>' : 'EN <span>↗</span>';
  language.setAttribute('aria-label', lang === 'en' ? 'Mudar para português' : 'Switch to English');
  theme.setAttribute('aria-label', lang === 'en' ? (root.dataset.theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme') : (root.dataset.theme === 'dark' ? 'Ativar tema claro' : 'Ativar tema escuro'));
}
language.addEventListener('click', () => setLanguage(root.dataset.lang === 'pt' ? 'en' : 'pt'));
theme.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  setLanguage(root.dataset.lang);
});

// The diagram follows the pointer within its own frame.
const stage = document.querySelector('.hero-stage');
const diagram = document.querySelector('.system-diagram');
const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
stage.addEventListener('pointermove', (event) => {
  if (!motion.matches || event.pointerType === 'touch') return;
  const rect = stage.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width - 0.5;
  const y = (event.clientY - rect.top) / rect.height - 0.5;
  diagram.style.setProperty('--move-x', `${x * 12}px`);
  diagram.style.setProperty('--move-y', `${y * 10}px`);
});
stage.addEventListener('pointerleave', () => {
  diagram.style.setProperty('--move-x', '0px');
  diagram.style.setProperty('--move-y', '0px');
});

// Reveal each part of the system as its story enters the reading area.
const storySteps = [...document.querySelectorAll('.story-step')];
const systemNodes = [...document.querySelectorAll('.story-visual')];
const paths = [...document.querySelectorAll('.connection-line')];
let scrollQueued = false;
function updateStory() {
  scrollQueued = false;
  const focus = window.innerHeight * 0.5;
  const centers = storySteps.map(step => {
    const rect = step.getBoundingClientRect();
    return rect.top + rect.height / 2;
  });
  const span = Math.max(1, centers[1] - centers[0]);
  const progress = Math.max(0, Math.min(2, (focus - centers[0]) / span));
  storySteps.forEach((step, index) => step.classList.toggle('is-active', Math.abs(progress - index) < 0.5));
  systemNodes.forEach((node, index) => node.classList.toggle('is-active', Math.abs(progress - index) < 0.5));
  paths.forEach((path, index) => path.style.setProperty('--draw', Math.max(0, Math.min(1, progress - index))));
  stage.style.setProperty('--story-progress', progress / 2);
  stage.dataset.scene = String(Math.round(progress));
  stage.dataset.progress = String(progress);
}
function queueStoryUpdate() {
  if (!scrollQueued) { scrollQueued = true; requestAnimationFrame(updateStory); }
}
window.addEventListener('scroll', queueStoryUpdate, { passive: true });
window.addEventListener('resize', queueStoryUpdate);
updateStory();


let morphStarted = false;
function startMorph() {
  if (morphStarted || !motion.matches) return;
  morphStarted = true;
  import('./scenes/morph.js').then(({ mountMorph }) => mountMorph(stage, motion)).catch(() => {});
}
startMorph();
motion.addEventListener('change', startMorph);

// Inside the story, each gesture jumps exactly one chapter; outside it the page scrolls freely.
const chapters = [document.querySelector('.systems-intro'), ...storySteps];
const ALIGNED = 4;
let storyTween = null;
let lastWheel = 0;
let gestureHeld = false;
function chapterPositions() {
  return chapters.map(chapter => {
    const rect = chapter.getBoundingClientRect();
    return Math.round(window.scrollY + rect.top + rect.height / 2 - window.innerHeight / 2);
  });
}
// Returns the chapter to travel to, or null when the gesture should scroll natively.
function storyTarget(direction) {
  const positions = chapterPositions();
  const y = window.scrollY;
  const reach = window.innerHeight * 0.6;
  if (y < positions[0] - reach || y > positions.at(-1) + reach) return null;
  if (direction > 0) {
    if (y >= positions.at(-1) - ALIGNED) return null;
    return positions.find(position => { return position > y + ALIGNED; });
  }
  if (y <= positions[0] + ALIGNED) return null;
  return positions.findLast(position => { return position < y - ALIGNED; });
}
function travelStory(destination) {
  storyTween?.kill();
  storyTween = gsap.to(window, {
    duration: 0.9,
    scrollTo: { y: destination, autoKill: false },
    ease: 'power3.inOut',
    onComplete: () => { storyTween = null; },
  });
}
function isTraveling() {
  return storyTween !== null;
}
window.addEventListener('wheel', event => {
  if (!motion.matches || event.ctrlKey || Math.abs(event.deltaY) < Math.abs(event.deltaX)) return;
  const now = performance.now();
  const continuing = now - lastWheel < 200;
  lastWheel = now;
  // Swallow the rest of a gesture (trackpad inertia) that already moved one chapter.
  if (isTraveling() || (continuing && gestureHeld)) {
    event.preventDefault();
    return;
  }
  gestureHeld = false;
  if (Math.abs(event.deltaY) < 4) return;
  const destination = storyTarget(Math.sign(event.deltaY));
  if (destination == null) return;
  event.preventDefault();
  gestureHeld = true;
  travelStory(destination);
}, { passive: false });
window.addEventListener('keydown', event => {
  if (!motion.matches || event.altKey || event.ctrlKey || event.metaKey || event.target.closest('input, textarea, select, button, a, [contenteditable="true"]')) return;
  const down = ['ArrowDown', 'PageDown'].includes(event.key) || (event.key === ' ' && !event.shiftKey);
  const up = ['ArrowUp', 'PageUp'].includes(event.key) || (event.key === ' ' && event.shiftKey);
  if (!down && !up) return;
  if (isTraveling()) { event.preventDefault(); return; }
  const destination = storyTarget(down ? 1 : -1);
  if (destination == null) return;
  event.preventDefault();
  travelStory(destination);
});
let touchStart = null;
window.addEventListener('touchstart', event => {
  touchStart = motion.matches && event.touches.length === 1 ? { x: event.touches[0].clientX, y: event.touches[0].clientY, used: false } : null;
}, { passive: true });
window.addEventListener('touchmove', event => {
  if (!touchStart) return;
  if (isTraveling() || touchStart.used) { event.preventDefault(); return; }
  const dx = event.touches[0].clientX - touchStart.x;
  const dy = event.touches[0].clientY - touchStart.y;
  if (dy === 0 || Math.abs(dy) < Math.abs(dx)) return;
  // Claim the touch from its first move, or the browser starts a native scroll we can no longer cancel.
  const destination = storyTarget(dy < 0 ? 1 : -1);
  if (destination == null) { touchStart = null; return; }
  event.preventDefault();
  if (Math.abs(dy) < 12) return;
  touchStart.used = true;
  travelStory(destination);
}, { passive: false });
window.addEventListener('touchend', () => { touchStart = null; }, { passive: true });

// In-page links animate with GSAP so they never fight the chapter travel.
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', event => {
    const target = document.querySelector(link.getAttribute('href'));
    if (!target || link.classList.contains('skip')) return;
    event.preventDefault();
    gsap.to(window, { duration: motion.matches ? 0.9 : 0, scrollTo: { y: target, autoKill: true }, ease: 'power2.inOut' });
    history.pushState(null, '', link.getAttribute('href'));
  });
});
