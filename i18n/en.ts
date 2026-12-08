// The English catalog, the source every other language is typed against:
// `Messages = typeof en`. Deliberately not `as const` — its strings widen to
// `string`, so a translation can hold different words while a missing or extra
// key, or a parameter of the wrong type, fails `npm run typecheck`; a dropped
// trailing parameter fails i18n/__tests__/catalogs.test.ts. Each "≤ N chars"
// budget below is also in ./budgets.ts, which the tests hold every catalog to.
// Values are strings, or functions when they take parameters; each function
// writes its own plural. No `Intl`: dates and plurals are written out here.
// Escuadra and a la escuadra come from ./names and are never translated.
// Short labels carry a length budget ("≤ N chars: where") that translators
// write to (#141, Text expansion). Spec: #141.

import type { ClockParts } from '@/lib/duration';
import { A_LA_ESCUADRA, ESCUADRA } from './names';

/** A squad's `lastUpdated`, split so each language orders it its own way. */
export interface CalendarDate {
  day: number;
  /** 1–12. */
  month: number;
  year: number;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_LONG = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

/** "Spain's", but "Netherlands'". English only: each catalog writes its own. */
function possessive(name: string): string {
  return name.endsWith('s') ? `${name}'` : `${name}'s`;
}

/** "1 minute", "2 seconds". */
function unit(n: number, word: string): string {
  return `${n} ${word}${n === 1 ? '' : 's'}`;
}

const PHOTO_CREDITS = 'Photo credits';
const CROPPED = 'cropped';
const USAGE_STATISTICS = 'Usage statistics';

export const en = {
  common: {
    /** "Level 2": the round header, results, the share text and picture. */
    level: (level: number) => `Level ${level}`,
    /** ≤ 8 chars: the back link, after "‹ ". */
    back: 'Back',
    /** A sheet's close button, spoken. */
    close: 'Close',
    /** A score, spoken. */
    scoreSpoken: (correct: number, attempted: number) => `Score: ${correct} of ${attempted}`,
    /** ≤ 14 chars: beside a clock, over or under a best score set before its
     *  squad was updated (#180), in mono capitals. */
    outdated: 'Outdated',
    /** A time, spoken: "1 minute 42 seconds", "1 hour 2 minutes 7 seconds". */
    timeSpoken: ({ hours, minutes, seconds }: ClockParts) =>
      [
        hours > 0 ? unit(hours, 'hour') : null,
        hours > 0 || minutes > 0 ? unit(minutes, 'minute') : null,
        unit(seconds, 'second'),
      ]
        .filter((part) => part !== null)
        .join(' '),
  },
  home: {
    /** The gear button's spoken name. */
    settings: 'Settings',
    /** ≤ 24 chars: Continue's meta line, in IBM Plex Mono capitals. */
    continueMeta: (level: number, best: number | undefined, total: number) =>
      best === undefined ? `LEVEL ${level}` : `LEVEL ${level} · BEST ${best}/${total}`,
    /** ≤ 24 chars: Continue's meta line when the exam was played last, in IBM Plex Mono capitals. */
    continueExam: (best: number | undefined, total: number | undefined) =>
      best === undefined || total === undefined ? 'EXAM MODE' : `EXAM MODE · BEST ${best}/${total}`,
    /** ≤ 18 chars: the main button. */
    startTraining: 'Start Training',
    /** ≤ 24 chars: the headline over the buttons, in display capitals; it may wrap. */
    headline: 'Know every number.',
    /** ≤ 24 chars with "Spain": Continue, in display capitals; it may wrap to two lines. */
    continueTeam: (team: string) => `Continue ${team}`,
    /** ≤ 18 chars: the link to the team picker, beside the starred teams. */
    allTeams: 'All teams',
    /** ≤ 52 chars: first run's hint under Start Training, beside a star. */
    starHint: 'Star a team and it waits for you here.',
  },
  tips: {
    /** ≤ 22 chars: over each tip, in mono capitals. */
    kicker: (step: number, count: number) => `How to play · ${step}/${count}`,
    /** ≤ 26 chars: over a level's single tip, in mono capitals. */
    kickerLevel: (level: number) => `How to play · Level ${level}`,
    /** A tip's spoken name, as a dialog. */
    spoken: (step: number, count: number) => `How to play, tip ${step} of ${count}`,
    /** A level's single tip's spoken name, as a dialog. */
    spokenLevel: (level: number) => `How to play, level ${level}`,
    /** ≤ 26 chars: over the exam's single tip, in mono capitals. */
    kickerExam: 'How to play · Exam mode',
    /** The exam's single tip's spoken name, as a dialog. */
    spokenExam: 'How to play, exam mode',
    /** ≤ 10 chars: the button to the next tip, in display capitals. */
    next: 'Next',
    /** ≤ 12 chars: the last tip's button, in display capitals. */
    gotIt: 'Got it',
    /** ≤ 14 chars: the pill at the top left that ends every screen's tips. */
    skip: 'Skip tips',
    // Each tip's heading is ≤ 32 chars, in display capitals, and may wrap to
    // two lines; its body is ≤ 120 chars.
    picker: {
      switch: {
        heading: 'Clubs or nations',
        body: 'Switch here, then narrow it down by league or confederation.',
      },
      pick: { heading: 'Pick a squad', body: 'Tap any team to see its levels and start.' },
    },
    difficulty: {
      start: {
        heading: 'Start here',
        body: 'You get a shirt number and a few clues, and pick the name. Score 8/10 to unlock level 2.',
      },
      star: { heading: 'Make it yours', body: 'Star a team and it waits for you on Home.' },
      study: {
        heading: 'Or study first',
        body: 'Browse the whole squad. Hide the names to test yourself.',
      },
    },
    study: {
      hide: {
        heading: 'Test yourself',
        body: 'Hide the names, then tap a card to check yourself.',
      },
      positions: {
        heading: 'One position at a time',
        body: 'Learn the keepers, then the defence, the midfield and the attack.',
      },
    },
    question: {
      clues: {
        heading: 'A number, some clues',
        body: 'The shirt number is the question. Position, age and club help you find the player.',
        /** A club squad's clues are position, age and nationality. */
        bodyClub:
          'The shirt number is the question. Position, age and nationality help you find the player.',
      },
      answer: {
        heading: 'Tap who wears it',
        body: 'A right answer moves on by itself. A miss shows who it was and waits for you.',
      },
      level2: {
        heading: 'Two parts now',
        body: 'Name first, then the position. It only counts if both are right.',
      },
      level3: {
        heading: 'Three parts',
        body: 'Name, position, then the club. In a club squad, the nationality instead.',
      },
    },
    results: {
      missed: {
        heading: 'The ones to learn',
        body: 'Every miss, with who it was and what you picked. Swipe for all.',
      },
      again: {
        heading: 'Again, or study',
        body: 'Score 8/10 to unlock the next level. Retry now, or study the squad first.',
      },
      next: { heading: 'On to the next', body: 'Play the next level, or study the squad first.' },
    },
    exam: {
      heading: 'Type, then pick',
      body: 'Type 2 letters and pick from the list. Right and wrong come at the end.',
    },
  },
  languageSheet: {
    /** ≤ 16 chars: the sheet's title. */
    title: 'Language',
    /** ≤ 28 chars: the first row, with the language the phone resolves to in its own name. */
    matchPhone: (name: string) => `Match phone · ${name}`,
  },
  settings: {
    /** ≤ 16 chars: the screen's title, in Archivo capitals. */
    title: 'Settings',
    /** ≤ 16 chars: a section's label, in IBM Plex Mono capitals. */
    sections: {
      play: 'Play',
      privacy: 'Privacy',
      support: 'Support',
      about: 'About',
      yourData: 'Your data',
    },
    /** ≤ 20 chars: the Language row. */
    language: 'Language',
    /** The Language row, spoken, with the current language in its own name: "Language: English". */
    languageSpoken: (name: string) => `Language: ${name}`,
    /** ≤ 20 chars: the Appearance row, and the control's spoken name. */
    appearance: 'Appearance',
    /** ≤ 12 chars: an Appearance option. */
    appearanceOptions: { system: 'Match phone', dark: 'Dark', light: 'Light' },
    /** ≤ 20 chars: the row's label and the switch's spoken name. */
    vibration: 'Vibration',
    /** ≤ 28 chars: the row's label and the switch's spoken name. */
    usageStatistics: USAGE_STATISTICS,
    /** ≤ 56 chars: the line under Usage statistics. */
    usageNote: 'Anonymous. About says exactly what is sent.',
    rate: {
      /** ≤ 24 chars: the Rate card's title. */
      title: `Rate ${ESCUADRA}`,
      /** ≤ 48 chars: the line under it. */
      line: 'A rating helps other fans find it.',
      /** ≤ 10 chars: the button, in Archivo capitals. */
      button: 'Rate',
    },
    /** ≤ 24 chars: a row of the About card. */
    aboutEscuadra: `About ${ESCUADRA}`,
    privacy: 'Privacy',
    licences: 'Licences',
    version: (version: string) => `Version ${version}`,
    /** In brackets after the version on a build's own bundle. */
    builtIn: 'built-in',
  },
  examMode: {
    /** ≤ 20 chars: the Exam mode row's title on Difficulty, Results' top bar, and a
     *  team picker row's label once the team has an exam best. */
    title: 'Exam mode',
    /** ≤ 56 chars: the line under it. */
    line: 'The whole squad, on shirt numbers alone.',
    /** ≤ 22 chars: the row's status before a first exam, in mono capitals. */
    notTaken: 'Not taken yet',
  },
  exam: {
    /** The progress, spoken. */
    progressSpoken: (n: number, total: number) => `Player ${n} of ${total}`,
    /** ≤ 28 chars: the field's placeholder, by part. */
    placeholder: {
      name: 'Type a name',
      club: 'Type a club',
      nationality: 'Type a nationality',
      position: 'Pick a position below',
    },
    /** ≤ 12 chars: the button beside the field, and a missed part on Results. */
    dontKnow: "Don't know",
    /** ≤ 28 chars: where the list goes, under 2 letters. */
    typeTwo: 'Type 2 letters',
    /** Where the list goes when nothing matches; wraps. */
    noMatch: {
      name: (query: string) => `No one in the squad matches “${query}”`,
      club: (query: string) => `No club matches “${query}”`,
      nationality: (query: string) => `No nationality matches “${query}”`,
    },
    /** Under it; wraps. */
    noMatchHint: "Check the spelling, or tap Don't know.",
    /** Announced as the list changes. */
    suggestionsSpoken: (count: number) =>
      count === 0 ? 'No matches' : count === 1 ? '1 match' : `${count} matches`,
    /** The close button's spoken name. */
    leave: 'Leave the exam',
    /** A flawless exam's verdict. */
    flawlessVerdict: (team: string, season: string, count: number) =>
      `${team} · ${season}, exam mode. All ${count}, from the shirt numbers alone.`,
    /** A passed exam's title on Results, and the share picture's (spec 2026-12-07 §1). */
    passedTitle: 'Exam passed',
    /** Under a failed exam's title. `target` is "19/23", or "19 of 23" spoken. */
    toPass: (target: string) => `Score ${target} to pass.`,
    /** The stamp over an exam's score (spec 2026-12-07 §1, The stamp), drawn in
     *  capitals inside a rectangle. A phrase breaks only between its words, into
     *  lines of up to `sizes.stamp.maxLetters` letters (NICHT / BESTANDEN); a
     *  word longer than that sets smaller, never below 10 pt on Results (8.5 pt on
     *  the picture, `sizes.shareCard.stampScale`). ≤ 16 chars */
    stampFailed: 'Failed',
    /** ≤ 16 chars */
    stampPassed: 'Passed',
    /** ≤ 16 chars */
    stampExcellent: 'Excellent',
    /** ≤ 24 chars: the right players' eyebrow, in capitals. */
    rightCount: (count: number) =>
      count === 1 ? `RIGHT · ${count} PLAYER` : `RIGHT · ${count} PLAYERS`,
    /** ≤ 32 chars with a long club: after a wrong part, what was given. */
    you: (given: string) => `you: ${given}`,
    /** A missed card's part, spoken. `slot` is "Name", "Position", "Club" or "Nationality". */
    partSpoken: {
      right: (slot: string, value: string) => `${slot}: ${value}, right`,
      wrong: (slot: string, right: string, given: string) => `${slot}: ${right}, you said ${given}`,
      dontKnow: (slot: string, right: string) => `${slot}: ${right}, you said Don't know`,
      notAsked: (slot: string, right: string) => `${slot}: ${right}, not asked`,
    },
    /** ≤ 22 chars: the main button after an exam, and the retry icon's spoken name. */
    retake: 'Retake exam',
  },
  reset: {
    /** ≤ 16 chars: a sheet's list heading, in IBM Plex Mono capitals. */
    clears: 'Clears',
    /** ≤ 16 chars: a sheet's list heading, in IBM Plex Mono capitals. */
    keeps: 'Keeps',
    team: {
      /** ≤ 32 chars with "Spain": the sheet's title. */
      title: (team: string) => `Start ${team} over?`,
      /** The line under it; wraps. */
      line: (team: string) => `${team} goes back to unplayed, as if you had never opened it.`,
      /** ≤ 20 chars: the Clears row's label. */
      bestScores: 'Best scores',
      /** ≤ 8 chars: one level's best in that row, in mono: "L1 10". */
      levelScore: (level: number, score: number) => `L${level} ${score}`,
      /** ≤ 12 chars: the exam's best in that row, in mono: "Exam 23". */
      examScore: (score: number) => `Exam ${score}`,
      /** ≤ 56 chars: the Keeps line, when the team is starred. */
      keepsStar: 'Your star, so the team stays in Your squads.',
      /** ≤ 20 chars: the confirm button, in Archivo capitals. */
      confirm: 'Start over',
    },
    all: {
      /** ≤ 24 chars: the Settings row, and the sheet's title without "?". */
      row: 'Clear all scores',
      /** ≤ 56 chars: the line under the row. */
      note: 'Every team back to unplayed. Settings stay.',
      /** ≤ 28 chars: the sheet's title. */
      title: 'Clear all scores?',
      /** The line under it; wraps. */
      line: 'Every team goes back to unplayed. You start the ladders again from level 1.',
      /** ≤ 20 chars: the Clears row's count, in mono: "14 · 5 teams". */
      count: (scores: number, teams: number) =>
        `${scores} · ${teams} ${teams === 1 ? 'team' : 'teams'}`,
      /** ≤ 56 chars: the Keeps line. */
      keepsLine: 'Your starred teams and every setting.',
      /** ≤ 22 chars with 99: the confirm button, in Archivo capitals. */
      confirm: (count: number) => (count === 1 ? 'Clear 1 score' : `Clear ${count} scores`),
    },
    app: {
      /** ≤ 24 chars: the Settings row, and the confirm button. */
      row: `Reset ${ESCUADRA}`,
      /** ≤ 56 chars: the line under the row. */
      note: 'Everything back to how it was on first launch.',
      /** ≤ 24 chars: the sheet's title. */
      title: `Reset ${ESCUADRA}?`,
      /** The line under it; wraps. */
      line: `Everything ${ESCUADRA} keeps on this phone goes back to how it was on first launch.`,
      /** ≤ 40 chars each: the Clears list, except preferences. */
      scores: 'Scores and Continue',
      starred: 'Starred teams',
      /** ≤ 48 chars: the Clears list's longest row. */
      preferences: 'Language, appearance, vibration, Study view',
      tips: 'How to play tips, shown again',
      photos: 'Cached player photos',
      /** The Keeps line; wraps. */
      keepsLine:
        'Your usage statistics choice. The random identifier the statistics use is replaced with a new one.',
    },
  },
  formats: {
    /** "21 Aug 2026". */
    date: ({ day, month, year }: CalendarDate) => `${day} ${MONTHS[month - 1] ?? ''} ${year}`,
    /** "21 August 2026": the privacy pages' "Last updated" date. The app keeps the short one. */
    longDate: ({ day, month, year }: CalendarDate) =>
      `${day} ${MONTHS_LONG[month - 1] ?? ''} ${year}`,
  },
  /** ≤ 3 chars: a position's code on an answer tile, a slot chip, a Study filter pill and a card badge. */
  positionCodes: { GK: 'GK', DF: 'DF', MF: 'MF', FW: 'FW' },
  /** ≤ 11 chars: the word under a position tile's code, and whenever a screen reader names a
   *  position, which it would spell out by its code. */
  positions: { GK: 'Keeper', DF: 'Defender', MF: 'Midfield', FW: 'Forward' },
  /** Slot names, spoken before a slot's value. */
  slots: { NAME: 'Name', POS: 'Position', AGE: 'Age', CLUB: 'Club', NAT: 'Nationality' },
  /** ≤ 6 chars: a slot chip's label above its value, in capitals. */
  slotCodes: { NAME: 'NAME', POS: 'POS', AGE: 'AGE', CLUB: 'CLUB', NAT: 'NAT' },
  round: {
    /** ≤ 12 chars: the prompt row once a question is scored. */
    correct: 'Correct',
    /** ≤ 12 chars: the prompt row once a question is scored. */
    missed: 'Missed',
    whoWears: (no: number) => `Who wears ${no}?`,
    askPosition: 'Position?',
    askClub: 'Which club?',
    askNationality: 'Nationality?',
    /** ≤ 14 chars: the footer button on the last question. */
    seeResults: 'See results',
    /** ≤ 8 chars: the auto-next bar's label before "· tap to skip". */
    next: 'Next',
    /** ≤ 18 chars: the footer button after a right answer with a screen reader on. */
    nextQuestion: 'Next question',
    /** ≤ 18 chars: the footer button after a miss. */
    gotItNext: 'Got it — next',
    /** The auto-next bar: one line of `ctaLabel` at 360 dp, ≤ 26 chars in all. */
    tapToSkip: (label: string) => `${label} · tap to skip`,
    /** A slot chip's screen-reader label, by slot state. */
    slotSpoken: {
      given: (slot: string, value: string) => `${slot}: ${value}`,
      active: (slot: string) => `${slot}: being asked`,
      pending: (slot: string) => `${slot}: asked next`,
      correct: (slot: string, value: string) => `${slot}: ${value}, right`,
      wrong: (slot: string, value: string) => `${slot}: ${value}, the right answer`,
      notAsked: (slot: string, value: string) => `${slot}: ${value}, not asked`,
    },
    /** The close button's spoken name. */
    leave: 'Leave the round',
    shirtNumber: (no: number) => `Shirt number ${no}`,
    /** ≤ 20 chars: the footer before a tap. */
    tapYourAnswer: 'Tap your answer',
    /** The auto-next bar's spoken hint. */
    movesOn: 'Moves on by itself in a moment',
    /** ≤ 8 chars: the tag over the right answer after a miss, in capitals. */
    answerTag: 'Answer',
    /** What a tile adds to its spoken name once answered; '' adds nothing. */
    tileSpoken: {
      idle: '',
      'correct-picked': 'correct',
      'correct-unpicked': 'the right answer',
      'incorrect-picked': 'your pick, wrong',
      'incorrect-other': '',
    },
    questionOf: (n: number, total: number) => `Question ${n} of ${total}`,
    /** The "2/3" beside a multi-part question's prompt, spoken. */
    partOf: (n: number, total: number) => `Part ${n} of ${total}`,
    streak: (count: number) => `Streak: ${count} in a row`,
  },
  study: {
    /** The header's count, unfiltered. */
    players: (count: number) => (count === 1 ? `${count} player` : `${count} players`),
    /** The header's count, filtered. */
    shownOf: (shown: number, total: number) => `${shown} of ${total}`,
    /** Spoken for a member with no shirt number yet. */
    noNumber: 'no number',
    /** Spoken in place of a name while Hide names is on. */
    nameHidden: 'name hidden',
    /** The screen's title. */
    title: 'Squad',
    /** ≤ 12 chars: the toggle, and the switch's constant spoken name. */
    hideNames: 'Hide names',
    showNames: 'Show names',
    /** Spoken labels for the view toggle: no visible budget. */
    showAsList: 'Show as list',
    showAsCards: 'Show as cards',
    /** ≤ 6 chars: the filter pill for every position. */
    all: 'All',
    /** ≤ 14 chars: the dashed pill over a hidden name. */
    tapToReveal: 'Tap to reveal',
    /** A hidden name's spoken hint. */
    revealsName: 'Reveals the name',
  },
  credits: {
    /** The licence's change note, after the author and licence. */
    cropped: CROPPED,
    /** ≤ 8 chars: before the credit under the question. */
    photo: 'Photo:',
    /** The credits sheet's title. */
    title: PHOTO_CREDITS,
    /** ≤ 20 chars: the button that opens it. */
    button: (count: number) => `${PHOTO_CREDITS} · ${count}`,
  },
  results: {
    /** The flawless round's title. */
    flawlessVerdict: (team: string, season: string, level: number) =>
      `${team} · ${season}, level ${level}. Nothing missed.`,
    /** Also the share picture's title for a pass. */
    clearedTitle: (level: number) => `Level ${level} cleared`,
    clearedVerdict: 'You knew most of the starting XI.',
    failTitle: 'These are the ones to learn',
    /** `target` is "8/10". */
    toClear: (target: string, level: number) => `Score ${target} to clear level ${level}.`,
    toUnlock: (target: string, level: number) => `Score ${target} to unlock level ${level}.`,
    /** `target` spoken in words: a screen reader can read "8/10" as a date. */
    targetSpoken: (correct: number, total: number) => `${correct} of ${total}`,
    /** A missed card's line when the name was wrong. */
    youPicked: (picked: string) => `You picked ${picked}`,
    nameRight: 'Name right',
    nameAndPositionRight: 'Name and position right',
    /** A missed card's line after a later part, following "Name right · ". */
    wrongPart: {
      position: (right: string, picked: string) => `position is ${right}, you said ${picked}`,
      club: (right: string, picked: string) => `club is ${right}, you said ${picked}`,
      nationality: (right: string, picked: string) => `nationality is ${right}, you said ${picked}`,
    },
    /** The close button's spoken name. */
    close: 'Close, choose a different team',
    /** ≤ 22 chars: the outline button. */
    studySquad: 'Study this squad',
    /** ≤ 22 chars: the main button, and the retry icon's spoken name. */
    retry: 'Retry this round',
    /** ≤ 22 chars: the main button after a pass. */
    playLevel: (level: number) => `Play level ${level}`,
    /** ≤ 22 chars: the main button after level 3. */
    chooseTeam: 'Choose different team',
    /** ≤ 24 chars: the missed list's eyebrow, in capitals. */
    missedCount: (count: number) =>
      count === 1 ? `MISSED · ${count} PLAYER` : `MISSED · ${count} PLAYERS`,
    /** ≤ 14 chars: beside that eyebrow. */
    swipeForAll: 'Swipe for all',
    /** ≤ 24 chars: the flawless roster's eyebrow, in capitals. */
    nothingMissed: (count: number) => `ALL ${count} · NOTHING MISSED`,
    /** The round strip, spoken. */
    roundSpoken: (right: number, total: number) => `Round: ${right} of ${total} right`,
    /** ≤ 10 chars: the time box's label, in mono capitals. */
    time: 'Time',
    /** ≤ 12 chars each: the best box's label, the label for the best this round
     *  beat and the tag beside a time that set a new best, in mono capitals. */
    yourBest: 'Your best',
    before: 'Before',
    newBest: 'New best',
    /** The box, spoken; `time` from `common.timeSpoken`. */
    timeSpoken: (time: string) => `Time: ${time}`,
    bestSpoken: (correct: number, total: number, time: string | null) =>
      time === null
        ? `Your best: ${correct} of ${total}`
        : `Your best: ${correct} of ${total}, in ${time}`,
    beforeSpoken: (correct: number, total: number, time: string | null) =>
      time === null
        ? `Before: ${correct} of ${total}`
        : `Before: ${correct} of ${total}, in ${time}`,
  },
  share: {
    /** The share sheet's title, the results Share button's label, Android's share dialog. */
    title: 'Share your round',
    /** The share picture's title below a pass: it speaks to whoever receives it. */
    stillLearning: 'Still learning',
    /** The share picture's question to its receiver. */
    question: (team: string) => `Can you name ${possessive(team)} squad?`,
    /** ≤ 8 chars each: the format switch. */
    image: 'Image',
    text: 'Text',
    /** ≤ 10 chars: under the chat-bubble preview. */
    preview: 'Preview',
    /** ≤ 2 lines at 360 dp: the hint under the preview (its slot is two lines tall). */
    imageHint: 'Story-sized picture. No player photos, no names — friends can still play it.',
    /** ≤ 2 lines at 360 dp: the hint under the preview (its slot is two lines tall). */
    textHint: 'The score grid for group chats, with a link to the app.',
    /** ≤ 16 chars: the submit button. */
    shareImage: 'Share image',
    shareText: 'Share text',
    /** The share picture, spoken. */
    pictureSpoken: (eyebrow: string, correct: number, total: number, title: string) =>
      `Share picture: ${eyebrow}. ${correct} of ${total}. ${title}.`,
  },
  ladder: {
    /** Under a locked rung. `target` is "8/10". */
    unlockHint: (target: string, level: number) => `Score ${target} on L${level}`,
    /** Spoken, so the numbers are words: no "8/10" (read as a date) or "L2". */
    rungLocked: (title: string, correct: number, total: number, level: number) =>
      `${title}, locked, score ${correct} of ${total} on level ${level}`,
    rungBest: (title: string, correct: number, total: number) =>
      `${title}, best ${correct} of ${total}`,
    /** Titles ≤ 18 chars: a rung's title. Descriptions wrap. */
    levels: {
      1: {
        title: 'Name from Number',
        description: 'Given a shirt number, pick the player from 4 options.',
      },
      2: {
        title: 'Name + Position',
        // The codes GK, DF, MF and FW must match the position chips' codes in
        // each language (#144 makes the codes translatable; #145 writes them).
        description: 'Pick the name, then the position — GK, DF, MF, or FW.',
      },
      3: {
        title: 'Full Profile',
        /** A club squad's third part is the player's nationality. */
        descriptionClub: 'Name from 6 options, then position, then nationality.',
        /** A nation squad's third part is the player's club. */
        descriptionNation: 'Name from 6 options, then position, then club.',
      },
    },
    /** ≤ 20 chars: the Study pill. */
    studySquad: 'Study This Squad',
    /** The staleness footnote; `date` from `formatLastUpdated`. */
    updated: (date: string) => `Updated ${date} · Wikipedia`,
    /** ≤ 20 chars: the label over the rungs, in mono capitals. */
    heading: 'The ladder',
    /** ≤ 16 chars: a nation's hero line, before the season, in mono capitals. */
    nationalTeam: 'National team',
    /** ≤ 14 chars: under a compact rung's score of 8 or 9, in mono capitals. */
    cleared: 'Cleared',
    /** ≤ 22 chars: the focused card's status line before a first round, in mono capitals. */
    notPlayed: 'Not played yet',
    /** ≤ 22 chars: the focused card's status line, in mono capitals. */
    yourBest: (correct: number, total: number) => `Your best · ${correct}/${total}`,
    /** Spoken, so the numbers are words: no "6/10" (read as a date). */
    yourBestSpoken: (correct: number, total: number) => `Your best, ${correct} of ${total}`,
    /** ≤ 16 chars: the focused card's button, in display capitals. */
    playLevel: (level: number) => `Play level ${level}`,
    /** A cleared compact rung, spoken. */
    rungCleared: (title: string, correct: number, total: number) =>
      `${title}, best ${correct} of ${total}, cleared`,
    /** A 10/10 compact rung, spoken. "a la escuadra" is never translated. */
    rungEscuadra: (title: string, correct: number, total: number) =>
      `${title}, best ${correct} of ${total}, ${A_LA_ESCUADRA}`,
    /** Spoken: Difficulty's star toggle (#179), read with its state, "on" or "off". */
    star: 'One of your squads',
    /** ≤ 24 chars: the focused card's status line when its best is outdated (#180), in mono capitals. */
    bestOutdated: (correct: number, total: number) => `Best ${correct}/${total} · Outdated`,
    /** Spoken, so the numbers are words: no "6/10" (read as a date). */
    bestOutdatedSpoken: (correct: number, total: number) => `Best ${correct} of ${total}, outdated`,
    /** An outdated compact rung, spoken. */
    rungOutdated: (title: string, correct: number, total: number) =>
      `${title}, best ${correct} of ${total}, outdated`,
    /** ≤ 80 chars: under "The ladder" when a score is outdated; `date` from
     *  `formatLastUpdated`. It may wrap to two lines. */
    squadUpdated: (date: string) => `Squad updated ${date}. Grey scores are from before.`,
    /** The eraser's spoken name, beside Study on a team's Difficulty screen (#197). */
    startOver: (team: string) => `Start ${team} over`,
  },
  picker: {
    /** ≤ 6 chars: the league pill that clears the filter. */
    allLeagues: 'All',
    /** ≤ 22 chars: the title, in display capitals; it may wrap to two lines. */
    title: 'Pick your squad',
    /** ≤ 14 chars: the top bar's count of every squad, in mono capitals. */
    squadCount: (count: number) => (count === 1 ? `${count} squad` : `${count} squads`),
    /** ≤ 12 chars each: a tab, in display capitals, beside its count. */
    clubs: 'Clubs',
    nations: 'Nations',
    /** ≤ 16 chars: the clubs list's caption with no league picked, in mono capitals. */
    allClubs: 'All clubs',
    /** ≤ 6 chars: the confederation pill that clears the filter on Nations. */
    allConfederations: 'All',
    /** A confederation pill's region, spoken after its acronym: "UEFA, Europe". */
    regions: {
      UEFA: 'Europe',
      CONMEBOL: 'South America',
      CONCACAF: 'North and Central America and the Caribbean',
      CAF: 'Africa',
      AFC: 'Asia',
      OFC: 'Oceania',
    },
    /** ≤ 22 chars: the nations list's caption with no confederation picked, in mono capitals. */
    allNations: 'All nations',
    /** The nations list's caption, beside the first letter: the confederation, or "All nations". */
    nationsCaption: (name: string) => `${name} · A–Z`,
    /** The clubs list's caption: the league (or "All clubs") and how many it lists. */
    listCaption: (name: string, count: number) => `${name} · ${count}`,
    /** A played row's score block, spoken after the team's name. */
    bestSpoken: (level: number, correct: number, total: number) =>
      `Level ${level}, best ${correct} of ${total}`,
    /** The same, for a best set before the squad was updated (#180). */
    bestOutdatedSpoken: (level: number, correct: number, total: number) =>
      `Level ${level}, best ${correct} of ${total}, outdated`,
    /** An exam best's score block, spoken after the team's name (2.1.0). */
    examBestSpoken: (correct: number, total: number) => `Exam mode, best ${correct} of ${total}`,
    /** The same, for an outdated exam best. */
    examBestOutdatedSpoken: (correct: number, total: number) =>
      `Exam mode, best ${correct} of ${total}, outdated`,
    /** The search field's placeholder and spoken name. */
    search: 'Search teams',
    clearSearch: 'Clear search',
    noTeams: 'No teams found',
    noResults: (query: string) => `No results for "${query}"`,
    /** ≤ 22 chars: the caption over the tab's starred teams (#179), in mono capitals. */
    yourSquads: 'Your squads',
  },
  store: {
    /** The Play Store feature graphic's tagline. */
    tagline: 'Learn every squad',
  },
  about: {
    title: 'About',
    /** Affiliation, then crests. */
    intro: [
      `${ESCUADRA} is an independent, unofficial app. It is not affiliated with, endorsed by, or associated with FIFA, UEFA or any other confederation, any league, any national football association, or any club. Club, national team and confederation names are used for identification only and remain the property of their respective owners. ${ESCUADRA} is also not affiliated with or endorsed by the Wikimedia Foundation, or by any player shown in a photo.`,
      `${ESCUADRA} identifies teams by their names and colours, and never shows club crests, badges or logos itself. A player photo can still show one, on a shirt or in the background, because it is part of the original photo. Those marks belong to their owners, and their appearance does not mean that any club, sponsor or brand endorses ${ESCUADRA}.`,
    ],
    credits: {
      heading: 'Data and image credits',
      sections: [
        {
          heading: 'Squad data',
          paragraphs: [
            'Squad data is compiled from Wikipedia and Wikidata and reflects the season shown on each team. Wikipedia content is available under CC BY-SA. Wikidata is available under CC0.',
          ],
        },
        {
          heading: 'Player photos',
          paragraphs: [
            "Player photos come from Wikimedia Commons. Each one is either in the public domain or used under the licence it carries on Commons: CC BY-SA, CC BY, CC0 or Commons' own Attribution licence. Photos are cropped to fill the space they appear in. On the question screen, a photo too small to fill the space is shown whole instead, over an enlarged, darkened copy of itself that fills it. Where the app's text sits over a photo, the app shades that part of the screen, and it dims the photo after a wrong answer. The photo files themselves are not edited. Not every player has a photo.",
            `The author, the licence and the word "${CROPPED}" appear under the question for as long as a photo is on screen, and again under "${PHOTO_CREDITS}" in the results, for every photo the round showed, and at the end of the Study screen, for every player it lists. Tap the author for the photo's page on Wikimedia Commons, or the licence for its terms.`,
          ],
        },
        {
          heading: 'Flags and fonts',
          paragraphs: [
            'Flag images are from flagpedia.net and are in the public domain. The Inter, IBM Plex Mono and Archivo typefaces are used under the SIL Open Font License 1.1.',
          ],
        },
        {
          heading: 'Country names',
          paragraphs: [
            `Most country names in languages other than English come from the Unicode CLDR project and are used under the Unicode License v3. The rest were written for ${ESCUADRA}.`,
          ],
        },
      ],
    },
    /** Settings or About → Licences: the page of licence notices. The notices stay in English. */
    licences: {
      /** ≤ 16 chars: the row at the end of the credits, and the page's title. */
      label: 'Licences',
      /** Above the notices, which are never translated. */
      originalLanguage: 'Licence texts are shown as written, in English.',
      /** ≤ 24 chars: a section of the page, in small capitals. */
      countryNames: 'Country names',
      fonts: 'Fonts',
      software: 'Software',
    },
    privacy: {
      heading: 'Privacy',
      /** Set in emphasis. */
      lead: `${ESCUADRA} has no account, no sign-in and no advertising, and it never asks for your name, email or any contact details.`,
      paragraphs: [
        'Your scores and settings are saved on your device. The only things that leave it are the ones described below, and none of them is linked to who you are.',
      ],
      sections: [
        {
          heading: 'Player photos',
          paragraphs: [
            `${ESCUADRA} does not ship player photos. They are loaded from Wikimedia Commons, run by the Wikimedia Foundation: a round's photos when the round starts, and a squad's photos on the Study screen as you scroll. Like any website, Wikimedia receives your device's IP address and the details of each request, including which photos were asked for, and so which players are in your round or squad. ${ESCUADRA} sends nothing else to Wikimedia, and Wikimedia's own privacy policy applies to what it receives.`,
            "Photos already loaded may be kept in the app's cache on your device so that they appear faster. Without a connection the quiz works as usual and shows the team's colours and the shirt number in place of any photo not already in that cache.",
            `Tapping a photo credit opens the photo's Wikimedia Commons page, or its licence on the Creative Commons website, in an in-app browser. Those sites have their own privacy policies, and ${ESCUADRA} cannot see what you do there.`,
          ],
        },
        {
          heading: 'Sharing',
          paragraphs: [
            `Sharing a result creates a picture or a short text on your device and passes it to the app you pick in your phone's share menu. ${ESCUADRA} does not see, send or keep what you share.`,
          ],
        },
        {
          heading: 'Anonymous usage statistics',
          paragraphs: [
            `${ESCUADRA} sends anonymous usage statistics to TelemetryDeck, an analytics service, unless you switch "${USAGE_STATISTICS}" off in the app's Settings. Each one carries a hashed form of a random identifier created for these statistics (separate from the one the app-update check uses), a random session code, the time the statistic was made, the app's version and the update it is running (and on iOS its build number), whether your phone runs iOS or Android and the main version of its system, and the app's language. The session code is new each time the app starts or comes back after five minutes or more in the background, and when you switch "${USAGE_STATISTICS}" back on. Like any online service, TelemetryDeck also receives your device's IP address and the standard technical details of each request, which on iOS include the app's build number and your device's full system version. TelemetryDeck's own privacy policy applies to what it receives. The identifier and the session code are random, not derived from your device, and not linked to you or your accounts. Neither ${ESCUADRA} nor the developer shares them or the statistics with anyone else.`,
            `Without a connection, statistics wait on your device and are sent once there is one. Only the newest 500 are kept, and any older than 30 days are deleted unsent. Switching "${USAGE_STATISTICS}" off deletes the ones waiting, and none are made while it is off. The statistic for Reset ${ESCUADRA} is sent straight away, before the reset, so without a connection it is lost.`,
            `The statistics are: a session started; the app was started, with whether its language follows your phone's or was chosen in the app, your appearance setting, whether vibration is on, whether your phone is set to reduce motion, roughly how large your text is, and roughly how many teams you have starred and how many you have played; a team's screen was opened, with the team, whether it is a club or a nation, whether you came from Continue, Your squads or the team list, and whether you had searched; a round started, with the team, whether it is a club or a nation, the difficulty level or Exam mode, and whether it began from the team's screen, or, after a round, from Retry this round, Retake exam or Play level 2 or 3; a round finished, with the team, whether it is a club or a nation, the level, the score, whether it was ${A_LA_ESCUADRA}, your best score for that team and level before it, how many questions were missed on the name, the position and the club or nationality, roughly how long it took, and for an exam how many players it asked and how many you answered "Don't know"; a round was left before its end, with the team, whether it is a club or a nation, the level, the question reached, the score so far and roughly how long it took, and for an exam how many players it asks; the Study screen was opened, with the team, whether it is a club or a nation, where you opened it from and whether it shows cards or a list; Hide names was switched on, with the team and whether it is a club or a nation; a screen's How to play tips were closed, with which screen and whether you skipped them; the opening animation was tapped through; a result was passed to your phone's share menu, with the team, whether it is a club or a nation, the level, the score and whether it was a picture or text; a search in the team list found nothing, with whether it was among clubs or nations; and scores were reset, with whether it was one team (and which), all scores or everything. They name a team only by the app's own code for it, and never include player names, your answers or anything you type.`,
          ],
        },
        {
          heading: 'App updates',
          paragraphs: [
            `When ${ESCUADRA} starts, it checks whether a newer version of the app is available from Expo, the service that delivers its updates. The check sends what is needed to deliver the right update: your device's operating system, the app's version and project, and a random identifier created for this installation. ${ESCUADRA} does not link the identifier to you or to anything you do in the app. If the app crashed or failed to load an update while starting up, the next check also sends Expo the technical error message from that failure. Like any online service, Expo also receives your device's IP address with each check. Without a connection, the app skips the check and works as usual.`,
          ],
        },
        {
          heading: 'What is stored on your device',
          paragraphs: [
            `${ESCUADRA} saves twelve things locally, on your device: your best score, and its time, for each team, difficulty level and Exam mode, from which it works out which levels you have completed; the last team and level or Exam mode you played; the teams you have starred; your appearance preference (Match phone, Light or Dark); your language choice; whether vibration is on; whether the Study screen shows cards or a list; which screens have shown you their How to play tips, and whether you skipped them; which app version last asked your phone to show a rating prompt; usage statistics waiting to be sent; your choice about usage statistics; and the random identifier those statistics use. The app-update check also keeps its own random identifier on your device.`,
            `This data lives in the app's own private storage. Of the twelve, ${ESCUADRA} itself sends some off your device, and only while usage statistics are on: the identifier, in hashed form, with each statistic; your language with each statistic; your appearance and vibration choices when the app starts; your Study view choice when you open the Study screen; the team and level or Exam mode of each round you play, and your best score for it when you finish it; which screens' How to play tips you closed, and whether you skipped them; roughly how many teams you have starred and how many you have played; and the statistics waiting to be sent. Deleting the app deletes all of it from your device, along with any cached photos. You can also erase it: one team's scores from that team's screen, or, in Settings under Your data, all your scores or, with Reset ${ESCUADRA}, everything listed above and any cached photos, except your choice about usage statistics, the app version that last asked your phone to show a rating prompt, and the app-update check's identifier. Reset ${ESCUADRA} gives usage statistics a new random identifier. ${ESCUADRA} keeps no backup or sync of its own, but your device's backups (on iOS, to iCloud or a computer; on Android, to Google) may include this data. The developer has no access to this storage.`,
          ],
        },
        {
          heading: 'Crash reports',
          paragraphs: [
            `If you allow your device to share diagnostics, Apple (on iOS) or Google (on Android) may share anonymised crash reports with the developer. That is handled by Apple or Google and controlled in your device settings. Apart from the error message the app-update check may send after a failed start, ${ESCUADRA} itself sends no crash reports.`,
          ],
        },
        {
          heading: 'Children',
          paragraphs: [
            `${ESCUADRA} has no account and asks for no personal information from anyone, including children. Usage statistics are anonymous and can be switched off at any time.`,
          ],
        },
      ],
    },
    /** The web privacy pages (#146), rendered by scripts/privacy-pages.ts.
     *  Never shown in the app. The page's nav uses `privacy.heading`. */
    site: {
      /** The page's title and heading. */
      title: 'Privacy policy',
      updated: (date: string) => `Last updated: ${date}`,
      /** Under the date: the app versions this page covers, as "2.0". */
      appliesTo: (version: string) => `This policy applies to ${ESCUADRA} ${version} and later.`,
      /** A superseded policy's line, once a later version has its own pages:
       *  "This policy applies to Escuadra 2.0." (scripts/privacy-pages.ts). */
      appliesToOnly: (version: string) => `This policy applies to ${ESCUADRA} ${version}.`,
      /** The link after it, to the previous policy's page in the same language (privacy.html for 2.0). */
      earlierVersions: 'Privacy policy for earlier versions',
      /** The spoken name of the Escuadra link in the header. */
      home: `${ESCUADRA} home`,
      /** The spoken name of the list of languages. */
      languages: 'Language',
      nav: {
        home: 'Home',
        support: 'Support',
        /** The spoken name of the list of links in the header. */
        utility: 'Utility',
        /** The spoken name of the list of links in the footer. */
        footer: 'Footer',
      },
      theme: {
        light: 'Light',
        dark: 'Dark',
        toLight: 'Switch to light theme',
        toDark: 'Switch to dark theme',
      },
      releaseStatus: 'Now on the App Store and Google Play',
    },
  },
};

export type Messages = typeof en;
