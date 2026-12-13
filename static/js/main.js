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
    'Nada tiene sentido, por eso hay que ponerle buena música.',
    'Se vale hacer cosas solo porque son divertidas. Y también porque son raras.',
    'Una buena canción hace que un martes cualquiera parezca de película. Una de Tarantino, pero película.',
    'Si un superhéroe sonríe demasiado en la tele, desconfía.',
    'En alguna dimensión ya terminé todos mis proyectos. En esta, no.',
    'Las palomas no tienen crías visibles. Solo digo.',
    'Ser adulto es buscar "dolor raro en la rodilla" y aceptar el peor diagnóstico.',
    'Somos polvo de estrellas con ansiedad y Wi-Fi.',
    'Ningún papá que dice "tenemos que hablar" trae buenas noticias. Invincible lo sabe.',
    'Dormir 8 horas es un mito, como el café que no da ansiedad.',
    'Mi playlist triste tiene más horas de uso que mi gimnasio.',
    'El universo es enorme, frío e indiferente. Igual que el aire acondicionado de la oficina.',
    'Haz algo pequeño. Que sea raro. Súbelo a internet.',
    'Todo pasa por algo. Normalmente por no leer las instrucciones.'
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
  // Sonido al armar: cada columna "cae" con un golpecito de madera, afinado al azar en una escala menor.
  // Se genera en el navegador (sin archivos) y solo suena cuando alguien hace clic.
  let audio;
  const SCALE = [0, 3, 5, 7, 10, 12, 15];  // pentatónica menor: cualquier combinación suena bien
  const tok = (ctx, when, freq, gain) => {
    const osc = ctx.createOscillator(), env = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq * 1.6, when);
    osc.frequency.exponentialRampToValueAtTime(freq, when + 0.03);
    env.gain.setValueAtTime(0.0001, when);
    env.gain.exponentialRampToValueAtTime(gain, when + 0.005);
    env.gain.exponentialRampToValueAtTime(0.0001, when + 0.22);
    osc.connect(env).connect(ctx.destination);
    osc.start(when); osc.stop(when + 0.25);
    // un poquito de ruido para que suene a bloque y no a teclado de juguete
    const noise = ctx.createBufferSource(), buf = ctx.createBuffer(1, ctx.sampleRate * 0.03, ctx.sampleRate), data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    const band = ctx.createBiquadFilter(), ng = ctx.createGain();
    band.type = 'bandpass'; band.frequency.value = freq * 3; band.Q.value = 2;
    ng.gain.value = gain * 0.6;
    noise.buffer = buf; noise.connect(band).connect(ng).connect(ctx.destination);
    noise.start(when);
  };
  const playSlabs = () => {
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === 'suspended') audio.resume();
      const base = 196 * 2 ** (Math.floor(Math.random() * 5) / 12);  // tonalidad distinta cada vez
      const now = audio.currentTime + 0.12;
      for (let column = 0; column < 7; column += 1) {
        const note = SCALE[Math.floor(Math.random() * SCALE.length)];
        tok(audio, now + column * 0.035 + Math.random() * 0.01, base * 2 ** (note / 12), 0.16);
      }
      // el golpe final, más grave, cuando cae la última columna
      tok(audio, now + 7 * 0.035 + 0.06, base / 2, 0.22);
    } catch { /* sin audio no pasa nada: los bloques se arman igual */ }
  };
  if (slabs) { drawSlabs(); slabs.addEventListener('click', () => { drawSlabs(); playSlabs(); }); }
})();
