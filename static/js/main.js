/* Public homepage interactions. No external runtime dependencies. */
(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const clock = $('#local-clock');
  const year = $('#year');
  const menuButton = $('.menu-toggle');
  const nav = $('#navigation');
  const randomButton = $('#random-button');
  const randomThought = $('#random-thought');
  const randomCard = $('#random-card');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (year) year.textContent = String(new Date().getFullYear());

  // Always Monterrey time, wherever the visitor is.
  const updateClock = () => {
    if (!clock) return;
    clock.textContent = new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false, timeZone: 'America/Monterrey'
    }).format(new Date());
  };
  updateClock();
  window.setInterval(updateClock, 1000);

  // Accessible mobile navigation with correct expanded state.
  menuButton?.addEventListener('click', () => {
    const open = menuButton.getAttribute('aria-expanded') === 'true';
    menuButton.setAttribute('aria-expanded', String(!open));
    nav?.classList.toggle('is-open', !open);
    const symbol = menuButton.querySelector('span');
    if (symbol) symbol.textContent = open ? '＋' : '−';
  });
  nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    nav.classList.remove('is-open');
    menuButton?.setAttribute('aria-expanded', 'false');
    const symbol = menuButton?.querySelector('span');
    if (symbol) symbol.textContent = '＋';
  }));

  const thoughts = [
    'You are allowed to make things just because they are fun.',
    'The internet used to feel like a place. Maybe it still can.',
    'A good song can make an ordinary Tuesday feel cinematic.',
    'Somewhere, someone is having the best day of their life and does not even know it yet.',
    'Not every interesting thing needs to become a side project.',
    'There are probably seven tabs open in somebody’s brain right now.',
    'Take the scenic route. Even when you are just browsing.',
    'The best bookmark is the one you actually visit again.',
    'Build something small. Make it weird. Put it on the internet.'
  ];
  let lastThought = -1;
  let tone = 0;
  randomButton?.addEventListener('click', () => {
    if (!randomThought) return;
    let next = Math.floor(Math.random() * thoughts.length);
    while (thoughts.length > 1 && next === lastThought) next = Math.floor(Math.random() * thoughts.length);
    lastThought = next;
    tone = (tone + 1) % 3;
    randomThought.classList.add('is-changing');
    window.setTimeout(() => {
      randomThought.textContent = thoughts[next];
      randomThought.classList.remove('is-changing');
      if (randomCard) randomCard.dataset.tone = String(tone);
    }, 150);
  });

  // Hero: the logo follows the pointer in layers; a click takes it apart and back.
  const mark = $('#hero-mark');
  mark?.addEventListener('click', () => {
    const open = mark.getAttribute('aria-pressed') !== 'true';
    mark.setAttribute('aria-pressed', String(open));
    mark.setAttribute('aria-label', open ? 'Armar el logo' : 'Desarmar el logo');
  });
  if (mark && !reducedMotion) {
    const hero = $('.hero');
    hero.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse') return;
      const box = hero.getBoundingClientRect();
      mark.style.setProperty('--px', ((event.clientX - box.left) / box.width - .5).toFixed(3));
      mark.style.setProperty('--py', ((event.clientY - box.top) / box.height - .5).toFixed(3));
    });
    hero.addEventListener('pointerleave', () => { mark.style.removeProperty('--px'); mark.style.removeProperty('--py'); });
  }

  // Record: pointing at an artist puts them on the sleeve and spins the disc.
  const record = $('#record');
  const nowPlaying = $('#now-playing');
  const sleeveText = nowPlaying?.textContent;
  document.querySelectorAll('.artist-row').forEach(row => {
    const play = () => { nowPlaying.textContent = row.querySelector('strong').textContent; record.classList.add('is-playing'); };
    const stop = () => { nowPlaying.textContent = sleeveText; record.classList.remove('is-playing'); };
    row.addEventListener('pointerenter', play);
    row.addEventListener('focus', play);
    row.addEventListener('pointerleave', stop);
    row.addEventListener('blur', stop);
  });

  // Slabs: columns of angled bars, like the ones in the logo, stacked at random.
  const slabs = $('#slabs');
  const drawSlabs = () => {
    const svg = slabs.querySelector('svg');
    const colors = ['#EEE7E0', '#EEE7E0', '#EEE7E0', '#4A4A4F', '#4A4A4F', '#F7355D', '#229496', 'none'];
    const width = 50, gap = 8, rise = 24;
    svg.replaceChildren();
    for (let column = 0; column < 7; column += 1) {
      const x = column * (width + gap);
      const [left, right] = column % 2 ? [rise, 0] : [0, rise];
      let y = -60 + Math.random() * 40;
      while (y < 400) {
        const height = 22 + Math.random() ** 2 * 170;
        const slab = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        slab.setAttribute('d', `M${x} ${y + left}L${x + width} ${y + right}V${y + right + height}L${x} ${y + left + height}z`);
        slab.setAttribute('fill', colors[Math.floor(Math.random() * colors.length)]);
        slab.style.animationDelay = `${column * 35}ms`;
        svg.appendChild(slab);
        y += height + gap;
      }
    }
  };
  if (slabs) { drawSlabs(); slabs.addEventListener('click', drawSlabs); }
})();
