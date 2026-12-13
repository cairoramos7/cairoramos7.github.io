const root = document.documentElement;
const language = document.querySelector('#language');
const theme = document.querySelector('#theme');

function setLanguage(lang) {
  root.dataset.lang = lang;
  root.lang = lang === 'en' ? 'en' : 'pt-BR';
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
const systemNodes = [...document.querySelectorAll('.system-node')];
const paths = [...document.querySelectorAll('.connection-line')];
let scrollQueued = false;
function updateStory() {
  scrollQueued = false;
  const focus = window.innerHeight * 0.6;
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
}
function queueStoryUpdate() {
  if (!scrollQueued) { scrollQueued = true; requestAnimationFrame(updateStory); }
}
window.addEventListener('scroll', queueStoryUpdate, { passive: true });
window.addEventListener('resize', queueStoryUpdate);
updateStory();

// The lightweight HTML illustrations remain available if WebGL or motion is disabled.
let scenesStarted = false;
function startScenes() {
  if (scenesStarted || !motion.matches) return;
  scenesStarted = true;
  import('./scenes/controller.js').then(({ mountScenes }) => mountScenes(stage, motion)).catch(() => {});
}
startScenes();
motion.addEventListener('change', startScenes);
