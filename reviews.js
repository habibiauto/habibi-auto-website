(() => {
  'use strict';
  for (const section of document.querySelectorAll('.hab-reviews')) {
    const viewport = section.querySelector('.hab-review-viewport');
    const cards = Array.from(viewport.querySelectorAll('.hab-review-card'));
    const controls = section.querySelector('.hab-review-controls');
    const previous = controls.querySelector('.hab-review-prev');
    const next = controls.querySelector('.hab-review-next');
    const pauseButton = controls.querySelector('.hab-review-pause');
    const position = controls.querySelector('.hab-review-position');
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let paused = motion.matches, hovered = false, visible = false, focused = false;
    const offsets = () => cards.map(card => card.offsetLeft - cards[0].offsetLeft);
    const firstVisible = () => {
      const scroll = viewport.scrollLeft;
      const points = offsets();
      return points.reduce((best, value, index) => Math.abs(value - scroll) < Math.abs(points[best] - scroll) ? index : best, 0);
    };
    const endScroll = () => Math.max(0, viewport.scrollWidth - viewport.clientWidth);
    const refresh = () => {
      const start = firstVisible();
      const right = viewport.scrollLeft + viewport.clientWidth;
      const points = offsets();
      let last = start;
      while (last + 1 < cards.length && points[last + 1] + cards[last + 1].offsetWidth <= right + 5) last++;
      position.textContent = (start + 1) + (last > start ? '–' + (last + 1) : '') + ' of ' + cards.length;
      pauseButton.textContent = paused ? 'Resume rotation' : 'Pause rotation';
      pauseButton.setAttribute('aria-pressed', String(paused));
    };
    const go = (dir) => {
      const start = firstVisible(), points = offsets(), end = endScroll();
      let target;
      if (dir > 0 && viewport.scrollLeft >= end - 5) target = 0;
      else if (dir < 0 && viewport.scrollLeft <= 5) target = end;
      else target = Math.max(0, Math.min(end, points[Math.min(cards.length - 1, Math.max(0, start + dir))]));
      viewport.scrollTo({left: target, behavior: motion.matches ? 'auto' : 'smooth'});
    };
    previous.addEventListener('click', () => go(-1));
    next.addEventListener('click', () => go(1));
    pauseButton.addEventListener('click', () => { paused = !paused; refresh(); });
    viewport.addEventListener('scroll', refresh, {passive:true});
    window.addEventListener('resize', refresh, {passive:true});
    section.addEventListener('pointerenter', () => { hovered = true; });
    section.addEventListener('pointerleave', () => { hovered = false; });
    section.addEventListener('focusin', () => { focused = true; });
    section.addEventListener('focusout', (event) => { focused = section.contains(event.relatedTarget); });
    motion.addEventListener('change', event => { if (event.matches) paused = true; refresh(); });
    new IntersectionObserver(entries => { visible = entries[0].isIntersecting; }, {threshold:0.2}).observe(section);
    for (const img of section.querySelectorAll('.hab-review-avatar img')) {
      const fallback = () => { img.hidden = true; };
      img.addEventListener('error', fallback, {once:true});
      if (img.complete && !img.naturalWidth) fallback();
    }
    controls.hidden = false;
    refresh();
    window.setInterval(() => {
      if (!paused && !hovered && !focused && visible && !document.hidden && !section.querySelector('details[open]')) go(1);
    }, 6500);
  }
})();
