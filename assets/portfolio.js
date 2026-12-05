import { mountGradientASCII } from './gradient-ascii.js';
import { mountParticleText } from './particle-text.js';
import { mountTechText } from './tech-text.js';

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = matchMedia('(pointer: fine)');
const stage = document.querySelector('.stage');
const scene = document.querySelector('.scene');
const layer = document.querySelector('.ascii');
const cursor = document.querySelector('.cursor');
const header = document.querySelector('.site-header');
const heroContent = document.querySelector('.hero-content');
const taglines = [...document.querySelectorAll('.tagline')];
const reveal = document.querySelector('.hero-reveal');
const work = document.querySelector('.work');
const workStage = work.querySelector('.work-stage');
const workPanels = [...work.querySelectorAll('.work-panel')];
const wideWork = matchMedia('(min-width: 1000px) and (min-height: 660px)');
const meter = document.querySelector('.page-meter');
const timecode = document.querySelector('.timecode');
const chapter = document.querySelector('.chapter');
const links = [...header.querySelectorAll('nav a')];
const sections = links.map(link => document.querySelector(link.hash));
const clamp = value => Math.max(0, Math.min(1, value));
let request = 0;
let stopASCII;
let taglineTimer;
let taglineIndex = 0;

function updateScroll() {
  const distance = scene.offsetHeight - stage.offsetHeight;
  const sceneBottom = scene.getBoundingClientRect().bottom;
  const progress = distance > 0 ? clamp(-scene.getBoundingClientRect().top / distance) : 0;
  const intro = clamp((progress - 0.31) / 0.58);
  const outro = 1 - clamp(progress / 0.64);
  const workPanel = updateWork();
  stage.style.setProperty('--p', progress.toFixed(4));
  stage.style.setProperty('--intro', intro.toFixed(4));
  stage.style.setProperty('--outro', outro.toFixed(4));
  heroContent.inert = outro < 0.15 && !heroContent.contains(document.activeElement);
  reveal.inert = !reducedMotion.matches && intro < 0.08;
  header.classList.toggle('past-hero', sceneBottom <= header.offsetHeight);
  const page = document.scrollingElement;
  const pageProgress = clamp(page.scrollTop / Math.max(1, page.scrollHeight - page.clientHeight));
  meter.style.setProperty('--page-progress', pageProgress);
  const frame = Math.round(pageProgress * 900);
  const pair = value => String(value).padStart(2, '0');
  timecode.textContent = `00:00:${pair(Math.floor(frame / 30))}:${pair(frame % 30)}`;

  const readingLine = Math.max(header.offsetHeight + 15, innerHeight * 0.35);
  const active = pageProgress === 1 ? sections.length - 1 : sections.findLastIndex(section => section.getBoundingClientRect().top <= readingLine);
  chapter.textContent = active >= 0
    ? `${pair(active + 3)} / ${links[active].textContent}`
    : intro >= 0.5 ? '02 / AI engineering' : '01 / Home';
  playScrollSound(page.scrollTop, active === 0 ? `work-${workPanel}` : chapter.textContent);
  links.forEach((link, index) => {
    if (index === active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
  request = 0;
}

function updateWork() {
  if (!wideWork.matches || reducedMotion.matches) return 0;
  const distance = work.offsetHeight - workStage.offsetHeight;
  const lastPanel = workPanels.length - 1;
  const position = clamp(-work.getBoundingClientRect().top / Math.max(1, distance)) * lastPanel;
  const panel = Math.floor(position);
  const blend = clamp((position - panel - 0.18) / 0.64);
  const eased = blend * blend * (3 - 2 * blend);
  workStage.style.setProperty('--work-offset', `${-100 * (panel + eased)}%`);
  return Math.round(panel + eased);
}

work.addEventListener('focusin', event => {
  if (!wideWork.matches || reducedMotion.matches || !event.target.matches(':focus-visible')) return;
  const panel = workPanels.indexOf(event.target.closest('.work-panel'));
  if (panel < 0) return;
  const distance = work.offsetHeight - workStage.offsetHeight;
  const start = window.scrollY + work.getBoundingClientRect().top;
  window.scrollTo({ top: start + distance * panel / (workPanels.length - 1), behavior: 'instant' });
});

function queueUpdate() {
  if (!request) request = requestAnimationFrame(updateScroll);
}

function rotateTagline() {
  if (document.hidden || heroContent.inert) return;
  taglines[taglineIndex].classList.remove('is-current');
  taglineIndex = (taglineIndex + 1) % taglines.length;
  taglines[taglineIndex].classList.add('is-current');
}

function observeAbout() {
  if (!('IntersectionObserver' in window)) return;
  const items = document.querySelectorAll(
    '.about-grid :is(.eyebrow, h2, .lead, .text-link), .about-details :is(h3, dl > div)'
  );
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('about-revealed');
      } else if (entry.boundingClientRect.top >= entry.rootBounds?.bottom) {
        entry.target.classList.remove('about-revealed');
      }
    }
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.12 });
  items.forEach(item => observer.observe(item));
}

function configureMotion() {
  const enabled = !reducedMotion.matches;
  document.documentElement.classList.toggle('motion', enabled);
  clearInterval(taglineTimer);
  if (enabled) taglineTimer = setInterval(rotateTagline, 5500);
  if (enabled && !stopASCII) {
    stopASCII = mountGradientASCII(layer, layer.querySelector('canvas'), {
      colors: ['#232323', '#525252', '#818181', '#b5b5b5'],
      shape: 'horizon',
      cellSize: 16,
      density: 0.8,
      gradientOpacity: 0.24,
      glyphOpacity: 0.96,
      glow: 0.15,
      speed: 0.55,
      scrambleRadius: 0.17,
      clickEffect: 'none',
      intro: false,
      dpr: 1
    });
  } else if (!enabled && stopASCII) {
    stopASCII();
    stopASCII = undefined;
  }
  queueUpdate();
}

window.addEventListener('scroll', queueUpdate, { passive: true });
window.addEventListener('resize', queueUpdate);
reducedMotion.addEventListener('change', configureMotion);
configureMotion();
mountTechText(document.querySelector('#hero-name'));
mountParticleText(document.querySelector('.contact-wordmark'));
observeAbout();

function hideCursor() {
  cursor.classList.remove('visible');
  document.documentElement.classList.remove('custom-cursor');
}

window.addEventListener('pointermove', event => {
  if (event.pointerType !== 'mouse' || !finePointer.matches) {
    hideCursor();
    return;
  }
  cursor.style.left = `${event.clientX}px`;
  cursor.style.top = `${event.clientY}px`;
  cursor.classList.toggle('link', Boolean(event.target.closest('a, button')));
  cursor.classList.add('visible');
  document.documentElement.classList.add('custom-cursor');
}, { passive: true });
document.documentElement.addEventListener('pointerleave', hideCursor);
window.addEventListener('blur', hideCursor);
finePointer.addEventListener('change', hideCursor);
window.addEventListener('keydown', event => {
  if (event.key === 'Tab') hideCursor();
});

const sound = document.querySelector('.sound');
const soundLabel = sound.querySelector('.sound-label');
const Audio = window.AudioContext || window.webkitAudioContext;
let audio;
let gain;
let soundEnabled = false;
let lastScroll = window.scrollY;
let lastCue = '';
let lastSoundAt = -Infinity;

function playTone(from, to, duration, volume, type = 'sine', delay = 0) {
  if (!soundEnabled || document.hidden || audio?.state !== 'running') return;
  const start = audio.currentTime + delay;
  const oscillator = audio.createOscillator();
  const envelope = audio.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(from, start);
  oscillator.frequency.exponentialRampToValueAtTime(to, start + duration);
  envelope.gain.setValueAtTime(0.0001, start);
  envelope.gain.exponentialRampToValueAtTime(volume, start + 0.018);
  envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(envelope).connect(audio.destination);
  oscillator.start(start);
  oscillator.stop(start + duration);
}

function playScrollSound(scroll, cue) {
  const delta = scroll - lastScroll;
  const cueChanged = lastCue !== '' && lastCue !== cue;
  lastScroll = scroll;
  lastCue = cue;
  if (!delta || !soundEnabled || document.hidden) return;

  const now = performance.now();
  if (cueChanged && now - lastSoundAt > 65) {
    playTone(260, 155, 0.22, 0.048, 'triangle');
    playTone(520, 350, 0.24, 0.023, 'sine', 0.04);
    lastSoundAt = now;
  } else if (Math.abs(delta) >= 5 && now - lastSoundAt > 115) {
    const pitch = Math.min(280, 130 + Math.abs(delta));
    playTone(pitch, pitch * (delta > 0 ? 0.65 : 1.35), 0.085, 0.025, 'triangle');
    lastSoundAt = now;
  }
}

if (Audio) sound.hidden = false;

function updateVolume() {
  if (!audio) return;
  const audible = soundEnabled && !document.hidden;
  gain.gain.setTargetAtTime(audible ? 0.022 : 0, audio.currentTime, 0.08);
}

sound.addEventListener('click', async () => {
  sound.disabled = true;
  try {
    if (!audio) {
      audio = new Audio();
      gain = audio.createGain();
      gain.gain.value = 0;
      gain.connect(audio.destination);
      for (const frequency of [55, 82.41, 110.4]) {
        const oscillator = audio.createOscillator();
        oscillator.type = 'sine';
        oscillator.frequency.value = frequency;
        oscillator.connect(gain);
        oscillator.start();
      }
    }
    await audio.resume();
    soundEnabled = !soundEnabled;
    sound.setAttribute('aria-pressed', String(soundEnabled));
    soundLabel.textContent = soundEnabled ? 'Sound on' : 'Sound off';
    updateVolume();
    if (soundEnabled) {
      playTone(300, 450, 0.14, 0.04, 'triangle');
      playTone(450, 620, 0.2, 0.026, 'sine', 0.07);
    }
  } catch {
    sound.hidden = true;
  } finally {
    sound.disabled = false;
  }
});

document.addEventListener('visibilitychange', updateVolume);
