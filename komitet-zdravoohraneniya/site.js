'use strict';
const filters = document.querySelector('.filters');
if (filters) {
  const buttons = [...filters.querySelectorAll('button')];
  const groups = [...document.querySelectorAll('[data-quarter-block]')];
  const count = document.querySelector('#count');
  filters.hidden = false;
  buttons.forEach(button => button.addEventListener('click', () => {
    const q = button.dataset.filter;
    buttons.forEach(b => {
      b.setAttribute('aria-pressed', b === button ? 'true' : 'false');
      b.classList.toggle('selected', b === button);
    });
    let total = 0;
    groups.forEach(g => {
      g.hidden = q !== 'all' && g.dataset.quarterBlock !== q;
      if (!g.hidden) total += g.querySelectorAll('.event').length;
    });
    count.textContent = 'Мероприятий в выборке: ' + total;
  }));
}
const menu = document.querySelector('.mobile-menu');
menu?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => menu.open = false));
menu?.addEventListener('keydown', e => {
  if (e.key === 'Escape' && menu.open) {
    menu.open = false;
    menu.querySelector('summary').focus();
  }
});

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const root = document.documentElement;
const opening = document.querySelector('.site-opening');
if (opening && root.hasAttribute('data-opening')) {
  const endOpening = () => root.removeAttribute('data-opening');
  opening.addEventListener('animationend', event => {
    if (event.target === opening) endOpening();
  });
  // Navigation, scrolling and keyboard access immediately leave the intro.
  ['pointerdown', 'keydown', 'scroll', 'hashchange'].forEach(event =>
    window.addEventListener(event, endOpening, { once: true, passive: true })
  );
}
const runEntrance = (element, delay = 0, offset = 12) => {
  if (!element || reducedMotion.matches || typeof element.animate !== 'function') return;
  element.animate(
    [{ opacity: .38, transform: 'translateY(' + offset + 'px)' }, { opacity: 1, transform: 'none' }],
    { duration: 530, delay, easing: 'cubic-bezier(.22, .72, .22, 1)', fill: 'backwards' }
  );
};
if (!reducedMotion.matches && 'IntersectionObserver' in window) {
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      reveal.unobserve(entry.target);
      if (!entry.target.contains(document.activeElement)) runEntrance(entry.target);
    }
  }, { threshold: .10 });
  document.querySelectorAll('.section-head, .contact-panel, .plan-counts')
    .forEach(element => reveal.observe(element));
}
