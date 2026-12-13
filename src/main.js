import { gsap } from 'gsap';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollToPlugin, ScrollTrigger);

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

// Snap between the four story chapters with ScrollTrigger; the rest of the page scrolls freely.
const chapters = [document.querySelector('.systems-intro'), ...storySteps];
function chapterPositions() {
  return chapters.map(chapter => {
    const rect = chapter.getBoundingClientRect();
    return window.scrollY + rect.top + rect.height / 2 - window.innerHeight / 2;
  });
}
let storySnap = null;
function setupStorySnap() {
  storySnap?.kill();
  storySnap = null;
  if (!motion.matches) return;
  storySnap = ScrollTrigger.create({
    start: () => { return chapterPositions()[0]; },
    end: () => { return chapterPositions().at(-1); },
    invalidateOnRefresh: true,
    snap: {
      snapTo: (progress, self) => {
        const positions = chapterPositions();
        const range = positions.at(-1) - positions[0];
        const points = positions.map(position => { return (position - positions[0]) / range; });
        return ScrollTrigger.snapDirectional(points)(progress, self.direction);
      },
      duration: { min: 0.35, max: 0.8 },
      delay: 0.08,
      ease: 'power2.inOut',
      inertia: false,
    },
  });
}
setupStorySnap();
motion.addEventListener('change', setupStorySnap);

// ScrollTrigger snap disables native smooth scrolling, so in-page links animate here.
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', event => {
    const target = document.querySelector(link.getAttribute('href'));
    if (!target || link.classList.contains('skip')) return;
    event.preventDefault();
    gsap.to(window, { duration: motion.matches ? 0.9 : 0, scrollTo: { y: target, autoKill: true }, ease: 'power2.inOut' });
    history.pushState(null, '', link.getAttribute('href'));
  });
});
