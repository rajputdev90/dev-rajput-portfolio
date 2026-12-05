// Adaptation of the React Bits ParticleText gather and repel effects.
export function mountParticleText(wordmark) {
  const canvas = wordmark.querySelector('canvas');
  const label = wordmark.querySelector('p');
  const ctx = canvas.getContext('2d');
  const sample = document.createElement('canvas');
  const mask = sample.getContext('2d', { willReadFrequently: true });
  if (!ctx || !mask) return;

  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const particles = [];
  let pointer;
  let width = 0;
  let height = 0;
  let frame = 0;
  let stageStart;
  let gatheringOnScroll = false;
  let enteredView = false;

  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    pointer = undefined;
    gatheringOnScroll = false;
    wordmark.classList.remove('particles-active');
    render(Infinity, 1);
  }

  function prepare() {
    const rect = wordmark.getBoundingClientRect();
    const style = getComputedStyle(label);
    width = Math.round(rect.width);
    height = Math.round(rect.height);
    if (!width || !height) return false;

    const ratio = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.fillStyle = style.color;
    sample.width = width;
    sample.height = height;
    mask.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    const text = label.textContent;
    const metrics = mask.measureText(text);
    const baseline = (height + metrics.fontBoundingBoxAscent - metrics.fontBoundingBoxDescent) / 2;
    mask.textAlign = 'center';
    mask.fillText(text, width / 2, baseline);
    const pixels = mask.getImageData(0, 0, width, height).data;
    const step = Math.max(2.5, parseFloat(style.fontSize) * 0.048);
    particles.length = 0;
    for (let y = 0; y < height; y += step) {
      for (let x = 0; x < width; x += step) {
        if (pixels[(Math.floor(y) * width + Math.floor(x)) * 4 + 3] < 130) continue;
        particles.push({
          x: x + (Math.random() - 0.5) * step * 0.38,
          y: y + (Math.random() - 0.5) * step * 0.38,
          size: step * (0.25 + Math.random() * 0.09),
          dx: (Math.random() - 0.5) * Math.min(width * 0.22, 150),
          dy: (Math.random() - 0.5) * Math.min(height * 0.7, 100),
          delay: Math.random() * 120
        });
      }
    }
    return particles.length > 0;
  }

  function render(elapsed, duration) {
    ctx.clearRect(0, 0, width, height);
    const radius = Math.min(width * 0.15, 100);
    ctx.beginPath();
    for (const particle of particles) {
      const progress = Math.max(0, Math.min(1, (elapsed - particle.delay) / duration));
      const scatter = (1 - progress) ** 3;
      const dx = particle.x - (pointer?.x ?? -radius);
      const dy = particle.y - (pointer?.y ?? -radius);
      const distance = Math.hypot(dx, dy);
      const push = pointer && distance > 0 && distance < radius ? 27 * (1 - distance / radius) ** 2 / distance : 0;
      const x = particle.x + particle.dx * scatter + dx * push;
      const y = particle.y + particle.dy * scatter + dy * push;
      ctx.moveTo(x + particle.size, y);
      ctx.arc(x, y, particle.size, 0, Math.PI * 2);
    }
    ctx.fill();
  }

  function draw(now) {
    if ((!pointer && !gatheringOnScroll) || !motion.matches || document.hidden) {
      stop();
      return;
    }
    stageStart ??= now;
    const duration = gatheringOnScroll ? 1050 : 560;
    const elapsed = now - stageStart;
    render(elapsed, duration);
    frame = 0;
    if (elapsed < duration + 120) {
      frame = requestAnimationFrame(draw);
    } else {
      gatheringOnScroll = false;
      if (!pointer) stop();
    }
  }

  function startGather(fromScroll) {
    if (!particles.length) return false;
    gatheringOnScroll = fromScroll;
    stageStart = undefined;
    wordmark.classList.add('particles-active');
    return true;
  }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) {
        enteredView = false;
        stop();
      } else if (entry.intersectionRatio >= 0.2 && !enteredView) {
        enteredView = true;
        if (motion.matches && !frame && startGather(true)) {
          frame = requestAnimationFrame(draw);
        }
      }
    }, { threshold: [0, 0.2] }).observe(wordmark);
  }

  wordmark.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || !motion.matches) return;
    if (!pointer && !gatheringOnScroll && !startGather(false)) return;
    const rect = wordmark.getBoundingClientRect();
    pointer = { x: event.clientX - rect.left, y: event.clientY - rect.top };
    if (!frame) frame = requestAnimationFrame(draw);
  });
  wordmark.addEventListener('pointerleave', () => {
    pointer = undefined;
    if (!gatheringOnScroll) stop();
  });
  function refresh() {
    const ready = prepare();
    wordmark.classList.toggle('particles-ready', ready);
    stop();
  }

  refresh();
  if ('ResizeObserver' in window) {
    new ResizeObserver(() => {
      if (width !== Math.round(wordmark.clientWidth) || height !== Math.round(wordmark.clientHeight)) refresh();
    }).observe(wordmark);
  } else {
    window.addEventListener('resize', refresh);
  }
  motion.addEventListener('change', stop);
}
