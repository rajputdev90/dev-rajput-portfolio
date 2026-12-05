// Hover-only adaptation of React Bits TechText for the portfolio's native heading.
export function mountTechText(heading) {
  const text = heading.textContent.trim().toUpperCase();
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const letters = document.createElement('span');
  letters.setAttribute('aria-hidden', 'true');
  const baseline = document.createElement('span');
  baseline.className = 'tech-baseline';
  canvas.className = 'tech-outline';

  for (const char of text) {
    if (char === ' ') {
      letters.append(' ');
      continue;
    }
    const letter = document.createElement('span');
    letter.className = 'tech-letter';
    letter.textContent = char;
    letters.append(letter);
  }

  heading.setAttribute('aria-label', heading.textContent.trim());
  heading.replaceChildren(letters, baseline);
  let active;

  function clear() {
    if (!active) return;
    active.classList.remove('tech-active');
    active.removeAttribute('data-metrics');
    canvas.remove();
    active = undefined;
  }

  heading.addEventListener('pointermove', event => {
    const letter = event.target.closest('.tech-letter');
    if (!motion.matches || event.pointerType !== 'mouse' || !letter) {
      clear();
      return;
    }
    if (letter === active) return;
    clear();

    const rect = letter.getBoundingClientRect();
    const style = getComputedStyle(letter);
    const pad = 8;
    const dpr = Math.min(devicePixelRatio, 2);
    const width = rect.width + pad * 2;
    const height = rect.height + pad * 2;
    const y = baseline.getBoundingClientRect().top - rect.top + pad;
    canvas.width = Math.ceil(width * dpr);
    canvas.height = Math.ceil(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    ctx.strokeStyle = style.color;
    ctx.lineWidth = 2.5;
    ctx.lineJoin = 'round';
    ctx.setLineDash([4, 2]);
    ctx.globalCompositeOperation = 'source-over';
    ctx.strokeText(letter.textContent, pad, y);
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillText(letter.textContent, pad, y);

    letter.dataset.metrics = `${letter.textContent} / ${Math.round(parseFloat(style.fontSize))} PX`;
    letter.append(canvas);
    letter.classList.add('tech-active');
    active = letter;
  });

  heading.addEventListener('pointerleave', clear);
  window.addEventListener('blur', clear);
  window.addEventListener('resize', clear);
  motion.addEventListener('change', clear);
}
