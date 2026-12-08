// The Deutsch catalog (#145), typed against ./en.ts: same keys, same order,
// same parameters. Drafted by Claude; a native speaker reviews it before it
// merges (#145).
// Escuadra and a la escuadra come from ./names and are never translated.
import type { ClockParts } from '@/lib/duration';
import type { CalendarDate, Messages } from './en';
import { A_LA_ESCUADRA, ESCUADRA } from './names';

const MONTHS = [
  'Jan.',
  'Feb.',
  'März',
  'Apr.',
  'Mai',
  'Juni',
  'Juli',
  'Aug.',
  'Sept.',
  'Okt.',
  'Nov.',
  'Dez.',
];
const MONTHS_LONG = [
  'Januar',
  'Februar',
  'März',
  'April',
  'Mai',
  'Juni',
  'Juli',
  'August',
  'September',
  'Oktober',
  'November',
  'Dezember',
];

/** "1 Minute", "2 Sekunden". */
function unit(n: number, one: string, many: string): string {
  return `${n} ${n === 1 ? one : many}`;
}

const PHOTO_CREDITS = 'Bildnachweise';
const CROPPED = 'zugeschnitten';
const USAGE_STATISTICS = 'Nutzungsstatistiken';

export const de: Messages = {
  common: {
    // "Level", not "Stufe": German players say Level, and it matches the
    // capitals in the meta lines ("LEVEL 3 · REKORD 10/10").
    level: (level: number) => `Level ${level}`,
    back: 'Zurück',
    close: 'Schließen',
    scoreSpoken: (correct: number, attempted: number) => `Ergebnis: ${correct} von ${attempted}`,
    outdated: 'Veraltet',
    timeSpoken: ({ hours, minutes, seconds }: ClockParts) =>
      [
        hours > 0 ? unit(hours, 'Stunde', 'Stunden') : null,
        hours > 0 || minutes > 0 ? unit(minutes, 'Minute', 'Minuten') : null,
        unit(seconds, 'Sekunde', 'Sekunden'),
      ]
        .filter((part) => part !== null)
        .join(' '),
  },
  home: {
    settings: 'Einstellungen',
    // "Rekord" for the best score, here, on the ladder pill and in the picker.
    continueMeta: (level: number, best: number | undefined, total: number) =>
      best === undefined ? `LEVEL ${level}` : `LEVEL ${level} · REKORD ${best}/${total}`,
    // "PRÜFUNGSMODUS · REKORD 27/27" is 28 chars against 24.
    continueExam: (best: number | undefined, total: number | undefined) =>
      best === undefined || total === undefined ? 'PRÜFUNG' : `PRÜFUNG · REKORD ${best}/${total}`,
    startTraining: 'Training starten',
    headline: 'Kenne jede Nummer.',
    continueTeam: (team: string) => `Weiter: ${team}`,
    allTeams: 'Alle Teams',
    starHint: 'Markiere ein Team, dann wartet es hier auf dich.',
  },
  tips: {
    // "Spielanleitung", the word German games use for How to play; About's
    // stored list names the tips the same way.
    kicker: (step: number, count: number) => `Spielanleitung · ${step}/${count}`,
    kickerLevel: (level: number) => `Spielanleitung · Level ${level}`,
    spoken: (step: number, count: number) => `Spielanleitung, Tipp ${step} von ${count}`,
    spokenLevel: (level: number) => `Spielanleitung, Level ${level}`,
    // "Spielanleitung · Prüfungsmodus" is 30 chars against 26.
    kickerExam: 'Spielanleitung · Prüfung',
    spokenExam: 'Spielanleitung, Prüfungsmodus',
    next: 'Weiter',
    gotIt: 'Alles klar',
    // "Tipps überspringen" is 18 chars against 14; Weiter already moves one tip on.
    skip: 'Überspringen',
    picker: {
      switch: {
        heading: 'Vereine oder Nationen',
        body: 'Wechsle hier und filtere dann nach Liga oder Kontinentalverband.',
      },
      pick: {
        heading: 'Wähle ein Team',
        body: 'Tippe auf ein Team, um seine Level zu sehen und loszulegen.',
      },
    },
    difficulty: {
      start: {
        heading: 'Hier fängst du an',
        body: 'Du siehst eine Rückennummer und ein paar Hinweise und wählst den Namen. Mit 8/10 schaltest du Level 2 frei.',
      },
      star: {
        heading: 'Mach es zu deinem Team',
        body: 'Markiere ein Team, dann wartet es auf der Startseite auf dich.',
      },
      study: {
        heading: 'Oder erst lernen',
        body: 'Sieh dir den ganzen Kader an. Mit „Ohne Namen“ testest du dich selbst.',
      },
    },
    study: {
      hide: {
        heading: 'Teste dich selbst',
        body: 'Schalte „Ohne Namen“ ein und tippe auf eine Karte, um nachzusehen.',
      },
      positions: {
        heading: 'Eine Position nach der anderen',
        body: 'Lerne erst die Torhüter, dann die Abwehr, das Mittelfeld und den Sturm.',
      },
    },
    question: {
      clues: {
        heading: 'Eine Nummer, ein paar Hinweise',
        body: 'Die Rückennummer ist die Frage. Position, Alter und Verein helfen dir, den Spieler zu finden.',
        bodyClub:
          'Die Rückennummer ist die Frage. Position, Alter und Nationalität helfen dir, den Spieler zu finden.',
      },
      answer: {
        heading: 'Wähle, wer sie trägt',
        body: 'Nach einem Treffer geht es von selbst weiter. Bei einem Fehler siehst du, wer es war, und machst selbst weiter.',
      },
      level2: {
        heading: 'Jetzt in zwei Schritten',
        body: 'Erst den Namen, dann die Position. Es zählt nur, wenn beides stimmt.',
      },
      level3: {
        heading: 'Drei Schritte',
        body: 'Name, Position, dann der Verein. Bei Vereinen stattdessen die Nationalität.',
      },
    },
    results: {
      missed: {
        heading: 'Die solltest du dir merken',
        body: 'Jeder Fehler mit dem richtigen Spieler und deiner Wahl. Wisch für mehr.',
      },
      again: {
        heading: 'Noch mal oder lernen',
        body: 'Mit 8/10 schaltest du das nächste Level frei. Wiederhole die Runde oder lerne erst den Kader.',
      },
      next: {
        heading: 'Auf zum nächsten Level',
        body: 'Spiel das nächste Level oder lerne erst den Kader.',
      },
    },
    exam: {
      heading: 'Eingeben, dann wählen',
      body: 'Gib 2 Buchstaben ein und wähle aus der Liste. Was richtig und was falsch ist, siehst du erst am Ende.',
    },
  },
  languageSheet: {
    title: 'Sprache',
    matchPhone: (name: string) => `Systemsprache · ${name}`,
  },
  settings: {
    title: 'Einstellungen',
    sections: {
      play: 'Spiel',
      privacy: 'Datenschutz',
      // The section holds only the Rate card: backing the app, not a help desk
      // ("Hilfe", as the web pages' nav says).
      support: 'Unterstützen',
      // "Info", as the About screen's title says.
      about: 'Info',
      yourData: 'Deine Daten',
    },
    language: 'Sprache',
    languageSpoken: (name: string) => `Sprache: ${name}`,
    // "Darstellung", the iOS setting for light and dark.
    appearance: 'Darstellung',
    // "System", as "Systemsprache" says for the language.
    appearanceOptions: { system: 'System', dark: 'Dunkel', light: 'Hell' },
    vibration: 'Vibration',
    usageStatistics: USAGE_STATISTICS,
    usageNote: 'Anonym. Was genau gesendet wird, steht unter „Info“.',
    rate: {
      title: `${ESCUADRA} bewerten`,
      // "So": the title above says how.
      line: 'So finden andere Fans die App leichter.',
      button: 'Bewerten',
    },
    aboutEscuadra: `Über ${ESCUADRA}`,
    privacy: 'Datenschutz',
    licences: 'Lizenzen',
    version: (version: string) => `Version ${version}`,
    builtIn: 'integriert',
  },
  examMode: {
    title: 'Prüfungsmodus',
    line: 'Der ganze Kader, nur anhand der Rückennummern.',
    // "Abgelegt": an exam is sat ("eine Prüfung ablegen"), not played.
    notTaken: 'Noch nicht abgelegt',
  },
  exam: {
    progressSpoken: (n: number, total: number) => `Spieler ${n} von ${total}`,
    placeholder: {
      name: 'Name eingeben',
      club: 'Verein eingeben',
      nationality: 'Nationalität eingeben',
      position: 'Position unten wählen',
    },
    dontKnow: 'Weiß nicht',
    typeTwo: '2 Buchstaben eingeben',
    noMatch: {
      name: (query: string) => `Niemand im Kader passt zu „${query}“`,
      club: (query: string) => `Kein Verein passt zu „${query}“`,
      nationality: (query: string) => `Keine Nationalität passt zu „${query}“`,
    },
    noMatchHint: 'Prüfe die Schreibweise oder tippe auf „Weiß nicht“.',
    suggestionsSpoken: (count: number) =>
      count === 0 ? 'Keine Vorschläge' : count === 1 ? '1 Vorschlag' : `${count} Vorschläge`,
    leave: 'Prüfung abbrechen',
    flawlessVerdict: (team: string, season: string, count: number) =>
      `${team} · ${season}, Prüfungsmodus. Alle ${count}, allein anhand der Rückennummern.`,
    passedTitle: 'Prüfung bestanden',
    toPass: (target: string) => `Mit ${target} bestehst du die Prüfung.`,
    stampFailed: 'Nicht bestanden',
    stampPassed: 'Bestanden',
    stampExcellent: 'Ausgezeichnet',
    // "Treffer", as the round says after a right answer.
    rightCount: (count: number) => `TREFFER · ${count} SPIELER`,
    you: (given: string) => `du: ${given}`,
    partSpoken: {
      right: (slot: string, value: string) => `${slot}: ${value}, richtig`,
      wrong: (slot: string, right: string, given: string) =>
        `${slot}: ${right}, du hast ${given} gesagt`,
      dontKnow: (slot: string, right: string) => `${slot}: ${right}, du hast „Weiß nicht“ gesagt`,
      notAsked: (slot: string, right: string) => `${slot}: ${right}, nicht gefragt`,
    },
    retake: 'Prüfung wiederholen',
  },
  reset: {
    // Verbs, as the headings of the two lists: what the action does.
    clears: 'Löscht',
    keeps: 'Behält',
    team: {
      title: (team: string) => `${team} von vorn beginnen?`,
      line: (team: string) =>
        `${team} ist wieder ungespielt, als hättest du das Team nie geöffnet.`,
      bestScores: 'Rekorde',
      // L for Level, as "L2" on a locked rung says.
      levelScore: (level: number, score: number) => `L${level} ${score}`,
      examScore: (score: number) => `Prüfung ${score}`,
      keepsStar: 'Dein Stern, damit das Team in „Deine Teams“ bleibt.',
      confirm: 'Von vorn beginnen',
    },
    all: {
      row: 'Alle Rekorde löschen',
      note: 'Jedes Team wieder ungespielt. Einstellungen bleiben.',
      title: 'Alle Rekorde löschen?',
      line: 'Jedes Team ist wieder ungespielt. Die Leitern beginnen wieder bei Level 1.',
      count: (scores: number, teams: number) =>
        `${scores} · ${teams} ${teams === 1 ? 'Team' : 'Teams'}`,
      keepsLine: 'Deine markierten Teams und alle Einstellungen.',
      confirm: (count: number) => (count === 1 ? '1 Rekord löschen' : `${count} Rekorde löschen`),
    },
    app: {
      row: `${ESCUADRA} zurücksetzen`,
      note: 'Alles wieder wie beim ersten Start.',
      title: `${ESCUADRA} zurücksetzen?`,
      line: `Alles, was ${ESCUADRA} auf diesem Gerät speichert, ist danach wieder wie beim ersten Start.`,
      // "Weiter", the Continue button's word on Home.
      scores: 'Rekorde und „Weiter“',
      starred: 'Markierte Teams',
      preferences: 'Sprache, Darstellung, Vibration, Kaderansicht',
      tips: 'Spielanleitungs-Tipps, wieder sichtbar',
      photos: 'Zwischengespeicherte Spielerfotos',
      keepsLine:
        'Deine Wahl bei den Nutzungsstatistiken. Die zufällige Kennung dafür wird durch eine neue ersetzt.',
    },
  },
  formats: {
    /** "21. Aug. 2026". */
    date: ({ day, month, year }: CalendarDate) => `${day}. ${MONTHS[month - 1] ?? ''} ${year}`,
    /** "21. August 2026". */
    longDate: ({ day, month, year }: CalendarDate) =>
      `${day}. ${MONTHS_LONG[month - 1] ?? ''} ${year}`,
  },
  // TW Torwart, ABW Abwehr ("Abw." in squad lists; a bare "AB" reads as the
  // word "ab"), MF Mittelfeld, ST Sturm.
  positionCodes: { GK: 'TW', DF: 'ABW', MF: 'MF', FW: 'ST' },
  positions: { GK: 'Torwart', DF: 'Abwehr', MF: 'Mittelfeld', FW: 'Sturm' },
  slots: { NAME: 'Name', POS: 'Position', AGE: 'Alter', CLUB: 'Verein', NAT: 'Nationalität' },
  slotCodes: { NAME: 'NAME', POS: 'POS', AGE: 'ALTER', CLUB: 'VEREIN', NAT: 'NAT' },
  round: {
    // "Treffer" / "Daneben": a shot on goal, hit or wide.
    correct: 'Treffer',
    missed: 'Daneben',
    whoWears: (no: number) => `Wer trägt die ${no}?`,
    askPosition: 'Welche Position?',
    askClub: 'Welcher Verein?',
    askNationality: 'Welche Nation?',
    seeResults: 'Zum Ergebnis',
    next: 'Weiter',
    nextQuestion: 'Nächste Frage',
    gotItNext: 'Gemerkt – weiter',
    // "Zum Ergebnis · zum Überspringen tippen" is 37 chars against 26. The
    // ellipsis says it moves on in a moment; "oder tippen" says a tap is sooner.
    tapToSkip: (label: string) => `${label} … oder tippen`,
    slotSpoken: {
      given: (slot: string, value: string) => `${slot}: ${value}`,
      active: (slot: string) => `${slot}: wird gefragt`,
      pending: (slot: string) => `${slot}: kommt als Nächstes`,
      correct: (slot: string, value: string) => `${slot}: ${value}, richtig`,
      wrong: (slot: string, value: string) => `${slot}: ${value}, die richtige Antwort`,
      notAsked: (slot: string, value: string) => `${slot}: ${value}, nicht gefragt`,
    },
    leave: 'Runde abbrechen',
    shirtNumber: (no: number) => `Rückennummer ${no}`,
    // "Wähle", not "Tippe": "Tippe deine Antwort" also reads "type your answer".
    tapYourAnswer: 'Wähle deine Antwort',
    movesOn: 'Geht gleich von selbst weiter',
    answerTag: 'Lösung',
    tileSpoken: {
      idle: '',
      'correct-picked': 'richtig',
      'correct-unpicked': 'die richtige Antwort',
      'incorrect-picked': 'deine Wahl, falsch',
      'incorrect-other': '',
    },
    questionOf: (n: number, total: number) => `Frage ${n} von ${total}`,
    partOf: (n: number, total: number) => `Teil ${n} von ${total}`,
    streak: (count: number) => `Serie: ${count} richtig in Folge`,
  },
  study: {
    // "Spieler" is both singular and plural.
    players: (count: number) => `${count} Spieler`,
    shownOf: (shown: number, total: number) => `${shown} von ${total}`,
    noNumber: 'ohne Rückennummer',
    nameHidden: 'Name verborgen',
    title: 'Kader',
    // "Namen ausblenden" is 16 chars against 12. As a switch, it is spoken
    // "Ohne Namen, ein" or "…, aus"; "Mit Namen" is its pair.
    hideNames: 'Ohne Namen',
    showNames: 'Mit Namen',
    showAsList: 'Als Liste zeigen',
    showAsCards: 'Als Karten zeigen',
    all: 'Alle',
    tapToReveal: 'Aufdecken',
    revealsName: 'Zeigt den Namen',
  },
  credits: {
    cropped: CROPPED,
    photo: 'Foto:',
    title: PHOTO_CREDITS,
    button: (count: number) => `${PHOTO_CREDITS} · ${count}`,
  },
  results: {
    flawlessVerdict: (team: string, season: string, level: number) =>
      `${team} · ${season}, Level ${level}. Kein Fehler.`,
    clearedTitle: (level: number) => `Level ${level} geschafft`,
    clearedVerdict: 'Du kennst schon fast die ganze Startelf.',
    failTitle: 'Die hier solltest du dir merken',
    toClear: (target: string, level: number) => `Mit ${target} schaffst du Level ${level}.`,
    toUnlock: (target: string, level: number) => `Mit ${target} schaltest du Level ${level} frei.`,
    targetSpoken: (correct: number, total: number) => `${correct} von ${total}`,
    // The words first: a long name truncates, the words must not.
    youPicked: (picked: string) => `Deine Wahl: ${picked}`,
    nameRight: 'Name richtig',
    nameAndPositionRight: 'Name und Position richtig',
    wrongPart: {
      position: (right: string, picked: string) => `Position: ${right}, nicht ${picked}`,
      club: (right: string, picked: string) => `Verein: ${right}, nicht ${picked}`,
      nationality: (right: string, picked: string) => `Nationalität: ${right}, nicht ${picked}`,
    },
    close: 'Schließen, anderes Team wählen',
    studySquad: 'Kader lernen',
    retry: 'Runde wiederholen',
    playLevel: (level: number) => `Level ${level} spielen`,
    chooseTeam: 'Anderes Team wählen',
    // "Daneben", as the round says after a miss.
    missedCount: (count: number) => `DANEBEN · ${count} SPIELER`,
    swipeForAll: 'Wisch für mehr',
    nothingMissed: (count: number) => `ALLE ${count} · KEIN FEHLER`,
    roundSpoken: (right: number, total: number) => `Runde: ${right} von ${total} richtig`,
    time: 'Zeit',
    yourBest: 'Dein Rekord',
    before: 'Vorher',
    newBest: 'Neuer Rekord',
    timeSpoken: (time: string) => `Zeit: ${time}`,
    bestSpoken: (correct: number, total: number, time: string | null) =>
      time === null
        ? `Dein Rekord: ${correct} von ${total}`
        : `Dein Rekord: ${correct} von ${total}, in ${time}`,
    beforeSpoken: (correct: number, total: number, time: string | null) =>
      time === null
        ? `Vorher: ${correct} von ${total}`
        : `Vorher: ${correct} von ${total}, in ${time}`,
  },
  share: {
    title: 'Runde teilen',
    // Not "Lerne noch", which reads as telling the receiver to learn more.
    stillLearning: 'Noch am Lernen',
    // The name first, so it needs no article or case ending.
    question: (team: string) => `${team}: Kennst du den ganzen Kader?`,
    image: 'Bild',
    text: 'Text',
    preview: 'Vorschau',
    imageHint: 'Bild im Story-Format, ohne Fotos und Namen – so können Freunde mitraten.',
    textHint: 'Das Ergebnisraster für Gruppenchats, mit Link zur App.',
    shareImage: 'Bild teilen',
    shareText: 'Text teilen',
    pictureSpoken: (eyebrow: string, correct: number, total: number, title: string) =>
      `Bild zum Teilen: ${eyebrow}. ${correct} von ${total}. ${title}.`,
  },
  ladder: {
    // "Ab 8/10": how German states a threshold.
    unlockHint: (target: string, level: number) => `Ab ${target} in L${level}`,
    rungLocked: (title: string, correct: number, total: number, level: number) =>
      `${title}, gesperrt, ab ${correct} von ${total} in Level ${level}`,
    rungBest: (title: string, correct: number, total: number) =>
      `${title}, Rekord ${correct} von ${total}`,
    levels: {
      1: {
        title: 'Name zur Nummer',
        description: 'Du siehst die Rückennummer und wählst den Spieler aus 4 Namen.',
      },
      2: {
        title: 'Name und Position',
        description: 'Erst den Namen, dann die Position – TW, ABW, MF oder ST.',
      },
      3: {
        // A player's Steckbrief: name, position, club, country.
        title: 'Ganzer Steckbrief',
        descriptionClub: '6 Namen zur Wahl, dann Position, dann Nationalität.',
        descriptionNation: '6 Namen zur Wahl, dann Position, dann Verein.',
      },
    },
    studySquad: 'Kader lernen',
    updated: (date: string) => `Stand: ${date} · Wikipedia`,
    heading: 'Die Leiter',
    nationalTeam: 'Nationalteam',
    cleared: 'Geschafft',
    notPlayed: 'Noch nicht gespielt',
    yourBest: (correct: number, total: number) => `Dein Rekord · ${correct}/${total}`,
    yourBestSpoken: (correct: number, total: number) => `Dein Rekord: ${correct} von ${total}`,
    playLevel: (level: number) => `Level ${level} spielen`,
    rungCleared: (title: string, correct: number, total: number) =>
      `${title}, Rekord ${correct} von ${total}, geschafft`,
    rungEscuadra: (title: string, correct: number, total: number) =>
      `${title}, Rekord ${correct} von ${total}, ${A_LA_ESCUADRA}`,
    star: 'Eines deiner Teams',
    bestOutdated: (correct: number, total: number) => `Rekord ${correct}/${total} · Veraltet`,
    bestOutdatedSpoken: (correct: number, total: number) =>
      `Rekord: ${correct} von ${total}, veraltet`,
    rungOutdated: (title: string, correct: number, total: number) =>
      `${title}, Rekord ${correct} von ${total}, veraltet`,
    squadUpdated: (date: string) =>
      `Kader aktualisiert am ${date}. Graue Rekorde stammen aus der Zeit davor.`,
    startOver: (team: string) => `${team} von vorn beginnen`,
  },
  picker: {
    allLeagues: 'Alle',
    title: 'Wähle dein Team',
    squadCount: (count: number) => (count === 1 ? `${count} Team` : `${count} Teams`),
    clubs: 'Vereine',
    // "Nationalteams" is over the tab's twelve characters.
    nations: 'Nationen',
    allClubs: 'Alle Vereine',
    allConfederations: 'Alle',
    regions: {
      UEFA: 'Europa',
      CONMEBOL: 'Südamerika',
      CONCACAF: 'Nord- und Mittelamerika und die Karibik',
      CAF: 'Afrika',
      AFC: 'Asien',
      OFC: 'Ozeanien',
    },
    allNations: 'Alle Nationen',
    nationsCaption: (name: string) => `${name} · A–Z`,
    listCaption: (name: string, count: number) => `${name} · ${count}`,
    bestSpoken: (level: number, correct: number, total: number) =>
      `Level ${level}, Rekord ${correct} von ${total}`,
    bestOutdatedSpoken: (level: number, correct: number, total: number) =>
      `Level ${level}, Rekord ${correct} von ${total}, veraltet`,
    examBestSpoken: (correct: number, total: number) =>
      `Prüfungsmodus, Rekord ${correct} von ${total}`,
    examBestOutdatedSpoken: (correct: number, total: number) =>
      `Prüfungsmodus, Rekord ${correct} von ${total}, veraltet`,
    search: 'Teams suchen',
    clearSearch: 'Suche löschen',
    noTeams: 'Keine Teams gefunden',
    noResults: (query: string) => `Keine Ergebnisse für „${query}“`,
    yourSquads: 'Deine Teams',
  },
  store: {
    tagline: 'Lerne jeden Kader',
  },
  about: {
    // "Info", also Settings' About section label (settings.sections.about).
    title: 'Info',
    intro: [
      `${ESCUADRA} ist eine unabhängige, inoffizielle App. Sie ist weder mit der FIFA, der UEFA, einem anderen Kontinentalverband, einer Liga, einem nationalen Fußballverband noch mit einem Verein verbunden oder assoziiert und wird von keinem von ihnen befürwortet. Die Namen von Vereinen, Nationalteams und Kontinentalverbänden werden nur zur Identifizierung verwendet und bleiben Eigentum ihrer jeweiligen Inhaber. ${ESCUADRA} ist außerdem weder mit der Wikimedia Foundation noch mit einem auf einem Foto gezeigten Spieler verbunden und wird von keinem von ihnen befürwortet.`,
      `${ESCUADRA} kennzeichnet Teams mit ihren Namen und Farben und zeigt selbst nie Vereinswappen, Embleme oder Logos. Auf einem Spielerfoto kann trotzdem eines zu sehen sein, auf einem Trikot oder im Hintergrund, weil es zum Originalfoto gehört. Diese Zeichen gehören ihren Inhabern, und dass sie zu sehen sind, bedeutet nicht, dass ein Verein, ein Sponsor oder eine Marke ${ESCUADRA} befürwortet.`,
    ],
    credits: {
      heading: 'Daten- und Bildnachweise',
      sections: [
        {
          heading: 'Kaderdaten',
          paragraphs: [
            'Die Kaderdaten sind aus Wikipedia und Wikidata zusammengestellt und geben die Saison wieder, die bei jedem Team angegeben ist. Die Inhalte von Wikipedia sind unter CC BY-SA verfügbar. Wikidata ist unter CC0 verfügbar.',
          ],
        },
        {
          heading: 'Spielerfotos',
          paragraphs: [
            'Die Spielerfotos stammen von Wikimedia Commons. Jedes ist entweder gemeinfrei oder wird unter der Lizenz verwendet, unter der es auf Commons steht: CC BY-SA, CC BY, CC0 oder die Commons-eigene Lizenz „Attribution“. Die Fotos werden so zugeschnitten, dass sie die Fläche ausfüllen, auf der sie erscheinen. In der Frageansicht wird ein Foto, das zu klein ist, um die Fläche auszufüllen, stattdessen vollständig gezeigt, über einer vergrößerten, abgedunkelten Kopie seiner selbst, die die Fläche ausfüllt. Wo Text der App über einem Foto liegt, legt die App einen Schatten über diesen Teil des Bildschirms, und nach einer falschen Antwort dimmt sie das Foto. Die Fotodateien selbst werden nicht bearbeitet. Nicht jeder Spieler hat ein Foto.',
            `Urheber, Lizenz und das Wort „${CROPPED}“ stehen unter der Frage, solange ein Foto zu sehen ist, und noch einmal unter „${PHOTO_CREDITS}“: in der Ergebnisansicht für jedes Foto, das die Runde gezeigt hat, und am Ende der Kaderansicht für jeden Spieler, den sie aufführt. Tippe auf den Urheber, um die Seite des Fotos auf Wikimedia Commons zu öffnen, oder auf die Lizenz, um ihre Bedingungen zu lesen.`,
          ],
        },
        {
          heading: 'Flaggen und Schriften',
          paragraphs: [
            'Die Flaggenbilder stammen von flagpedia.net und sind gemeinfrei. Die Schriften Inter, IBM Plex Mono und Archivo werden unter der SIL Open Font License 1.1 verwendet.',
          ],
        },
        {
          heading: 'Ländernamen',
          paragraphs: [
            `Die meisten Ländernamen in anderen Sprachen als Englisch stammen aus dem Projekt Unicode CLDR und werden unter der Unicode License v3 verwendet. Die übrigen wurden für ${ESCUADRA} verfasst.`,
          ],
        },
      ],
    },
    licences: {
      label: 'Lizenzen',
      originalLanguage: 'Lizenztexte werden im Original angezeigt, auf Englisch.',
      countryNames: 'Ländernamen',
      fonts: 'Schriften',
      software: 'Software',
    },
    privacy: {
      heading: 'Datenschutz',
      lead: `Bei ${ESCUADRA} gibt es kein Konto, keine Anmeldung und keine Werbung, und die App fragt nie nach deinem Namen, deiner E-Mail-Adresse oder Kontaktdaten jeglicher Art.`,
      paragraphs: [
        'Deine Ergebnisse und Einstellungen werden auf deinem Gerät gespeichert. Nur das, was unten beschrieben ist, verlässt dein Gerät, und nichts davon ist mit deiner Person verknüpft.',
      ],
      sections: [
        {
          heading: 'Spielerfotos',
          paragraphs: [
            `${ESCUADRA} liefert keine Spielerfotos mit. Sie werden von Wikimedia Commons geladen, das die Wikimedia Foundation betreibt: die Fotos einer Runde, wenn die Runde beginnt, und die Fotos eines Kaders in der Kaderansicht, während du scrollst. Wie jede Website erhält Wikimedia die IP-Adresse deines Geräts und die Details jeder Anfrage, darunter, welche Fotos abgerufen wurden, und damit, welche Spieler in deiner Runde oder deinem Kader sind. ${ESCUADRA} sendet sonst nichts an Wikimedia, und für das, was Wikimedia erhält, gilt die Datenschutzerklärung von Wikimedia.`,
            'Bereits geladene Fotos können im Cache der App auf deinem Gerät gespeichert bleiben, damit sie schneller erscheinen. Ohne Verbindung funktioniert das Quiz wie gewohnt und zeigt die Farben des Teams und die Rückennummer anstelle jedes Fotos, das nicht bereits in diesem Cache gespeichert ist.',
            `Wenn du auf einen Bildnachweis tippst, öffnet sich die Seite des Fotos auf Wikimedia Commons oder seine Lizenz auf der Website von Creative Commons in einem In-App-Browser. Diese Websites haben eigene Datenschutzerklärungen, und ${ESCUADRA} kann nicht sehen, was du dort tust.`,
          ],
        },
        {
          heading: 'Teilen',
          paragraphs: [
            `Wenn du ein Ergebnis teilst, wird auf deinem Gerät ein Bild oder ein kurzer Text erstellt und an die App übergeben, die du im Teilen-Menü deines Smartphones auswählst. ${ESCUADRA} sieht, sendet und speichert nichts von dem, was du teilst.`,
          ],
        },
        {
          heading: 'Anonyme Nutzungsstatistiken',
          paragraphs: [
            `${ESCUADRA} sendet anonyme Nutzungsstatistiken an TelemetryDeck, einen Analysedienst, es sei denn, du schaltest „${USAGE_STATISTICS}“ in der App unter „Einstellungen“ aus. Jede davon enthält eine gehashte Form einer zufälligen Kennung, die für diese Statistiken erstellt wurde (getrennt von der Kennung, die die Update-Prüfung der App verwendet), einen zufälligen Sitzungscode, den Zeitpunkt, zu dem die Statistik erstellt wurde, die Version der App und das Update, mit dem sie läuft (und unter iOS ihre Build-Nummer), die Angabe, ob auf deinem Smartphone iOS oder Android läuft, und die Hauptversion seines Systems sowie die Sprache der App. Der Sitzungscode wird jedes Mal neu erstellt, wenn die App startet oder nach mindestens fünf Minuten im Hintergrund wieder geöffnet wird, und wenn du „${USAGE_STATISTICS}“ wieder einschaltest. Wie jeder Onlinedienst erhält TelemetryDeck außerdem die IP-Adresse deines Geräts und die üblichen technischen Details jeder Anfrage, zu denen unter iOS die Build-Nummer der App und die vollständige Systemversion deines Geräts gehören. Für das, was TelemetryDeck erhält, gilt die Datenschutzerklärung von TelemetryDeck. Die Kennung der Statistiken und der Sitzungscode sind zufällig, nicht von deinem Gerät abgeleitet und weder mit dir noch mit deinen Konten verknüpft. Weder ${ESCUADRA} noch der Entwickler gibt sie oder die Statistiken an Dritte weiter.`,
            `Ohne Verbindung warten die Statistiken auf deinem Gerät und werden gesendet, sobald eine Verbindung besteht. Nur die neuesten 500 werden aufbewahrt, und alle, die älter als 30 Tage sind, werden gelöscht, ohne gesendet zu werden. Wenn du „${USAGE_STATISTICS}“ ausschaltest, werden die wartenden Statistiken gelöscht, und solange die Einstellung ausgeschaltet ist, werden keine erstellt. Die Statistik zu „${ESCUADRA} zurücksetzen“ wird sofort gesendet, noch vor dem Zurücksetzen, sodass sie ohne Verbindung verloren geht.`,
            `Gesendet werden diese Statistiken: eine Sitzung wurde gestartet; die App wurde gestartet, mit den Angaben, ob ihre Sprache der deines Smartphones folgt oder in der App gewählt wurde, welche Darstellung du eingestellt hast, ob die Vibration eingeschaltet ist, ob dein Smartphone auf reduzierte Bewegung eingestellt ist, wie groß deine Schrift ungefähr ist und, jeweils ungefähr, wie viele Teams du mit einem Stern markiert und wie viele du gespielt hast; der Bildschirm eines Teams wurde geöffnet, mit dem Team und den Angaben, ob es ein Verein oder ein Nationalteam ist, ob du über „Weiter“, „Deine Teams“ oder die Teamliste dorthin gekommen bist und ob du zuvor gesucht hattest; eine Runde wurde gestartet, mit dem Team, der Angabe, ob es ein Verein oder ein Nationalteam ist, dem Level oder dem Prüfungsmodus und der Angabe, ob sie vom Bildschirm des Teams aus gestartet wurde oder, nach einer Runde, mit „Runde wiederholen“, „Prüfung wiederholen“, „Level 2 spielen“ oder „Level 3 spielen“; eine Runde wurde beendet, mit dem Team, der Angabe, ob es ein Verein oder ein Nationalteam ist, dem Level, der Punktzahl, der Angabe, ob sie ${A_LA_ESCUADRA} war, deinem Rekord für dieses Team und Level vor dieser Runde, der Angabe, wie viele Fragen beim Namen, bei der Position und beim Verein oder bei der Nationalität falsch beantwortet wurden, der ungefähren Dauer der Runde und, bei einer Prüfung, der Angabe, wie viele Spieler abgefragt wurden und wie oft du „Weiß nicht“ geantwortet hast; eine Runde wurde vor ihrem Ende abgebrochen, mit dem Team, der Angabe, ob es ein Verein oder ein Nationalteam ist, dem Level, der erreichten Frage, der bisherigen Punktzahl, der ungefähren Dauer der Runde und, bei einer Prüfung, der Angabe, wie viele Spieler abgefragt werden; die Kaderansicht wurde geöffnet, mit dem Team und den Angaben, ob es ein Verein oder ein Nationalteam ist, von wo aus du sie geöffnet hast und ob sie Karten oder eine Liste zeigt; „Ohne Namen“ wurde eingeschaltet, mit dem Team und der Angabe, ob es ein Verein oder ein Nationalteam ist; die Tipps der Spielanleitung eines Bildschirms wurden geschlossen, mit den Angaben, welcher Bildschirm es war und ob du sie übersprungen hast; die Startanimation wurde durch Tippen übersprungen; ein Ergebnis wurde an das Teilen-Menü deines Smartphones übergeben, mit dem Team, der Angabe, ob es ein Verein oder ein Nationalteam ist, dem Level, der Punktzahl und der Angabe, ob das Ergebnis als Bild oder als Text übergeben wurde; eine Suche in der Teamliste ergab keine Ergebnisse, mit der Angabe, ob unter Vereinen oder unter Nationen gesucht wurde; und Rekorde wurden zurückgesetzt, mit der Angabe, ob ein Team (und welches), alle Rekorde oder alles zurückgesetzt wurde. Sie bezeichnen ein Team nur mit dem Code, den die App selbst dafür verwendet, und enthalten nie Spielernamen, deine Antworten oder etwas, das du eingibst.`,
          ],
        },
        {
          heading: 'App-Updates',
          paragraphs: [
            `Wenn ${ESCUADRA} startet, prüft die App, ob bei Expo, dem Dienst, der ihre Updates ausliefert, eine neuere Version verfügbar ist. Die Prüfung sendet das, was nötig ist, um das richtige Update auszuliefern: das Betriebssystem deines Geräts, die Version und das Projekt der App sowie eine zufällige Kennung, die für diese Installation erstellt wurde. ${ESCUADRA} verknüpft die Kennung weder mit dir noch mit irgendetwas, das du in der App tust. Wenn die App beim Starten abgestürzt ist oder dabei ein Update nicht laden konnte, sendet die nächste Prüfung außerdem die zugehörige technische Fehlermeldung an Expo. Wie jeder Onlinedienst erhält Expo bei jeder Prüfung auch die IP-Adresse deines Geräts. Ohne Verbindung überspringt die App die Prüfung und funktioniert wie gewohnt.`,
          ],
        },
        {
          heading: 'Was auf deinem Gerät gespeichert wird',
          paragraphs: [
            `${ESCUADRA} speichert zwölf Dinge lokal auf deinem Gerät: deinen Rekord samt Zeit für jedes Team, jedes Level und den Prüfungsmodus, wobei die App anhand der Rekorde ermittelt, welche Level du abgeschlossen hast; das zuletzt gespielte Team mit seinem Level oder dem Prüfungsmodus; die Teams, die du mit einem Stern markiert hast; deine Einstellung für die Darstellung („System“, „Hell“ oder „Dunkel“); deine Sprachwahl; ob die Vibration eingeschaltet ist; ob die Kaderansicht Karten oder eine Liste zeigt; welche Bildschirme dir ihre Tipps der Spielanleitung schon gezeigt haben und ob du sie übersprungen hast; welche Version der App zuletzt dein Smartphone gebeten hat, eine Bewertungsanfrage anzuzeigen; Nutzungsstatistiken, die darauf warten, gesendet zu werden; deine Entscheidung zu den Nutzungsstatistiken; und die zufällige Kennung, die diese Statistiken verwenden. Die Update-Prüfung der App speichert außerdem eine eigene zufällige Kennung auf deinem Gerät.`,
            `Diese Daten liegen im eigenen, privaten Speicher der App. Von diesen zwölf Dingen sendet ${ESCUADRA} selbst einige von deinem Gerät aus, und nur, solange die Nutzungsstatistiken eingeschaltet sind: die Kennung, in gehashter Form, mit jeder Statistik; deine Sprache mit jeder Statistik; deine Einstellungen für Darstellung und Vibration, wenn die App startet; deine Wahl zwischen Karten und Liste, wenn du die Kaderansicht öffnest; das Team und das Level oder den Prüfungsmodus jeder Runde, die du spielst, und deinen Rekord dafür, wenn du sie beendest; auf welchen Bildschirmen du die Tipps der Spielanleitung geschlossen hast und ob du sie übersprungen hast; jeweils ungefähr, wie viele Teams du mit einem Stern markiert und wie viele du gespielt hast; und die Statistiken, die darauf warten, gesendet zu werden. Wenn du die App löschst, werden all diese Daten von deinem Gerät gelöscht, ebenso alle zwischengespeicherten Fotos. Du kannst diese Daten auch selbst löschen: die Rekorde eines Teams auf dem Bildschirm dieses Teams oder, in den Einstellungen unter „Deine Daten“, alle deine Rekorde oder, mit „${ESCUADRA} zurücksetzen“, alles oben Aufgeführte und alle zwischengespeicherten Fotos, außer deiner Entscheidung zu den Nutzungsstatistiken, der App-Version, die zuletzt dein Smartphone gebeten hat, eine Bewertungsanfrage anzuzeigen, und der Kennung der Update-Prüfung der App. „${ESCUADRA} zurücksetzen“ gibt den Nutzungsstatistiken eine neue zufällige Kennung. ${ESCUADRA} hat kein eigenes Backup und keine eigene Synchronisierung, aber die Backups deines Geräts (unter iOS in iCloud oder auf einem Computer; unter Android bei Google) können diese Daten enthalten. Der Entwickler hat keinen Zugriff auf diesen Speicher.`,
          ],
        },
        {
          heading: 'Absturzberichte',
          paragraphs: [
            `Wenn du erlaubst, dass dein Gerät Diagnosedaten teilt, kann Apple (unter iOS) oder Google (unter Android) anonymisierte Absturzberichte mit dem Entwickler teilen. Das wird von Apple oder Google abgewickelt und in den Einstellungen deines Geräts gesteuert. Abgesehen von der Fehlermeldung, die die Update-Prüfung der App nach einem fehlgeschlagenen Start senden kann, sendet ${ESCUADRA} selbst keine Absturzberichte.`,
          ],
        },
        {
          heading: 'Kinder',
          paragraphs: [
            `Bei ${ESCUADRA} gibt es kein Konto, und die App fragt niemanden nach persönlichen Angaben, auch keine Kinder. Nutzungsstatistiken sind anonym und können jederzeit ausgeschaltet werden.`,
          ],
        },
      ],
    },
    site: {
      title: 'Datenschutzerklärung',
      // "Stand:", as the team ladder dates its squad data.
      updated: (date: string) => `Stand: ${date}`,
      appliesTo: (version: string) =>
        `Diese Datenschutzerklärung gilt für ${ESCUADRA} ab Version ${version}.`,
      appliesToOnly: (version: string) =>
        `Diese Datenschutzerklärung gilt für ${ESCUADRA} ${version}.`,
      earlierVersions: 'Datenschutzerklärung für frühere Versionen',
      home: `Startseite von ${ESCUADRA}`,
      languages: 'Sprache',
      nav: {
        home: 'Startseite',
        support: 'Hilfe',
        // The German web term for a site's utility links.
        utility: 'Servicenavigation',
        footer: 'Fußzeile',
      },
      theme: {
        light: 'Hell',
        dark: 'Dunkel',
        toLight: 'Zum hellen Design wechseln',
        toDark: 'Zum dunklen Design wechseln',
      },
      releaseStatus: 'Jetzt im App Store und bei Google Play',
    },
  },
};
