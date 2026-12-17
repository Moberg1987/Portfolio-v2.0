// Scale the complete composition to its content frame, including tilted cards.
const personas = document.querySelector('.calculator-personas');
if (personas instanceof HTMLElement) {
  const fitPersonas = () => {
    const scale = Math.min(1, (personas.clientWidth - 16) / 825);
    personas.style.setProperty('--persona-scale', String(scale));
    personas.style.setProperty('--persona-height', `${440 * scale + 48}px`);
  };
  fitPersonas();
  new ResizeObserver(fitPersonas).observe(personas);
  for (const card of personas.querySelectorAll('.calculator-persona')) {
    card.addEventListener('pointerdown', (event) => {
      if (event.pointerType === 'mouse') return;
      card.classList.add('is-pressed');
      card.setPointerCapture(event.pointerId);
    });
    const release = () => card.classList.remove('is-pressed');
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) card.addEventListener(type, release);
  }
}

const polls = [...document.querySelectorAll('.calculator-poll')];
if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    }
  }, { threshold: .25 });
  for (const poll of polls) {
    poll.classList.add('is-pending');
    observer.observe(poll);
  }
}

// Reuse the shared tab controller, with keyboard navigation for these galleries.
for (const tablist of document.querySelectorAll('.calculator-gallery [role="tablist"]')) {
  const tabs = [...tablist.querySelectorAll('[role="tab"]')];
  const syncTabStops = () => {
    for (const tab of tabs) tab.tabIndex = tab.getAttribute('aria-selected') === 'true' ? 0 : -1;
  };
  syncTabStops();
  new MutationObserver(syncTabStops).observe(tablist, {
    subtree: true, attributes: true, attributeFilter: ['aria-selected'],
  });
  tablist.addEventListener('keydown', (event) => {
    const index = tabs.indexOf(document.activeElement);
    if (index < 0 || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    event.stopPropagation();
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1
      : (index + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
    tabs[next].click();
    tabs[next].focus();
  });
}
