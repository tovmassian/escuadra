// The Español catalog (#145), typed against ./en.ts: same keys, same order,
// same parameters. Drafted by Claude; a native speaker reviews it before it
// merges (#145).
// Escuadra and a la escuadra come from ./names and are never translated.
//
// UI copy in neutral Spanish, for Spain and Latin America alike: the player is
// "tú", and "teléfono", never "móvil" or "celular". Where the regions differ,
// Spain's form wins, as most players are there: "plantilla", not "plantel";
// CLDR's Spain country names (Arabia Saudí, Rumanía). Every
// question and exclamation opens with ¿ or ¡. A team's name sits before a
// colon or alone, never after "de", "del", "el" or "la": the data gives no
// gender or article ("del Real Madrid").
import type { ClockParts } from '@/lib/duration';
import type { CalendarDate, Messages } from './en';
import { A_LA_ESCUADRA, ESCUADRA } from './names';

// Three letters each: "sep", as Latin America writes it, not Spain's CLDR "sept".
const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const MONTHS_LONG = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
];

/** "1 minuto", "2 segundos". */
function unit(n: number, one: string, many: string): string {
  return `${n} ${n === 1 ? one : many}`;
}

const PHOTO_CREDITS = 'Créditos de las fotos';
// Feminine: it is the photo that is cropped.
const CROPPED = 'recortada';
const USAGE_STATISTICS = 'Estadísticas de uso';

export const es: Messages = {
  common: {
    level: (level: number) => `Nivel ${level}`,
    back: 'Volver',
    close: 'Cerrar',
    scoreSpoken: (correct: number, attempted: number) => `Puntuación: ${correct} de ${attempted}`,
    outdated: 'Desfasado',
    timeSpoken: ({ hours, minutes, seconds }: ClockParts) =>
      [
        hours > 0 ? unit(hours, 'hora', 'horas') : null,
        hours > 0 || minutes > 0 ? unit(minutes, 'minuto', 'minutos') : null,
        unit(seconds, 'segundo', 'segundos'),
      ]
        .filter((part) => part !== null)
        .reduce((all, part, index, parts) =>
          index === parts.length - 1 ? `${all} y ${part}` : `${all}, ${part}`,
        ),
  },
  home: {
    // "Ajustes", as iOS and Spain's Android name the screen; Latin America's
    // Android says "Configuración".
    settings: 'Ajustes',
    // "Récord" for the best score, here, on the ladder pill and in the picker.
    continueMeta: (level: number, best: number | undefined, total: number) =>
      best === undefined ? `NIVEL ${level}` : `NIVEL ${level} · RÉCORD ${best}/${total}`,
    // "MODO EXAMEN · RÉCORD 27/27" is 26 chars against 24.
    continueExam: (best: number | undefined, total: number | undefined) =>
      best === undefined || total === undefined ? 'EXAMEN' : `EXAMEN · RÉCORD ${best}/${total}`,
    startTraining: 'Entrenar',
    headline: 'Conoce cada dorsal.',
    continueTeam: (team: string) => `Seguir con ${team}`,
    allTeams: 'Todos los equipos',
    starHint: 'Marca un equipo con la estrella y te esperará aquí.',
  },
  tips: {
    // "Cómo jugar", as game menus say; About's stored list names the tips
    // ("consejos") the same way.
    kicker: (step: number, count: number) => `Cómo jugar · ${step}/${count}`,
    kickerLevel: (level: number) => `Cómo jugar · Nivel ${level}`,
    spoken: (step: number, count: number) => `Cómo jugar, consejo ${step} de ${count}`,
    spokenLevel: (level: number) => `Cómo jugar, nivel ${level}`,
    kickerExam: 'Cómo jugar · Modo examen',
    spokenExam: 'Cómo jugar, modo examen',
    next: 'Siguiente',
    gotIt: 'Entendido',
    // "Omitir consejos" is 15 chars against 14; Siguiente already moves one tip on.
    skip: 'Omitir',
    picker: {
      switch: {
        heading: 'Clubes o selecciones',
        body: 'Cambia aquí y luego filtra por liga o por confederación.',
      },
      pick: {
        heading: 'Elige un equipo',
        body: 'Toca un equipo para ver sus niveles y empezar.',
      },
    },
    difficulty: {
      start: {
        heading: 'Empieza aquí',
        body: 'Ves un dorsal y algunas pistas, y eliges el nombre. Consigue 8/10 para desbloquear el nivel 2.',
      },
      star: {
        heading: 'Hazlo tuyo',
        body: 'Marca un equipo con la estrella y te esperará en la pantalla principal de la app.',
      },
      study: {
        heading: 'O repasa antes',
        body: 'Recorre toda la plantilla y activa “Sin nombres” para ponerte a prueba.',
      },
    },
    study: {
      hide: {
        heading: 'Ponte a prueba',
        body: 'Activa “Sin nombres” y toca una tarjeta para ver si lo sabías.',
      },
      positions: {
        heading: 'Posición a posición',
        body: 'Aprende primero los porteros y luego la defensa, el centro del campo y la delantera.',
      },
    },
    question: {
      clues: {
        heading: 'Un dorsal y algunas pistas',
        body: 'El dorsal es la pregunta. La posición, la edad y el club te ayudan a encontrar al jugador.',
        bodyClub:
          'El dorsal es la pregunta. La posición, la edad y la nacionalidad te ayudan a encontrar al jugador.',
      },
      answer: {
        heading: 'Toca a quien lo lleva',
        body: 'Si aciertas, la ronda avanza sola. Si fallas, ves quién era y la ronda te espera.',
      },
      level2: {
        heading: 'Ahora en dos partes',
        body: 'Primero el nombre y luego la posición. Solo cuenta si aciertas las dos.',
      },
      level3: {
        heading: 'Tres partes',
        body: 'Nombre, posición y luego el club. Si el equipo es un club, la nacionalidad.',
      },
    },
    results: {
      missed: {
        heading: 'Los que te faltan',
        body: 'Cada fallo, con el jugador correcto y lo que elegiste. Desliza para verlos todos.',
      },
      again: {
        heading: 'Repite o repasa',
        body: 'Consigue 8/10 para desbloquear el siguiente nivel. Repite la ronda ya o repasa antes la plantilla.',
      },
      next: {
        heading: 'Al siguiente nivel',
        body: 'Juega el siguiente nivel o repasa antes la plantilla.',
      },
    },
    exam: {
      heading: 'Escribe y elige',
      body: 'Escribe 2 letras y elige de la lista. Verás los aciertos y los fallos al final.',
    },
  },
  languageSheet: {
    title: 'Idioma',
    // Under the title "Idioma": follow the phone. "Idioma del teléfono ·
    // Italiano" is 30 chars against 28.
    matchPhone: (name: string) => `Como el teléfono · ${name}`,
  },
  settings: {
    title: 'Ajustes',
    sections: {
      play: 'Juego',
      privacy: 'Privacidad',
      // The section holds only the Rate card: backing the app, not a help desk
      // ("Soporte", as the web pages' nav says).
      support: 'Apoyo',
      // "Info", as the About screen's title says.
      about: 'Info',
      yourData: 'Tus datos',
    },
    language: 'Idioma',
    languageSpoken: (name: string) => `Idioma: ${name}`,
    // "Aspecto", the iOS setting for light and dark.
    appearance: 'Aspecto',
    // "Como el teléfono" is 16 chars against 12. "Sistema", the system's own
    // setting, as other apps' theme pickers say.
    appearanceOptions: { system: 'Sistema', dark: 'Oscuro', light: 'Claro' },
    // "Vibración", the setting's name on iOS and Android in Spanish.
    vibration: 'Vibración',
    usageStatistics: USAGE_STATISTICS,
    // Feminine plural: the statistics.
    usageNote: 'Anónimas. En “Info” verás exactamente qué se envía.',
    rate: {
      title: `Valora ${ESCUADRA}`,
      // "Así": the title above says how.
      line: 'Así ayudas a otros aficionados a encontrarla.',
      button: 'Valorar',
    },
    aboutEscuadra: `Acerca de ${ESCUADRA}`,
    privacy: 'Privacidad',
    licences: 'Licencias',
    version: (version: string) => `Versión ${version}`,
    // Feminine: it is the version that is built in.
    builtIn: 'integrada',
  },
  examMode: {
    title: 'Modo examen',
    line: 'Toda la plantilla, solo con los dorsales.',
    notTaken: 'Aún sin hacer',
  },
  exam: {
    progressSpoken: (n: number, total: number) => `Jugador ${n} de ${total}`,
    placeholder: {
      name: 'Escribe un nombre',
      club: 'Escribe un club',
      nationality: 'Escribe una nacionalidad',
      position: 'Elige una posición abajo',
    },
    dontKnow: 'No lo sé',
    typeTwo: 'Escribe 2 letras',
    noMatch: {
      name: (query: string) => `Nadie de la plantilla coincide con “${query}”`,
      club: (query: string) => `Ningún club coincide con “${query}”`,
      nationality: (query: string) => `Ninguna nacionalidad coincide con “${query}”`,
    },
    noMatchHint: 'Revisa la ortografía o toca “No lo sé”.',
    suggestionsSpoken: (count: number) =>
      count === 0 ? 'Sin coincidencias' : count === 1 ? '1 coincidencia' : `${count} coincidencias`,
    leave: 'Salir del examen',
    flawlessVerdict: (team: string, season: string, count: number) =>
      `${team} · ${season}, modo examen. Los ${count}, solo con los dorsales.`,
    passedTitle: 'Examen aprobado',
    toPass: (target: string) => `Consigue ${target} para aprobar.`,
    stampFailed: 'Suspenso',
    stampPassed: 'Aprobado',
    stampExcellent: 'Sobresaliente',
    // "Acierto", as the round says after a right answer.
    rightCount: (count: number) =>
      count === 1 ? `ACIERTO · ${count} JUGADOR` : `ACIERTOS · ${count} JUGADORES`,
    // "tu respuesta: " would be 36 chars against 32 with a long club.
    you: (given: string) => `tú: ${given}`,
    partSpoken: {
      right: (slot: string, value: string) => `${slot}: ${value}, correcto`,
      wrong: (slot: string, right: string, given: string) =>
        `${slot}: ${right}, respondiste ${given}`,
      dontKnow: (slot: string, right: string) => `${slot}: ${right}, respondiste “No lo sé”`,
      notAsked: (slot: string, right: string) => `${slot}: ${right}, no se preguntó`,
    },
    retake: 'Repetir el examen',
  },
  reset: {
    clears: 'Se borra',
    keeps: 'Se conserva',
    team: {
      title: (team: string) => `¿Empezar ${team} de cero?`,
      line: (team: string) =>
        `${team} vuelve a estar sin jugar, como si nunca hubieras abierto el equipo.`,
      bestScores: 'Récords',
      // N for Nivel.
      levelScore: (level: number, score: number) => `N${level} ${score}`,
      examScore: (score: number) => `Examen ${score}`,
      keepsStar: 'Tu estrella, para que siga en “Tus equipos”.',
      confirm: 'Empezar de cero',
    },
    all: {
      row: 'Borrar todos los récords',
      note: 'Todos los equipos, sin jugar. Los ajustes se mantienen.',
      title: '¿Borrar todos los récords?',
      line: 'Todos los equipos vuelven a estar sin jugar. Las escaleras vuelven a empezar desde el nivel 1.',
      count: (scores: number, teams: number) =>
        `${scores} · ${teams} ${teams === 1 ? 'equipo' : 'equipos'}`,
      keepsLine: 'Tus equipos con estrella y todos los ajustes.',
      confirm: (count: number) => (count === 1 ? 'Borrar 1 récord' : `Borrar ${count} récords`),
    },
    app: {
      row: `Restablecer ${ESCUADRA}`,
      note: 'Todo como al abrir la app por primera vez.',
      title: `¿Restablecer ${ESCUADRA}?`,
      line: `Todo lo que ${ESCUADRA} guarda en este teléfono vuelve a estar como la primera vez que la abriste.`,
      scores: 'Récords y “Seguir con”',
      starred: 'Equipos con estrella',
      preferences: 'Idioma, aspecto, vibración, vista de plantilla',
      tips: 'Consejos de “Cómo jugar”, otra vez',
      photos: 'Fotos de jugadores en caché',
      keepsLine:
        'Tu elección sobre las estadísticas de uso. El identificador aleatorio que usan las estadísticas se sustituye por uno nuevo.',
    },
  },
  formats: {
    /** "21 ago 2026". */
    date: ({ day, month, year }: CalendarDate) => `${day} ${MONTHS[month - 1] ?? ''} ${year}`,
    /** "21 de agosto de 2026". */
    longDate: ({ day, month, year }: CalendarDate) =>
      `${day} de ${MONTHS_LONG[month - 1] ?? ''} de ${year}`,
  },
  // POR portero, DEF defensa, MED medio, DEL delantero.
  positionCodes: { GK: 'POR', DF: 'DEF', MF: 'MED', FW: 'DEL' },
  // "Portero" in Spain, "arquero" in much of South America; "portero" is
  // understood everywhere. "Centrocampista" is 14 chars against 11.
  positions: { GK: 'Portero', DF: 'Defensa', MF: 'Medio', FW: 'Delantero' },
  slots: { NAME: 'Nombre', POS: 'Posición', AGE: 'Edad', CLUB: 'Club', NAT: 'Nacionalidad' },
  // "NOMBRE" whole: "NOM" is Catalan, not an abbreviation.
  slotCodes: { NAME: 'NOMBRE', POS: 'POS', AGE: 'EDAD', CLUB: 'CLUB', NAT: 'NAC' },
  round: {
    // "Acierto" and "fallo": the words a quiz keeps score with.
    correct: 'Acierto',
    missed: 'Fallo',
    whoWears: (no: number) => `¿Quién lleva el ${no}?`,
    askPosition: '¿Qué posición?',
    askClub: '¿Qué club?',
    // Not "¿Qué país?": on a club squad that could mean the country the
    // player plays in. Nacionalidad, as on the NAC chip. Not "¿Qué
    // nacionalidad?" either: it wraps the prompt to two lines at 360 dp.
    askNationality: '¿Nacionalidad?',
    // "Ver resultados" (14) would make the auto-next bar 27 chars against 26.
    seeResults: 'Resultados',
    // "Siguiente" is 9 chars against 8. "Seguimos…" says the round moves on
    // by itself; "o toca aquí" says a tap is sooner.
    next: 'Seguimos',
    nextQuestion: 'Siguiente pregunta',
    // "Entendido, siguiente" is 20 chars against 18; "Vale, siguiente" is
    // Spain's. Not "Anotado": in Latin America it also means "scored".
    gotItNext: 'OK, siguiente',
    // Spanish sets the ellipsis tight against the word before it.
    tapToSkip: (label: string) => `${label}… o toca aquí`,
    slotSpoken: {
      given: (slot: string, value: string) => `${slot}: ${value}`,
      active: (slot: string) => `${slot}: se pregunta ahora`,
      pending: (slot: string) => `${slot}: se pregunta después`,
      correct: (slot: string, value: string) => `${slot}: ${value}, correcto`,
      wrong: (slot: string, value: string) => `${slot}: ${value}, la respuesta correcta`,
      notAsked: (slot: string, value: string) => `${slot}: ${value}, no se pregunta`,
    },
    leave: 'Salir de la ronda',
    // "Dorsal", the word for the number on the shirt.
    shirtNumber: (no: number) => `Dorsal ${no}`,
    // "Elige", not "Toca": it names the choice, as de and fr do.
    tapYourAnswer: 'Elige tu respuesta',
    movesOn: 'Avanza automáticamente en un momento',
    answerTag: 'Solución',
    tileSpoken: {
      idle: '',
      'correct-picked': 'correcto',
      'correct-unpicked': 'la respuesta correcta',
      'incorrect-picked': 'tu elección, incorrecta',
      'incorrect-other': '',
    },
    questionOf: (n: number, total: number) => `Pregunta ${n} de ${total}`,
    partOf: (n: number, total: number) => `Parte ${n} de ${total}`,
    streak: (count: number) =>
      count === 1 ? `Racha: ${count} acierto` : `Racha: ${count} aciertos seguidos`,
  },
  study: {
    players: (count: number) => (count === 1 ? `${count} jugador` : `${count} jugadores`),
    shownOf: (shown: number, total: number) => `${shown} de ${total}`,
    noNumber: 'sin dorsal',
    nameHidden: 'nombre oculto',
    title: 'Plantilla',
    // "Ocultar nombres" is 15 chars against 12. As a switch, it is spoken
    // "Sin nombres, activado" or "…, desactivado". "Ver nombres" is the action
    // on the pill while names are hidden.
    hideNames: 'Sin nombres',
    showNames: 'Ver nombres',
    showAsList: 'Ver como lista',
    showAsCards: 'Ver como tarjetas',
    all: 'Todos',
    tapToReveal: 'Toca para ver',
    revealsName: 'Muestra el nombre',
  },
  credits: {
    cropped: CROPPED,
    photo: 'Foto:',
    title: PHOTO_CREDITS,
    // "Créditos de las fotos · 10" is 26 chars against 20; the button sits
    // under the photos it credits.
    button: (count: number) => `Créditos · ${count}`,
  },
  results: {
    flawlessVerdict: (team: string, season: string, level: number) =>
      `${team} · ${season}, nivel ${level}. Sin fallos.`,
    clearedTitle: (level: number) => `Nivel ${level} superado`,
    clearedVerdict: 'Te sabes casi todo el once titular.',
    failTitle: 'Estos son los que te faltan',
    toClear: (target: string, level: number) =>
      `Consigue ${target} para superar el nivel ${level}.`,
    toUnlock: (target: string, level: number) =>
      `Consigue ${target} para desbloquear el nivel ${level}.`,
    targetSpoken: (correct: number, total: number) => `${correct} de ${total}`,
    // The words first: a long name truncates, the words must not.
    youPicked: (picked: string) => `Tu elección: ${picked}`,
    nameRight: 'Nombre correcto',
    nameAndPositionRight: 'Nombre y posición correctos',
    wrongPart: {
      // The values are the position codes (DEF, MED), as on the tiles, so
      // they keep their capitals.
      position: (right: string, picked: string) => `posición: ${right}, no ${picked}`,
      club: (right: string, picked: string) => `club: ${right}, no ${picked}`,
      nationality: (right: string, picked: string) => `nacionalidad: ${right}, no ${picked}`,
    },
    close: 'Cerrar y elegir otro equipo',
    // "Repasar": the word for going over something before a test. "Repasar
    // la plantilla" wraps the outline button beside the retry icon.
    studySquad: 'Repasar plantilla',
    retry: 'Repetir la ronda',
    playLevel: (level: number) => `Jugar el nivel ${level}`,
    chooseTeam: 'Elegir otro equipo',
    // "Fallo", as the round says after a miss.
    missedCount: (count: number) =>
      count === 1 ? `FALLO · ${count} JUGADOR` : `FALLOS · ${count} JUGADORES`,
    // "Desliza para ver más" is 20 chars against 14. Beside the missed
    // cards, the verb alone says it.
    swipeForAll: 'Desliza',
    // "Sin fallos", as the flawless verdict says.
    nothingMissed: (count: number) => `LOS ${count} · SIN FALLOS`,
    roundSpoken: (right: number, total: number) => `Ronda: ${right} de ${total} correctas`,
    time: 'Tiempo',
    yourBest: 'Tu récord',
    before: 'Antes',
    // "Nuevo récord" is exactly 12 chars.
    newBest: 'Nuevo récord',
    timeSpoken: (time: string) => `Tiempo: ${time}`,
    bestSpoken: (correct: number, total: number, time: string | null) =>
      time === null
        ? `Tu récord: ${correct} de ${total}`
        : `Tu récord: ${correct} de ${total}, en ${time}`,
    beforeSpoken: (correct: number, total: number, time: string | null) =>
      time === null ? `Antes: ${correct} de ${total}` : `Antes: ${correct} de ${total}, en ${time}`,
  },
  share: {
    title: 'Comparte tu ronda',
    // Speaks to whoever receives the picture: not there yet, but working on it.
    // "Sigo aprendiendo" wraps the picture's title to two lines.
    stillLearning: 'Aprendiendo',
    // The name first, so it needs no article ("de la plantilla del Barça").
    question: (team: string) => `${team}: ¿te sabes la plantilla?`,
    image: 'Imagen',
    text: 'Texto',
    // "Vista previa" is 12 chars against 10.
    preview: 'Así queda',
    // "Historias", the word Instagram and Facebook use in Spanish. No photos
    // or names give the answers away, so friends can still play.
    imageHint: 'Imagen para historias. Sin fotos ni nombres, para que tus amigos puedan jugar.',
    textHint: 'La cuadrícula de aciertos para tus grupos, con un enlace a la app.',
    shareImage: 'Compartir imagen',
    shareText: 'Compartir texto',
    pictureSpoken: (eyebrow: string, correct: number, total: number, title: string) =>
      `Imagen para compartir: ${eyebrow}. ${correct} de ${total}. ${title}.`,
  },
  ladder: {
    // The target first, as French does: "Nivel 1: 8/10" reads as a recorded
    // score. "8/10 en nivel 1" wraps "Nombre y posición" beside it.
    unlockHint: (target: string, level: number) => `${target} en niv. ${level}`,
    rungLocked: (title: string, correct: number, total: number, level: number) =>
      `${title}, bloqueado, consigue ${correct} de ${total} en el nivel ${level}`,
    rungBest: (title: string, correct: number, total: number) =>
      `${title}, récord ${correct} de ${total}`,
    levels: {
      1: {
        // The ladder reads Solo el nombre → Nombre y posición → Perfil
        // completo; the description says "dorsal".
        title: 'Solo el nombre',
        description: 'Con el dorsal, elige al jugador entre 4 opciones.',
      },
      2: {
        title: 'Nombre y posición',
        description: 'Elige el nombre y luego la posición: POR, DEF, MED o DEL.',
      },
      3: {
        title: 'Perfil completo',
        descriptionClub:
          'Elige el nombre entre 6 opciones, luego la posición y, por último, la nacionalidad.',
        descriptionNation:
          'Elige el nombre entre 6 opciones, luego la posición y, por último, el club.',
      },
    },
    studySquad: 'Repasar plantilla',
    updated: (date: string) => `Actualizado el ${date} · Wikipedia`,
    heading: 'La escalera',
    nationalTeam: 'Selección',
    cleared: 'Superado',
    notPlayed: 'Aún sin jugar',
    yourBest: (correct: number, total: number) => `Tu récord · ${correct}/${total}`,
    yourBestSpoken: (correct: number, total: number) => `Tu récord: ${correct} de ${total}`,
    playLevel: (level: number) => `Jugar nivel ${level}`,
    rungCleared: (title: string, correct: number, total: number) =>
      `${title}, récord ${correct} de ${total}, superado`,
    rungEscuadra: (title: string, correct: number, total: number) =>
      `${title}, récord ${correct} de ${total}, ${A_LA_ESCUADRA}`,
    star: 'Uno de tus equipos',
    bestOutdated: (correct: number, total: number) => `Récord ${correct}/${total} · Desfasado`,
    bestOutdatedSpoken: (correct: number, total: number) =>
      `Récord: ${correct} de ${total}, desfasado`,
    rungOutdated: (title: string, correct: number, total: number) =>
      `${title}, récord ${correct} de ${total}, desfasado`,
    squadUpdated: (date: string) =>
      `Plantilla actualizada el ${date}. Los récords en gris son anteriores.`,
    startOver: (team: string) => `Empezar ${team} de cero`,
  },
  picker: {
    // Feminine: the leagues.
    allLeagues: 'Todas',
    title: 'Elige tu equipo',
    squadCount: (count: number) => (count === 1 ? `${count} equipo` : `${count} equipos`),
    clubs: 'Clubes',
    // "Selecciones", the football word for national teams.
    nations: 'Selecciones',
    allClubs: 'Todos los clubes',
    // Feminine: the confederaciones.
    allConfederations: 'Todas',
    regions: {
      UEFA: 'Europa',
      CONMEBOL: 'Sudamérica',
      CONCACAF: 'Norteamérica, Centroamérica y el Caribe',
      CAF: 'África',
      AFC: 'Asia',
      OFC: 'Oceanía',
    },
    allNations: 'Todas las selecciones',
    nationsCaption: (name: string) => `${name} · A–Z`,
    listCaption: (name: string, count: number) => `${name} · ${count}`,
    bestSpoken: (level: number, correct: number, total: number) =>
      `Nivel ${level}, récord ${correct} de ${total}`,
    bestOutdatedSpoken: (level: number, correct: number, total: number) =>
      `Nivel ${level}, récord ${correct} de ${total}, desfasado`,
    examBestSpoken: (correct: number, total: number) =>
      `Modo examen, récord ${correct} de ${total}`,
    examBestOutdatedSpoken: (correct: number, total: number) =>
      `Modo examen, récord ${correct} de ${total}, desfasado`,
    search: 'Buscar equipos',
    clearSearch: 'Borrar la búsqueda',
    noTeams: 'No se encontraron equipos',
    noResults: (query: string) => `Sin resultados para “${query}”`,
    yourSquads: 'Tus equipos',
  },
  store: {
    tagline: 'Aprende las plantillas de fútbol',
  },
  about: {
    // "Info" matches the screen's title and Settings' ABOUT label (settings.sections.about).
    title: 'Info',
    // Escuadra is "la aplicación", so feminine: "afiliada", "por sí misma".
    intro: [
      `${ESCUADRA} es una aplicación independiente y no oficial. No está afiliada ni asociada a la FIFA, a la UEFA ni a ninguna otra confederación, a ninguna liga, a ninguna federación nacional de fútbol ni a ningún club, y ninguno de ellos la respalda. Los nombres de los clubes, de las selecciones nacionales y de las confederaciones se usan solo con fines de identificación y siguen siendo propiedad de sus respectivos titulares. ${ESCUADRA} tampoco está afiliada a la Wikimedia Foundation ni a ningún jugador que aparezca en una foto, y ninguno de ellos la respalda.`,
      `${ESCUADRA} identifica a los equipos por sus nombres y colores, y nunca muestra por sí misma escudos, insignias ni logotipos de clubes. Aun así, una foto de un jugador puede mostrar alguno, en una camiseta o al fondo, porque forma parte de la foto original. Esos distintivos pertenecen a sus titulares, y su presencia no significa que ningún club, patrocinador o marca respalde a ${ESCUADRA}.`,
    ],
    credits: {
      heading: 'Créditos de datos e imágenes',
      sections: [
        {
          heading: 'Datos de las plantillas',
          paragraphs: [
            'Los datos de las plantillas se recopilan de Wikipedia y Wikidata y reflejan la temporada indicada en cada equipo. El contenido de Wikipedia está disponible bajo la licencia CC BY-SA. Wikidata está disponible bajo la licencia CC0.',
          ],
        },
        {
          heading: 'Fotos de los jugadores',
          paragraphs: [
            'Las fotos de los jugadores proceden de Wikimedia Commons. Cada una es de dominio público o se usa bajo la licencia con la que figura en Commons: CC BY-SA, CC BY, CC0 o la licencia “Attribution” propia de Commons. Las fotos se recortan para llenar el espacio en el que aparecen. En la pantalla de preguntas, una foto demasiado pequeña para llenar ese espacio se muestra entera, en lugar de recortada, sobre una copia ampliada y oscurecida de sí misma que lo llena. Donde el texto de la aplicación queda sobre una foto, la aplicación sombrea esa parte de la pantalla, y atenúa la foto tras una respuesta incorrecta. Los archivos de las fotos en sí no se modifican. No todos los jugadores tienen foto.',
            `El autor, la licencia y la palabra “${CROPPED}” aparecen bajo la pregunta mientras haya una foto en pantalla, y de nuevo bajo “${PHOTO_CREDITS}” en los resultados, para cada foto que mostró la ronda, y al final de la pantalla “Plantilla”, para cada jugador que figura en ella. Toca el nombre del autor para ver la página de la foto en Wikimedia Commons, o la licencia para ver sus condiciones.`,
          ],
        },
        {
          // "Fuentes" would also read as "sources" in a credits list.
          heading: 'Banderas y tipografías',
          paragraphs: [
            'Las imágenes de las banderas proceden de flagpedia.net y son de dominio público. Las tipografías Inter, IBM Plex Mono y Archivo se usan bajo la SIL Open Font License 1.1.',
          ],
        },
        {
          heading: 'Nombres de países',
          paragraphs: [
            `La mayoría de los nombres de países en idiomas distintos del inglés proceden del proyecto Unicode CLDR y se usan bajo la Unicode License v3. Los demás se escribieron para ${ESCUADRA}.`,
          ],
        },
      ],
    },
    licences: {
      label: 'Licencias',
      originalLanguage: 'Los textos de las licencias se muestran tal cual, en inglés.',
      countryNames: 'Nombres de países',
      fonts: 'Tipografías',
      software: 'Software',
    },
    privacy: {
      heading: 'Privacidad',
      lead: `${ESCUADRA} no tiene cuentas, inicio de sesión ni publicidad, y nunca te pide tu nombre, tu correo electrónico ni ningún dato de contacto.`,
      paragraphs: [
        'Tus puntuaciones y ajustes se guardan en tu dispositivo. Lo único que sale de él es lo que se describe a continuación, y nada de ello está vinculado a tu identidad.',
      ],
      sections: [
        {
          heading: 'Fotos de los jugadores',
          paragraphs: [
            `${ESCUADRA} no contiene fotos de jugadores. Se cargan desde Wikimedia Commons, gestionado por la Wikimedia Foundation: las fotos de una ronda, cuando empieza la ronda, y las fotos de una plantilla en la pantalla “Plantilla”, a medida que te desplazas por ella. Como cualquier sitio web, Wikimedia recibe la dirección IP de tu dispositivo y los detalles de cada solicitud, entre ellos qué fotos se pidieron y, por tanto, qué jugadores hay en tu ronda o en tu plantilla. ${ESCUADRA} no envía nada más a Wikimedia, y lo que Wikimedia recibe se rige por su propia política de privacidad.`,
            'Las fotos ya cargadas pueden conservarse en la caché de la aplicación en tu dispositivo para que aparezcan más rápido. Sin conexión, el juego funciona con normalidad y muestra los colores del equipo y el dorsal en lugar de cualquier foto que no esté ya en esa caché.',
            `Al tocar el crédito de una foto se abre la página de la foto en Wikimedia Commons, o su licencia en el sitio web de Creative Commons, en un navegador integrado en la aplicación. Esos sitios tienen sus propias políticas de privacidad, y ${ESCUADRA} no puede ver lo que haces en ellos.`,
          ],
        },
        {
          heading: 'Compartir',
          paragraphs: [
            `Al compartir un resultado, se crea una imagen o un texto breve en tu dispositivo y se pasa a la aplicación que elijas en el menú para compartir de tu teléfono. ${ESCUADRA} no ve, no envía ni guarda lo que compartes.`,
          ],
        },
        {
          heading: 'Estadísticas de uso anónimas',
          paragraphs: [
            `${ESCUADRA} envía estadísticas de uso anónimas a TelemetryDeck, un servicio de analítica, salvo que desactives “${USAGE_STATISTICS}” en la pantalla “Ajustes” de la aplicación. Cada una lleva un identificador aleatorio en forma de hash, creado para estas estadísticas (distinto del que usa la comprobación de actualizaciones de la aplicación), un código de sesión aleatorio, el momento en que se generó la estadística, la versión de la aplicación y la actualización que está ejecutando (y, en iOS, su número de compilación), si tu teléfono usa iOS o Android y la versión principal de su sistema, y el idioma de la aplicación. El código de sesión es nuevo cada vez que la aplicación se inicia o vuelve a abrirse tras pasar cinco minutos o más en segundo plano, y cuando activas de nuevo “${USAGE_STATISTICS}”. Como cualquier servicio en línea, TelemetryDeck también recibe la dirección IP de tu dispositivo y los detalles técnicos habituales de cada solicitud, que en iOS incluyen el número de compilación de la aplicación y la versión completa del sistema de tu dispositivo. Lo que TelemetryDeck recibe se rige por su propia política de privacidad. El identificador de las estadísticas y el código de sesión son aleatorios, no se derivan de tu dispositivo y no están vinculados a ti ni a tus cuentas. Ni ${ESCUADRA} ni el desarrollador los comparten con nadie más, ni tampoco las estadísticas.`,
            `Sin conexión, las estadísticas esperan en tu dispositivo y se envían en cuanto hay conexión. Solo se conservan las 500 más recientes, y las que tienen más de 30 días se borran sin enviarse. Al desactivar “${USAGE_STATISTICS}”, se borran las que están a la espera, y no se genera ninguna mientras las estadísticas de uso están desactivadas. La estadística de “Restablecer ${ESCUADRA}” se envía de inmediato, antes del restablecimiento, así que, sin conexión, se pierde.`,
            `Estas son las estadísticas: empezó una sesión; se inició la aplicación, con la indicación de si su idioma sigue el de tu teléfono o se eligió en la aplicación, tu ajuste de aspecto, si la vibración está activada, si tu teléfono está configurado para reducir el movimiento, aproximadamente qué tamaño de texto usas y, aproximadamente, cuántos equipos has marcado con una estrella y cuántos has jugado; se abrió la pantalla de un equipo, con el equipo, su tipo (club o selección), si llegaste desde “Seguir con”, “Tus equipos” o la lista de equipos, y si habías hecho una búsqueda; empezó una ronda, con el equipo, su tipo (club o selección), el nivel de dificultad o el modo examen, y si se inició desde la pantalla del equipo o, después de una ronda, desde “Repetir la ronda”, “Repetir el examen”, “Jugar el nivel 2” o “Jugar el nivel 3”; terminó una ronda, con el equipo, su tipo (club o selección), el nivel, la puntuación, si fue ${A_LA_ESCUADRA}, tu récord en ese equipo y nivel antes de esa ronda, cuántas preguntas se fallaron en el nombre, en la posición y en el club o la nacionalidad, su duración aproximada y, en un examen, por cuántos jugadores preguntó y cuántas veces respondiste “No lo sé”; se salió de una ronda antes de que terminara, con el equipo, su tipo (club o selección), el nivel, la pregunta a la que se llegó, la puntuación hasta ese momento, su duración aproximada y, en un examen, por cuántos jugadores pregunta; se abrió la pantalla “Plantilla”, con el equipo, su tipo (club o selección), desde dónde la abriste y si muestra tarjetas o una lista; se activó “Sin nombres”, con el equipo y su tipo (club o selección); se cerraron los consejos de “Cómo jugar” de una pantalla, con la pantalla y si los omitiste; se saltó con un toque la animación de inicio; se pasó un resultado al menú para compartir de tu teléfono, con el equipo, su tipo (club o selección), el nivel, la puntuación y el formato (imagen o texto); una búsqueda en la lista de equipos no dio ningún resultado, con la indicación de si se buscaba entre clubes o entre selecciones; y se borraron récords, con la indicación de si fueron los de un equipo (y cuál), todos los récords o todo. Las estadísticas identifican a los equipos solo por el código que les asigna la propia aplicación, y nunca incluyen nombres de jugadores, ni tus respuestas, ni nada de lo que escribas.`,
          ],
        },
        {
          heading: 'Actualizaciones de la aplicación',
          paragraphs: [
            `Cuando ${ESCUADRA} se inicia, comprueba si hay una versión más reciente de la aplicación disponible en Expo, el servicio que distribuye sus actualizaciones. La comprobación envía lo necesario para entregar la actualización correcta: el sistema operativo de tu dispositivo, la versión y el proyecto de la aplicación, y un identificador aleatorio creado para esta instalación. ${ESCUADRA} no vincula el identificador a ti ni a nada de lo que haces en la aplicación. Si la aplicación sufrió un fallo o no pudo cargar una actualización al iniciarse, la siguiente comprobación también envía a Expo el mensaje de error técnico correspondiente. Como cualquier servicio en línea, Expo recibe además la dirección IP de tu dispositivo con cada comprobación. Si no hay conexión, la aplicación omite la comprobación y funciona con normalidad.`,
          ],
        },
        {
          heading: 'Qué se guarda en tu dispositivo',
          paragraphs: [
            `${ESCUADRA} guarda doce datos localmente, en tu dispositivo: tu récord, y su tiempo, en cada equipo, nivel de dificultad y modo examen, a partir del cual la aplicación deduce qué niveles has superado; el último equipo y nivel o modo examen que has jugado; los equipos que has marcado con una estrella; tu preferencia de aspecto (“Sistema”, “Claro” u “Oscuro”); tu elección de idioma; si la vibración está activada; si la pantalla “Plantilla” muestra tarjetas o una lista; qué pantallas te han mostrado ya sus consejos de “Cómo jugar” y si los has omitido; qué versión de la aplicación ha pedido por última vez a tu teléfono que muestre una invitación a valorarla; las estadísticas de uso que están a la espera de enviarse; tu elección sobre las estadísticas de uso; y el identificador aleatorio que usan esas estadísticas. La comprobación de actualizaciones de la aplicación también guarda su propio identificador aleatorio en tu dispositivo.`,
            `Estos datos se guardan en el almacenamiento privado de la propia aplicación. De esos doce datos, ${ESCUADRA}, por sí misma, envía algunos fuera de tu dispositivo, y solo mientras las estadísticas de uso están activadas: el identificador, en forma de hash, con cada estadística; tu idioma con cada estadística; tus elecciones de aspecto y de vibración cuando se inicia la aplicación; tu elección de vista en la pantalla “Plantilla” cuando la abres; el equipo y el nivel o el modo examen de cada ronda que juegas, y tu récord en ese equipo y nivel o modo examen cuando la terminas; de qué pantallas cerraste los consejos de “Cómo jugar” y si los omitiste; aproximadamente cuántos equipos has marcado con una estrella y cuántos has jugado; y las estadísticas que están a la espera de enviarse. Al eliminar la aplicación, se borran todos ellos de tu dispositivo, junto con las fotos que haya en caché. También puedes borrarlos: los récords de un equipo desde la pantalla de ese equipo o, en “Ajustes”, en la sección “Tus datos”, todos tus récords o, con “Restablecer ${ESCUADRA}”, todo lo indicado arriba y las fotos que haya en caché, salvo tu elección sobre las estadísticas de uso, la versión de la aplicación que ha pedido por última vez a tu teléfono que muestre una invitación a valorarla y el identificador de la comprobación de actualizaciones de la aplicación. “Restablecer ${ESCUADRA}” da a las estadísticas de uso un identificador aleatorio nuevo. ${ESCUADRA} no tiene copia de seguridad ni sincronización propias, pero las copias de seguridad de tu dispositivo (en iOS, en iCloud o en un ordenador; en Android, en Google) pueden incluir estos datos. El desarrollador no tiene acceso a este almacenamiento.`,
          ],
        },
        {
          // "Fallos", the word iOS and Android use for crashes in Spanish.
          heading: 'Informes de fallos',
          paragraphs: [
            `Si permites que tu dispositivo comparta datos de diagnóstico, Apple (en iOS) o Google (en Android) pueden compartir informes de fallos anonimizados con el desarrollador. Eso lo gestionan Apple o Google, y se controla en los ajustes de tu dispositivo. Aparte del mensaje de error que la comprobación de actualizaciones de la aplicación puede enviar tras un inicio fallido, ${ESCUADRA}, por sí misma, no envía ningún informe de fallos.`,
          ],
        },
        {
          heading: 'Niños',
          paragraphs: [
            `${ESCUADRA} no tiene cuentas y no pide información personal a nadie, incluidos los niños. Las estadísticas de uso son anónimas y se pueden desactivar en cualquier momento.`,
          ],
        },
      ],
    },
    site: {
      title: 'Política de privacidad',
      updated: (date: string) => `Última actualización: ${date}`,
      appliesTo: (version: string) =>
        `Esta política se aplica a ${ESCUADRA} ${version} y a las versiones posteriores.`,
      appliesToOnly: (version: string) => `Esta política se aplica a ${ESCUADRA} ${version}.`,
      earlierVersions: 'Política de privacidad de las versiones anteriores',
      home: `Página de inicio de ${ESCUADRA}`,
      languages: 'Idioma',
      nav: {
        home: 'Inicio',
        support: 'Soporte',
        utility: 'Accesos rápidos',
        footer: 'Pie de página',
      },
      theme: {
        light: 'Claro',
        dark: 'Oscuro',
        toLight: 'Cambiar al tema claro',
        toDark: 'Cambiar al tema oscuro',
      },
      // "el App Store" and "en Google Play", as the stores' Spanish badges say.
      releaseStatus: 'Ya disponible en el App Store y en Google Play',
    },
  },
};
