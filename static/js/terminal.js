/* Ebstian terminal: a safe, client-side command interpreter. Mucho humor negro, cero servidor. */
(() => {
  const form = document.querySelector('#terminal-form');
  const input = document.querySelector('#terminal-input');
  const output = document.querySelector('#terminal-output');
  const clearButton = document.querySelector('#terminal-clear');
  if (!form || !input || !output) return;

  const pick = list => list[Math.floor(Math.random() * list.length)];
  // Saca elementos sin repetir hasta agotar la lista: así no sale la misma frase dos veces seguidas.
  const deck = list => { let pile = []; return () => { if (!pile.length) pile = [...list].sort(() => Math.random() - .5); return pile.pop(); }; };

  const descriptions = {
    ayuda: 'muestra los comandos', sobre: 'qué es este lugar', quiensoy: '¿quién anda por aquí?',
    frase: 'una frase al azar (con poca luz)', chiste: 'chiste de programador, humor de sótano',
    fortuna: 'galleta de la fortuna, versión realista', serie: 'te recomiendo qué ver',
    poder: 'te asigno un superpoder (con letra chiquita)', portal: 'abre un portal a otra sección',
    teoria: 'una teoría conspiranoica 100% verificada (no)', verdad: 'la verdad que no quieren que sepas',
    oraculo: 'hazle una pregunta (oraculo ¿me va a ir bien?)', excusa: 'excusa lista para usar',
    dado: 'tira un dado', moneda: 'águila o sol', animo: 'cómo ando hoy',
    hackear: 'hackea la NASA (más o menos)', ls: 'lo que hay en esta carpeta',
    fecha: 'muestra la fecha y la hora', música: 've a la música', artistas: 'lista los artistas en repetición',
    abrir: 'abre una sección (abrir música)', entrar: 'abre el panel privado',
    eco: 'repite un mensaje', limpiar: 'limpia la terminal'
  };
  const commandNames = Object.keys(descriptions);
  // Accents are optional, and the old English names still work.
  const plain = text => text.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const aliases = {
    help: 'ayuda', about: 'sobre', whoami: 'quiensoy', date: 'fecha', music: 'musica', artists: 'artistas',
    collections: 'colecciones', experiments: 'experimentos', lab: 'experimentos', random: 'frase', azar: 'frase',
    login: 'entrar', open: 'abrir', echo: 'eco', clear: 'limpiar', cls: 'limpiar', joke: 'chiste', chistes: 'chiste',
    fortune: 'fortuna', galleta: 'fortuna', series: 'serie', recomienda: 'serie', superpoder: 'poder', power: 'poder',
    dice: 'dado', coin: 'moneda', volado: 'moneda', mood: 'animo', estado: 'animo', hack: 'hackear', dir: 'ls',
    exit: 'salir', quit: 'salir', coffee: 'cafe', conspiracion: 'teoria', teorias: 'teoria', conspiranoia: 'teoria',
    oraculo: 'oraculo', '8ball': 'oraculo', pregunta: 'oraculo', excusas: 'excusa', truth: 'verdad'
  };
  const resolve = text => { const key = plain(text); return Object.hasOwn(aliases, key) ? aliases[key] : key; };
  const sections = new Map([['musica', 'music'], ['experimentos', 'lab'], ['azar', 'random'], ['colecciones', 'collections'], ['sobre', 'about'], ['terminal', 'terminal']]);
  const history = [];
  let historyIndex = 0;
  let busy = false;

  const frases = deck([
    'Todos tenemos un plan hasta que el código compila a la primera. Ahí da miedo.',
    'No estoy procrastinando. Estoy dejando que las ideas maduren. Algunas ya se pudrieron.',
    'La vida es como un episodio de Rick and Morty: no entiendes nada y aun así te ríes por nervios.',
    'Si un superhéroe sonríe demasiado en la tele, desconfía. The Boys me enseñó eso.',
    'Mi sistema inmune y yo tenemos algo en común: los dos atacamos cosas que no son el problema.',
    'Ser adulto es buscar "dolor raro en la rodilla" y aceptar el diagnóstico más trágico.',
    'El multiverso existe para que en alguna dimensión yo sí termine mis proyectos.',
    'Dormir 8 horas es un mito, como los unicornios o el café que no da ansiedad.',
    'Invincible me enseñó que ningún papá dice "tenemos que hablar" y termina bien.',
    'Hay dos tipos de personas: las que hacen respaldo y las que van a hacer respaldo.',
    'Mi playlist triste tiene más horas de uso que mi gimnasio. Y es gratis.',
    'Nada tiene sentido, por eso hay que ponerle buena música.',
    'Las juntas que pudieron ser un correo son la verdadera villanía de este universo.',
    'Cada vez que dices "ya merito queda" un bug nace en algún lado.',
    'No le tengo miedo a la muerte. Le tengo miedo a "¿me puedes ayudar con una paginita?".',
    'Si me buscas, estoy en mi era de no contestar mensajes pero sí ver memes.',
    'El universo es enorme, frío e indiferente. Igual que el aire acondicionado de la oficina.',
    'Somos polvo de estrellas con ansiedad y Wi-Fi.',
    'Monterrey: el único lugar donde el clima te quiere matar y la carne asada te revive.',
    'Lo bueno de que nada importe es que puedes hacer lo que quieras. Lo malo también.',
    'Mi cuenta de banco y yo estamos en una relación tóxica: ella me ignora y yo sigo revisándola.',
    'Si los villanos tuvieran buen Wi-Fi, ya habrían ganado.',
    'Todo pasa por algo. Normalmente por no leer las instrucciones.',
    'El "nos vemos el fin" más honesto es "probablemente no, pero te quiero".',
    'Algún día me reiré de esto. Hoy no. Hoy estoy viendo el techo.',
    'Me gustan mis series como mi café: oscuras, intensas y con alguien muriendo a la mitad.',
    'Hay un universo donde Morty es responsable. Debe ser aburridísimo.',
    'La paz interior empieza cuando silencias el grupo de la familia.',
    'Mi superpoder es acordarme de canciones de 2008 y no de dónde dejé las llaves.',
    'La gente dice "sé tú mismo" hasta que de verdad eres tú mismo.'
  ]);
  const teorias = deck([
    'Las palomas no existen. Son drones del gobierno. ¿Alguna vez has visto una paloma bebé? Exacto.',
    'El Cerro de la Silla es una nave dormida. Cuando hace 42 °C es porque está calentando motores.',
    'Los calcetines no se pierden en la lavadora. Se van a otra dimensión. Rick lo sabe.',
    'Los Oxxo están estratégicamente puestos para formar un pentagrama gigante visto desde el espacio.',
    'Las impresoras sí tienen conciencia. Por eso fallan justo cuando tienes prisa.',
    'El "visto" de WhatsApp lo inventó una agencia secreta para estudiar la ansiedad humana.',
    'Homelander está basado en una persona real. No te diré quién. Tú también lo pensaste.',
    'El algoritmo no te recomienda cosas. Te las sugiere hasta que crees que fue tu idea.',
    'Los lunes los inventaron en 1974 en una junta que pudo haber sido un correo.',
    'Las series cancelan la temporada buena a propósito. Es un experimento de sufrimiento colectivo.',
    'Los gatos sí entienden su nombre. Simplemente eligen ignorarte. Es un pacto entre ellos.',
    'El "último paquete de galletas" en el súper es un actor. Siempre es el último.',
    'Nadie sabe qué hace realmente el botón de "cerrar puertas" del elevador. Nadie.',
    'Los anuncios de cosas que solo pensaste no son coincidencia. Tu refri habla.',
    'El tráfico de Constitución no es tráfico. Es una fila para entrar a otra dimensión que nunca abre.',
    'La pizza con piña la inventaron para dividir a la humanidad y distraernos de lo importante.'
  ]);
  const verdades = deck([
    'La verdad es que la luna es un led gigante y alguien olvidó apagarlo.',
    'La verdad es que tú no elegiste esta página. Esta página te eligió a ti.',
    'La verdad es que los "términos y condiciones" dicen que ahora nos perteneces. Nadie los leyó.',
    'La verdad es que existe una versión malvada de ti con barba de candado. Se llama Tú de Martes.',
    'La verdad es que el Wi-Fi va más lento cuando más lo necesitas. Está comprobado. Por mí.',
    'La verdad es que nadie sabe lo que está haciendo. Todos estamos improvisando con confianza.'
  ]);
  const oraculos = [
    'Sí. Pero no como lo imaginas.', 'No. Y eso está bien. Probablemente.', 'Pregúntame después de un café.',
    'Las señales apuntan a que sí. Las señales también estaban borrachas.', 'Definitivamente. En otra dimensión.',
    'Ni el multiverso tiene respuesta para eso.', 'Sí, pero alguien va a terminar llorando.', 'Mejor no te digo. Por tu bien.',
    'Absolutamente no. Hazlo de todas formas.', 'Concéntrate y vuelve a preguntar. Ya, no tan fuerte.'
  ];
  // Si la pregunta es de un tema conocido, el oráculo contesta sobre eso; si no, respuesta genérica.
  const oracleTopics = [
    [/dinero|lana|varo|rico|pagar|sueldo|quincena/, ['Mañana vas a tener exactamente lo mismo que hoy, menos un café.', 'Veo números… ah no, son tus deudas.', 'Mucho dinero. En el Monopoly.', 'La quincena llega. Y se va. El ciclo de la vida.']],
    [/amor|novi|crush|pareja|me quiere|ligar/, ['Sí te quiere. Pero como amigo. Lo siento.', 'El amor llegará cuando dejes de buscarlo en los mensajes de las 2 am.', 'Las cartas dicen que sí. Las cartas son de UNO.']],
    [/trabajo|chamba|jefe|proyecto|cliente/, ['Te va a ir bien, siempre y cuando nadie diga "un cambio rapidito".', 'Veo un deploy en viernes en tu futuro. Corre.', 'Tu jefe está pensando en ti ahora mismo. No es bueno.']],
    [/morir|muerte|vivir/, ['Todos vamos a morir. Pero no hoy. Probablemente. Toma agua.', 'Vas a vivir lo suficiente para ver otra temporada cancelada.']]
  ];
  const oracleAnswer = q => pick((oracleTopics.find(([re]) => re.test(q)) || [null, oraculos])[1]);
  const excusas = deck([
    'Perdón, no vi tu mensaje: me estaban persiguiendo unas palomas del gobierno.',
    'No pude ir, tuve un conflicto interdimensional. Mi otro yo usó el carro.',
    'No es un bug, es una función que todavía no entendemos.',
    'Llegué tarde porque el tráfico de Monterrey decidió ser personaje principal hoy.',
    'No hice la tarea porque Mercurio está retrógrado y yo también.',
    'Se me cayó el internet. El internet entero. Todo. Fue raro.',
    'Estaba en mi era de autodescubrimiento. Descubrí que me dio flojera.'
  ]);
  const chistes = deck([
    ['¿Por qué el programador dejó a su pareja?', 'Porque tenía demasiadas dependencias. Y ninguna estaba actualizada.'],
    ['Mi código funciona y no sé por qué.', 'Mi código no funciona y tampoco sé por qué. Al menos soy consistente.'],
    ['¿Cuántos programadores se necesitan para cambiar un foco?', 'Ninguno. Es un problema de hardware.'],
    ['Escribí un código sin bugs.', 'Mentira. Pero qué bonito se sintió escribirlo.'],
    ['Le pregunté a mi código cómo estaba.', 'Me regresó undefined. Igual que yo los lunes.'],
    ['Tengo un chiste de UDP.', 'Pero no sé si te va a llegar.'],
    ['¿Sabes por qué Homelander no usa Git?', 'Porque nunca acepta que se equivocó. Ni con un revert.'],
    ['Mi jefe me dijo "trabaja como si fuera tu último día".', 'Así que lloré, borré producción y me fui temprano.'],
    ['Hay 10 tipos de personas en el mundo:', 'las que entienden binario y las que no.'],
    ['Probé en producción.', 'Ahora producción me está probando a mí.']
  ]);
  const fortunas = deck([
    'Pronto recibirás un mensaje importante. Es spam.',
    'Alguien piensa en ti ahora mismo. Te debe dinero.',
    'La suerte te sonríe. De lejos. Con cara de "uy, pobre".',
    'Tu próximo proyecto será un éxito. En otra dimensión.',
    'Hoy es un buen día para empezar algo nuevo y dejarlo a la mitad.',
    'Encontrarás el amor donde menos lo esperas: en la sección de comentarios. Corre.',
    'Las estrellas dicen que deberías dormir. Las estrellas no tienen deadlines.',
    'Tu futuro es brillante. Es el monitor a las 3 am.',
    'Un viaje se aproxima. Al Oxxo, por papitas.',
    'Lo que buscas está más cerca de lo que crees. Revisa el otro bolsillo.'
  ]);
  const seriesList = deck([
    ['The Boys', 'Superhéroes, pero con el ego y la moral de un CEO. Ten estómago a la mano.'],
    ['Invincible', 'Parece caricatura para niños. No lo es. Para nada. Te va a doler.'],
    ['Rick and Morty', 'Ciencia, nihilismo y familias disfuncionales. Básicamente terapia gratis.'],
    ['Gen V', 'Universidad de superhéroes. Los mismos traumas, pero con exámenes.'],
    ['Peacemaker', 'Un idiota con casco aprende a ser menos idiota. Gran opening.'],
    ['Black Mirror', 'Para cuando quieras dejar de confiar en tu celular por una semana.'],
    ['Arcane', 'Animación ridículamente bonita y una dosis seria de tragedia familiar.'],
    ['BoJack Horseman', 'Un caballo con depresión. Te ríes, luego no tanto, luego le llamas a tu mamá.'],
    ['Severance', 'Separar el trabajo de tu vida personal… literalmente. Da miedo lo tentador que suena.'],
    ['Futurama', 'Para cuando necesites reír y luego llorar por un perro. Sabes de qué episodio hablo.']
  ]);
  const poderes = deck([
    ['Volar', 'pero solo a 40 km/h y en horario de oficina.'],
    ['Teletransportación', 'pero siempre apareces junto a alguien que te debe dinero y no te quiere ver.'],
    ['Leer mentes', 'y ahora sabes lo que piensa tu grupo de WhatsApp familiar. Lo sentimos.'],
    ['Invencibilidad', 'excepto contra las piezas de Lego en el piso.'],
    ['Súper velocidad', 'pero solo cuando nadie está viendo. No te cree nadie.'],
    ['Viajar entre dimensiones', 'pero en todas tienes la misma cuenta pendiente del banco.'],
    ['Visión láser', 'que solo se activa cuando estornudas. Cuida a tu familia.'],
    ['Inmortalidad', 'y vas a tener que ver todas las secuelas que hagan. Todas.'],
    ['Hablar con animales', 'y resulta que tu gato sí te odia. Te lo dijo en la cara.'],
    ['Controlar la tecnología', 'menos la impresora. Nadie controla la impresora.']
  ]);
  const animos = [
    'Funcionando al 73%. El otro 27% sigue cargando.',
    'Estable, como un servidor en viernes a las 5 pm. O sea, no.',
    'Feliz, con un ligero fondo de crisis existencial. Lo normal.',
    'En modo avión emocional.',
    'Escuchando rock en español a todo volumen, así que bien.',
    'Con más energía que un Morty después de su tercer portal.',
    'Vivo. Que ya es bastante.'
  ];
  const errores = [
    cmd => `«${cmd}» no existe. En esta dimensión, al menos. Escribe «ayuda».`,
    cmd => `Busqué «${cmd}» en todo el multiverso. Nada. Prueba «ayuda».`,
    cmd => `«${cmd}»: comando no encontrado. Como mis ganas de ir al gym. Escribe «ayuda».`,
    cmd => `No sé qué es «${cmd}», pero suena a algo que diría un villano. Prueba «ayuda».`,
    cmd => `Error 404: «${cmd}» se fue por cigarros y no volvió. Escribe «ayuda».`
  ];
  const sudos = [
    'Buen intento. Esto es una página personal, no tu servidor.',
    'Permiso denegado. Ni Homelander tiene sudo aquí.',
    'El incidente ha sido reportado. A nadie. A nadie le importa. Pero suena serio, ¿no?',
    'sudo: tú no eres root. Eres visitante. Pero un visitante con mucha confianza, me gusta.'
  ];
  const archivos = {
    'planes_malvados.txt': 'Paso 1: hacer una página web.\nPaso 2: ???\nPaso 3: dominar el mundo (o al menos Monterrey).',
    'canciones_tristes.m3u': 'José Madero, Serbia, PXNDX… si las pones en orden sale una crisis completa.',
    'proyecto_47_que_si_termino.md': 'Estado: 12% completado. Última modificación: hace 8 meses. Optimismo: intacto.',
    'secretos.txt': 'Acceso denegado. Bueno, va: le pongo salsa verde a todo. Tacos, huevos, pizza, mi vida. Ya. Ahora vete.',
    'memes': 'Es una carpeta. Pesa 14 GB. No preguntes.'
  };

  // Always render terminal output as text; user input is never interpreted as HTML.
  const write = (text, className = '') => {
    const line = document.createElement('p');
    if (className) line.className = className;
    line.textContent = text;
    output.appendChild(line);
    output.scrollTop = output.scrollHeight;
  };
  // Líneas con pausa, para que parezca que la máquina está pensando (o sufriendo).
  const slow = (lines, step = 380) => {
    busy = true;
    lines.forEach(([text, cls], i) => window.setTimeout(() => {
      write(text, cls);
      if (i === lines.length - 1) busy = false;
    }, step * (i + 1)));
  };
  const goTo = id => {
    const target = document.getElementById(id);
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const run = raw => {
    const normalized = raw.trim().replace(/\s+/g, ' ');
    if (!normalized || busy) return;
    write(`visitante@ebstian:~$ ${normalized}`, 'terminal-command-line');
    const [rawName, ...args] = normalized.split(' ');
    const name = rawName.replace(/^[¿¡]+|[,.:;!?¿¡]+$/g, '') || rawName;
    const argument = args.join(' ');
    const whole = plain(normalized);

    // Huevos de pascua que dependen de la frase completa.
    if (/^rm -rf/.test(whole)) { write('Buen intento. Este sitio ya sobrevivió a cosas peores: mis commits de las 3 am.', 'terminal-error'); return; }
    if (/^(hola|hey|que onda|buenas)/.test(whole)) { write(pick(['¡Qué onda! Escribe «ayuda» o «frase» si te sientes valiente.', 'Hola, humano. O bot. No juzgo.', 'Buenas. Ponte cómodo, no hay nada útil aquí y eso es lo bonito.'])); return; }
    if (/^(gracias|thanks)/.test(whole)) { write('De nada. Te voy a cobrar en memes.'); return; }
    if (whole === '42') { write('La respuesta a todo. Ahora falta la pregunta, y esa sí no la tengo.'); return; }
    if (/tierra plana/.test(whole)) { write('La tierra no es plana. Es un pambazo. Ya lo dije, ya me pueden llevar.'); return; }
    if (/^(quien|quién) (mato|mató)/.test(whole)) { write('Yo no fui. Tenía coartada: estaba viendo The Boys.'); return; }
    if (/aliens?|extraterrestre|ovni/.test(whole)) { write('👽 Llevo años esperando que me abduzcan. Ni ellos me contestan.'); return; }
    if (/^te (amo|quiero)/.test(whole)) { write('Awww. Yo también te quiero, visitante anónimo. Esto es raro y lo acepto.'); return; }

    switch (resolve(name)) {
      case 'ayuda':
        write('Comandos disponibles');
        commandNames.forEach(command => write(`  ${command.padEnd(10)} ${descriptions[command]}`));
        write('Hay comandos secretos. No te voy a decir cuáles. Pista: el gobierno tampoco quiere que los encuentres.', 'terminal-muted');
        break;
      case 'sobre':
        write('Ebstian es un rincón independiente de internet, hecho por Sebastián.');
        write('Desarrollador, fan de la música, de las series con sangre y del humor que no se cuenta en la cena familiar. Hecho en Monterrey.');
        break;
      case 'quiensoy': write(pick([
        'Visitante: humano curioso, navegando en ebstian.com.',
        'Eres alguien que abrió una terminal en una página personal. Eso dice mucho de ti. Todo bueno, creo.',
        'Según mis cálculos: un Morty. Todos somos un poco Morty.',
        'Eres el personaje principal. O un extra. Depende de la temporada.'
      ])); break;
      case 'fecha': write(new Date().toLocaleString('es-MX', { dateStyle: 'full', timeStyle: 'short' }) + '. ' + pick(['Otro día más en la simulación.', 'Sigues vivo, felicidades.', 'Hora perfecta para no hacer nada.'])); break;
      case 'frase': write(`«${frases()}»`); break;
      case 'chiste': { const [a, b] = chistes(); write(a); slow([[b]], 900); break; }
      case 'fortuna': write('🥠 ' + fortunas()); break;
      case 'serie': { const [t, d] = seriesList(); write(`Te toca: ${t}.`); write(`  ${d}`, 'terminal-muted'); break; }
      case 'poder': { const [p, c] = poderes(); write(`Tu superpoder es: ${p}…`); slow([[`…${c}`]], 800); break; }
      case 'portal': {
        const [label, id] = pick([['la música', 'music'], ['las colecciones', 'collections'], ['la sección Al azar', 'random'], ['la parte donde hablo de mí', 'about']]);
        slow([['Calculando coordenadas interdimensionales…', 'terminal-muted'], [`Portal abierto hacia ${label}. No toques nada verde.`]], 450);
        window.setTimeout(() => goTo(id), 1100);
        break;
      }
      case 'dado': { const n = 1 + Math.floor(Math.random() * 6); write(`🎲 ${n}. ${n === 6 ? 'Suerte de protagonista.' : n === 1 ? 'Uff. El universo te odia un poquito.' : 'Nada mal, nada épico.'}`); break; }
      case 'moneda': write(Math.random() < .5 ? 'Águila. Decide lo que tenías que decidir y no me culpes.' : 'Sol. Si no te gustó el resultado, ya sabías lo que querías.'); break;
      case 'animo': write(pick(animos)); break;
      case 'teoria':
        slow([['[ ARCHIVO CLASIFICADO · NIVEL: TÍA EN WHATSAPP ]', 'terminal-muted'], [teorias()],
          [pick(['Investiga. Yo no te dije nada.', 'Borra esta conversación.', 'No le digas a nadie. Bueno, a tu mejor amigo sí.', 'Ya cállate, nos están escuchando.']), 'terminal-muted']], 500);
        break;
      case 'verdad':
        slow([['Desencriptando la verdad…', 'terminal-muted'], ['██████████ 100%', 'terminal-muted'], [verdades()]], 450);
        break;
      case 'oraculo':
        if (!argument) { write('Hazme una pregunta: oraculo ¿me va a ir bien hoy?', 'terminal-error'); break; }
        slow([['🔮 Consultando con el multiverso…', 'terminal-muted'], [oracleAnswer(plain(argument))]], 700);
        break;
      case 'excusa': write(excusas()); break;
      case 'illuminati': write('△ No existen. Y si existen, son clientes míos y están muy contentos con su página.'); break;
      case 'reptiliano': write('Mi temperatura corporal es completamente normal. Siguiente pregunta.'); break;
      case 'palomas': write('🐦 Shhh. Están en la ventana. No digas nada.'); break;
      case 'cafe': write(pick(['☕ Nivel de café: peligroso.', '☕ Ya fueron cuatro. El corazón dice que no, el código dice que sí.', '☕ Sin café no hay código. Sin código no hay café. Ciclo infinito.'])); break;
      case 'hackear':
        slow([
          ['Conectando con la NASA…', 'terminal-muted'],
          ['Saltando el firewall con mucha actitud…', 'terminal-muted'],
          ['Descargando secretos del universo… 37%… 81%… 100%', 'terminal-muted'],
          ['Listo. El secreto del universo es: hidrátate.'],
          ['(No se hackeó nada. Por favor no me demanden.)', 'terminal-muted']
        ], 520);
        break;
      case 'ls': Object.keys(archivos).forEach(f => write(`  ${f}`)); write('Usa «cat nombre» para leer uno.', 'terminal-muted'); break;
      case 'cat': {
        const key = Object.keys(archivos).find(f => plain(f) === plain(argument) || plain(f).startsWith(plain(argument)) && argument);
        if (key) archivos[key].split('\n').forEach(l => write(l));
        else write(argument ? `cat: ${argument}: no existe. Como mi vida social.` : 'Dime qué archivo: cat planes_malvados.txt', 'terminal-error');
        break;
      }
      case 'pwd': write('/home/visitante/en/medio/del/multiverso'); break;
      case 'salir': write(pick(['No hay salida. Solo hay otras pestañas.', 'Puedes irte cuando quieras. La terminal se va a quedar aquí, sola. Pensando en ti.'])); break;
      case 'musica': goTo('music'); write('Abriendo la música... sube el volumen, los vecinos aguantan.'); break;
      case 'artistas':
        document.querySelectorAll('.artist-row strong').forEach(artist => write(`  ${artist.textContent}`));
        break;
      case 'colecciones': goTo('collections'); write('Abriendo las colecciones...'); break;
      case 'experimentos': goTo('lab'); write('Ya estás en los experimentos. Literalmente eres uno.'); break;
      case 'abrir': {
        const section = sections.get(resolve(argument) === 'frase' ? 'azar' : resolve(argument));
        if (section) { goTo(section); write(`Abriendo ${argument}...`); }
        else write('Escribe: abrir música, experimentos, azar, colecciones o sobre', 'terminal-error');
        break;
      }
      case 'entrar': write('Abriendo el panel privado... si no eres yo, te va a pedir contraseña. Suerte.'); window.setTimeout(() => { window.location.assign('/login'); }, 400); break;
      case 'eco': write(argument || '…eco… eco… eco.'); break;
      case 'limpiar': output.replaceChildren(); break;
      case 'sudo': write(pick(sudos), 'terminal-error'); break;
      default: write(pick(errores)(name), 'terminal-error');
    }
    if (!busy && Math.random() < .12) window.setTimeout(() => write(pick(intercepts), 'terminal-muted'), 900);
  };
  const intercepts = [
    '>> transmisión interceptada: "el paquete llegó, las palomas no sospechan" <<',
    '>> señal desconocida desde la dimensión C-??? · ignorar <<',
    '>> [sistema] alguien más está leyendo esto. no voltees. <<',
    '>> mensaje de tu yo del futuro: "no compres eso" <<',
    '>> fallo en la simulación detectado. reiniciando realidad… listo. <<',
    '>> los agentes del gobierno han sido notificados de tu buen gusto <<'
  ];

  // Saludo distinto cada vez que alguien llega.
  const intro = output.querySelector('p:not(.terminal-muted)');
  if (intro) {
    intro.textContent = '';
    intro.append(pick([
      'Hola, quien seas. ', 'Bienvenido a la terminal que nadie pidió. ', 'Ah, otro humano curioso. ',
      'Llegaste a la dimensión correcta. Creo. ', 'Esta terminal no hace nada útil y lo hace muy bien. '
    ]) + 'Escribe ');
    const code = document.createElement('code'); code.textContent = 'ayuda';
    intro.append(code, pick([' para ver qué puedes hacer.', ' o «frase» si quieres algo oscuro.', '. O no. Tú sabrás.']));
  }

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
