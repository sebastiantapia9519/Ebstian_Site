/* Ebstian terminal: a safe, client-side command interpreter. */
(() => {
  const form = document.querySelector('#terminal-form');
  const input = document.querySelector('#terminal-input');
  const output = document.querySelector('#terminal-output');
  const clearButton = document.querySelector('#terminal-clear');
  if (!form || !input || !output) return;

  const descriptions = {
    ayuda: 'muestra los comandos', sobre: 'qué es este lugar', quiensoy: '¿quién anda por aquí?',
    fecha: 'muestra la fecha y la hora', música: 've a la música', artistas: 'lista los artistas en repetición',
    colecciones: 've a las colecciones', experimentos: 've a los experimentos', azar: 'saca una frase al azar',
    entrar: 'abre el panel privado', abrir: 'abre una sección (abrir música)',
    eco: 'repite un mensaje', limpiar: 'limpia la terminal'
  };
  const commandNames = Object.keys(descriptions);
  // Accents are optional, and the old English names still work.
  const plain = text => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const aliases = {
    help: 'ayuda', about: 'sobre', whoami: 'quiensoy', date: 'fecha', music: 'musica', artists: 'artistas',
    collections: 'colecciones', experiments: 'experimentos', lab: 'experimentos', random: 'azar',
    login: 'entrar', open: 'abrir', echo: 'eco', clear: 'limpiar'
  };
  const resolve = text => { const key = plain(text); return Object.hasOwn(aliases, key) ? aliases[key] : key; };
  const sections = new Map([['musica', 'music'], ['experimentos', 'lab'], ['azar', 'random'], ['colecciones', 'collections'], ['sobre', 'about'], ['terminal', 'terminal']]);
  const history = [];
  let historyIndex = 0;

  // Always render terminal output as text; user input is never interpreted as HTML.
  const write = (text, className = '') => {
    const line = document.createElement('p');
    if (className) line.className = className;
    line.textContent = text;
    output.appendChild(line);
    output.scrollTop = output.scrollHeight;
  };
  const goTo = id => {
    const target = document.getElementById(id);
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const run = raw => {
    const normalized = raw.trim().replace(/\s+/g, ' ');
    if (!normalized) return;
    write(`visitante@ebstian:~$ ${normalized}`, 'terminal-command-line');
    const [name, ...args] = normalized.split(' ');
    const argument = args.join(' ');
    switch (resolve(name)) {
      case 'ayuda':
        write('Comandos disponibles');
        commandNames.forEach(command => write(`  ${command.padEnd(14)} ${descriptions[command]}`));
        write('Prueba con «abrir música» o «abrir azar».');
        break;
      case 'sobre':
        write('Ebstian es un rincón independiente de internet, hecho por Sebastián.');
        write('Desarrollador, fan de la música y humano curioso. Hecho en Monterrey.');
        break;
      case 'quiensoy': write('Visitante: humano curioso, navegando en ebstian.com.'); break;
      case 'fecha': write(new Date().toLocaleString('es-MX', { dateStyle: 'full', timeStyle: 'short' })); break;
      case 'musica': goTo('music'); write('Abriendo la música...'); break;
      case 'artistas':
        document.querySelectorAll('.artist-row strong').forEach(artist => write(`  ${artist.textContent}`));
        break;
      case 'colecciones': goTo('collections'); write('Abriendo las colecciones...'); break;
      case 'experimentos': goTo('lab'); write('Ya estás en los experimentos.'); break;
      case 'azar': goTo('random'); document.querySelector('#random-button')?.click(); write('Tu frase está en la sección Al azar.'); break;
      case 'abrir': {
        const section = sections.get(resolve(argument));
        if (section) { goTo(section); write(`Abriendo ${argument}...`); }
        else write('Escribe: abrir música, experimentos, azar, colecciones o sobre', 'terminal-error');
        break;
      }
      case 'entrar': write('Abriendo el panel privado...'); window.setTimeout(() => { window.location.assign('/login'); }, 220); break;
      case 'eco': write(argument); break;
      case 'limpiar': output.replaceChildren(); break;
      case 'sudo': write('Buen intento. Esto es una página personal, no tu servidor.'); break;
      default: write(`No existe el comando «${name}». Escribe «ayuda» para ver los disponibles.`, 'terminal-error');
    }
  };

  form.addEventListener('submit', event => {
    event.preventDefault();
    const value = input.value;
    if (value.trim()) { history.push(value); historyIndex = history.length; }
    input.value = '';
    run(value);
  });
  input.addEventListener('keydown', event => {
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (historyIndex > 0) input.value = history[--historyIndex];
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (historyIndex < history.length - 1) input.value = history[++historyIndex];
      else { historyIndex = history.length; input.value = ''; }
    } else if (event.key === 'Tab') {
      event.preventDefault();
      const prefix = plain(input.value.trim());
      const matches = commandNames.filter(command => plain(command).startsWith(prefix));
      if (matches.length === 1) input.value = matches[0];
      else if (matches.length > 1) write(matches.join('   '));
    }
  });
  clearButton?.addEventListener('click', () => { output.replaceChildren(); input.focus(); });
  document.querySelectorAll('[data-command]').forEach(button => button.addEventListener('click', () => {
    run(button.dataset.command || ''); input.focus();
  }));
})();
