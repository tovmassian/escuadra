// The site's Italian words (#280): en.mjs's shape. Reused word for word from main:
// store/listing/it.md (the promotional text, the description's sentences, the
// affiliation line), i18n/it.ts (positions and their codes, Settings' labels, level
// names, Copri i nomi, Sto imparando, Chi ha il numero, Scegli la risposta, the site's
// labels) and i18n/countries.ts. The FRESH lines (fresh.mjs) are written afresh; the
// owner picks them.
// Italian as i18n/it.ts writes it: the player is "tu", a round is a "partita", the
// squad is the "rosa", Escuadra is "l’app" (feminine); apostrophes are ’, quotes “ ”.
export default {
  meta: {
    homeTitle: 'Escuadra — impara le rose del calcio numero per numero',
    homeDescription:
      'Chi ha il numero 7? Impara le rose di tutti i club dei cinque principali campionati europei e di oltre 150 nazionali in partite veloci, poi scopri chi hai sbagliato.',
    supportTitle: 'Assistenza — Escuadra',
  },
  layout: {
    homeLabel: 'Home page di Escuadra',
    utilityNav: 'Collegamenti rapidi',
    footerNav: 'Piè di pagina',
    language: 'Lingua',
    languageCurrent: 'Lingua: {name}',
    nav: {
      try: 'Prova una domanda',
      how: 'Come funziona',
      squads: 'Squadre',
      support: 'Assistenza',
      privacy: 'Privacy',
      privacyPolicy: 'Informativa sulla privacy',
      privacy1x: 'Informativa sulla privacy di Escuadra 1.x',
      home: 'Home',
      report: 'Segnala un problema',
    },
    getApp: 'Scarica l’app',
    theme: {
      light: 'Chiaro',
      dark: 'Scuro',
      toLight: 'Passa al tema chiaro',
      toDark: 'Passa al tema scuro',
    },
    releaseStatus: 'Ora disponibile su App Store e Google Play',
    badges: { appStore: 'Scarica su App Store', googlePlay: 'Disponibile su Google Play' },
  },
  home: {
    hero: {
      eyebrow: 'Quiz sulle rose del calcio',
      title: 'Chi ha il numero 7?',
      lead: 'Conosci ogni numero. Impara le rose di tutti i club dei cinque principali campionati europei e di oltre 150 nazionali in partite lampo.',
      tryLink: 'Oppure prova una domanda qui',
    },
    try: {
      eyebrow: 'Provane una · Livello 1',
      title: 'Un numero.<br />Quattro nomi.',
      body: 'Ecco come si gioca: un numero di maglia e qualche indizio, poi scegli il giocatore. Qui le domande sono tre; nell’app sono dieci a partita, con la squadra che vuoi.',
      level: 'Livello 1',
      nameKey: 'Nome',
      positionKey: 'Ruolo',
      ageKey: 'Età',
      resultEyebrow: 'La tua partita · 3 domande',
      playAgain: 'Rigioca la partita',
    },
    credits: {
      title: 'Crediti foto · 3',
      cropped: 'ritagliata',
    },
    how: {
      eyebrow: 'I livelli',
      title: 'Un livello alla volta,<br />squadra per squadra.',
      startHere: 'Inizia da qui',
      lockedSpoken: 'Bloccato: fai 8 su 10 al livello {level}',
      locked: '8/10 al liv. {level}',
      levels: [
        { title: 'Nome dal numero', body: 'Dato il numero di maglia, scegli il giocatore tra 4 opzioni.' },
        { title: 'Nome e ruolo', body: 'Scegli il nome, poi il ruolo: portiere, difensore, centrocampista o attaccante.' },
        {
          title: 'Profilo completo',
          body: 'Scegli il nome tra 6 opzioni, poi il ruolo, poi la nazionalità o, per una nazionale, il club.',
        },
      ],
      note: 'Ogni domanda vale un punto. Ai livelli 2 e 3 prendi il punto solo se tutte le parti sono giuste.',
      exam: {
        tag: 'Sempre disponibile',
        title: 'Modalità esame',
        body: 'Tutta la rosa solo con i numeri di maglia, senza foto né aiuti; devi sapere a memoria nome, ruolo e club o nazionalità di ogni giocatore. Durante l’esame non sai se una risposta è giusta; tutti i risultati ti vengono mostrati alla fine.',
        pass: 'Un giocatore conta solo se tutte le parti sono giuste. Per superare l’esame devi indovinare l’80% della rosa; se indovini tutti i giocatori, è a la escuadra.',
        stamp: 'Superato',
      },
    },
    misses: {
      eyebrow: 'Risultati e Rosa',
      title: 'Sbagliando s’impara.',
      body: [
        'Dopo ogni partita, ripassa i giocatori che hai sbagliato o studia tutta la rosa, poi torna e fai bottino pieno.',
      ],
      stackLabel: 'Real Madrid · 2026/27 · Livello 2 · 7/10',
      missedOf: 'Errore {n} di 3',
      missedPart: { name: 'Sbagliato · nome', position: 'Sbagliato · ruolo' },
    },
    squads: {
      eyebrow: 'Cosa contiene',
      title: 'Dal tuo club<br />alla tua nazionale.',
      stats: [
        { title: 'Club', body: 'Tutti i club dei cinque principali campionati europei.' },
        { title: 'Nazionali', body: 'Da tutte e sei le confederazioni.' },
        { title: 'Lingue', body: 'English, Español, Français, Italiano e Deutsch.' },
      ],
      clubsLabel: 'Alcuni dei club presenti in Escuadra',
      nationsLabel: 'Alcune delle nazionali presenti in Escuadra',
    },
    share: {
      pictureLabel:
        'Immagine da condividere creata da Escuadra: Barcelona, 2026/27, livello 1, 10 su 10, a la escuadra. I dieci numeri di maglia e “Barcelona: conosci tutta la rosa?”',
      meta: 'Barcelona · 2026/27 · Livello 1',
      question: 'Barcelona: conosci tutta la rosa?',
      eyebrow: 'Dieci su dieci',
      title: 'Una partita senza errori ha un nome.',
      body: [
        'In spagnolo, un tiro all’incrocio dei pali. Fai dieci su dieci ed Escuadra te lo dice.',
        'Poi condividi il risultato e fai vedere a tutti che conosci la rosa a menadito.',
      ],
    },
    promises: {
      eyebrow: 'Gioca ovunque',
      title: 'La tua rosa,<br />in tasca.',
      items: ['Nessuna pubblicità', 'Funziona offline', 'Disponibile in 5 lingue'],
    },
    get: {
      title: 'Conosci la rosa<br />a menadito.',
    },
    footer: {
      escuadraHeading: 'Escuadra',
      helpHeading: 'Aiuto',
      affiliation:
        'Escuadra è uno strumento di studio indipendente e non ufficiale. Non è affiliato né collegato ad alcuna confederazione, lega o competizione, ad alcuna federazione calcistica nazionale, ad alcun club o alla Wikimedia Foundation, né è approvato da nessuno di essi, e nessun giocatore mostrato in una foto lo approva. I nomi di club, nazionali e confederazioni sono usati solo per identificarli. Appartengono ai rispettivi proprietari, come gli eventuali segni distintivi dei club visibili nelle foto dei giocatori.',
    },
  },
  support: {
    eyebrow: 'Assistenza',
    title: 'Qualcosa<br />non va?',
    lead: 'Un bug, un numero di maglia sbagliato, una squadra che vorresti trovare nell’app? Il canale migliore per contattare lo sviluppatore è GitHub Issues. Racconta cosa è successo, su quale telefono e con quale squadra.',
    cta: 'Apri una segnalazione su GitHub',
    ctaNote: 'Per aprire una segnalazione serve un account GitHub gratuito.',
    kinds: [
      { title: 'Segnala un bug', sub: 'Cosa hai toccato e cosa è successo' },
      { title: 'Correggi una rosa', sub: 'La squadra, il giocatore, il numero giusto' },
      { title: 'Proponi una squadra o una funzione', sub: 'Quello che ti aiuterebbe a imparare' },
    ],
    faqEyebrow: 'Domande',
    faqTitle: 'Prima di scrivere',
    faq: [
      {
        q: 'Come sblocco i livelli 2 e 3?',
        a: 'Fai 8 su 10 al livello 1 per sbloccare il livello 2, e 8 su 10 al livello 2 per sbloccare il livello 3. I livelli si sbloccano squadra per squadra.',
      },
      {
        q: 'Perché la modalità esame non mi dice se ho risposto giusto?',
        a: 'È voluto, come in un vero esame: prima rispondi per tutta la rosa, poi i risultati mostrano ogni giocatore e, dove hai sbagliato, la tua risposta. La modalità esame è sempre disponibile, sotto i livelli, nella schermata di una squadra.',
      },
      {
        q: 'Perché alcuni giocatori non hanno la foto?',
        a: 'Le foto provengono da Wikimedia Commons: un giocatore ha la foto solo se su Commons ce n’è una con una licenza che Escuadra può usare. Se non c’è, o se sei offline e la foto non è ancora stata caricata, la domanda mostra invece i colori della squadra e il numero di maglia.',
      },
      {
        q: 'Escuadra funziona offline?',
        a: 'Sì. Tutte le rose sono salvate sul tuo telefono, quindi il quiz funziona anche senza connessione. Le foto si caricano da Wikimedia Commons quando sei online.',
      },
      {
        q: 'Un numero di maglia o un giocatore sembra sbagliato.',
        a: 'Le rose sono raccolte da Wikipedia e Wikidata, e ogni squadra indica quando è stata aggiornata l’ultima volta. Se qualcosa non è aggiornato, apri una segnalazione indicando la squadra e il giocatore.',
      },
      {
        q: 'Come cambio la lingua?',
        a: 'Escuadra segue la lingua del tuo telefono. Per sceglierne un’altra, apri <b>Impostazioni</b> e poi <b>Lingua</b>: English, Español, Français, Italiano o Deutsch.',
      },
      {
        q: 'Come disattivo le statistiche d’uso?',
        a: 'Apri <b>Impostazioni</b> e disattiva <b>Statistiche d’uso</b>. In Info, nell’app, trovi tutto ciò che esce dal tuo dispositivo, e lo trovi anche nell’<a href="{privacy}">informativa sulla privacy</a>.',
      },
      {
        q: 'Come ricomincio da zero?',
        a: 'Nella schermata di una squadra, il pulsante con la gomma apre <b>Ricomincia da zero</b>, che riporta quella squadra a “Non ancora giocato”. In Impostazioni, <b>Cancella tutti i record</b> fa lo stesso per tutte le squadre, e <b>Ripristina Escuadra</b> fa tornare tutto com’era al primo avvio.',
      },
    ],
  },
  countries: {
    ESP: 'Spagna', ARG: 'Argentina', BRA: 'Brasile', FRA: 'Francia', ENG: 'Inghilterra',
    JPN: 'Giappone', GER: 'Germania', SEN: 'Senegal', ITA: 'Italia', MEX: 'Messico',
    POR: 'Portogallo', KOR: 'Corea del Sud', NED: 'Paesi Bassi', NGA: 'Nigeria',
    USA: 'Stati Uniti', CRO: 'Croazia', URU: 'Uruguay', EGY: 'Egitto', COL: 'Colombia',
    AUS: 'Australia', CAN: 'Canada', GHA: 'Ghana', ARM: 'Armenia', SVN: 'Slovenia', DEN: 'Danimarca',
  },
  teaser: {
    positions: { GK: 'Portiere', DF: 'Difensore', MF: 'Centrocampo', FW: 'Attaccante' },
    positionCodes: { GK: 'POR', DF: 'DIF', MF: 'CEN', FW: 'ATT' },
    clueCodes: { club: 'Club', nat: 'Naz' },
    clueSpoken: { club: 'Club', nat: 'Nazionalità' },
    spoken: {
      name: 'Nome: {name}.',
      beingAsked: 'da indovinare',
      clues: 'Ruolo: {position}. Età: {age}. {clueLabel}: {clue}.',
      question: 'Domanda {n} di {total}. {team}. Chi ha il numero {number}? {clues}',
      score: 'Punteggio: {score} su {answered}',
      result: '{score} su {total}',
    },
    whoWears: 'Chi ha il numero {number}?',
    hint: {
      tap: 'Scegli la risposta',
      right: 'Giusto. Arriva la prossima…',
      rightLast: 'Giusto. Ora il tuo risultato…',
    },
    next: 'Avanti',
    seeRound: 'Vedi il tuo risultato',
    live: {
      right: 'Giusto: {answer}.',
      wrong: 'Sbagliato. Il numero {number} è {answer}.',
      round: 'La tua partita: {score} su {total}. {title}.',
    },
    titles: { perfect: 'A la escuadra', learning: 'Sto imparando' },
    resultCopy: {
      perfect: 'Tre su tre. Nell’app ogni partita ha dieci domande, e puoi scegliere tra {clubs} club e {nations} nazionali.',
      learning:
        'Ecco quelli da imparare. Nell’app ogni partita ha dieci domande, puoi scegliere tra {clubs} club e {nations} nazionali, e ogni errore ti aspetta nella schermata dei risultati.',
    },
  },
};

// Italian says "Privacy" and "Home" too, as i18n/it.ts and privacy/2/it.html do.
export const SAME_AS_ENGLISH = ['layout.nav.privacy', 'layout.nav.home'];
