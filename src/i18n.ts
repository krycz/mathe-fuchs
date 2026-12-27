import type { Difficulty, Language } from './types';

export interface TranslationPack {
  htmlLang: string;
  appTitle: string;
  countryBadge: string;
  parentControls: string;
  backToPractice: string;
  switchLangLabel: string;
  helpLabel: string;
  signIn: string;
  signOut: string;
  savingSignInHint: string;
  openInBrowser: string;
  savedLabel: string;
  syncingLabel: string;
  reconnectingLabel: string;
  sessionExpiredLabel: string;
  sessionExpiredPrompt: string;
  signInAgain: string;
  guestBadge: string;
  guestPrompt: string;
  childSelectorAria: string;
  addChildShort: string;
  addChildTitle: string;
  childNamePlaceholder: string;
  chooseAvatar: string;
  chooseGradeLabel: string;
  curriculumHeading: string;
  curriculumHint: string;
  save: string;
  cancel: string;
  rename: string;
  delete: string;
  confirmDelete: string;
  editChildSettings: string;
  noChildrenDeleteHint: string;
  starsLabel: string;
  streakLabel: string;
  bestStreakLabel: string;
  levelBadge: (d: Difficulty) => string;
  allowBridgingTitle: string;
  allowBridgingDesc: string;
  allowRemaindersTitle: string;
  allowRemaindersDesc: string;
  timesTablesHeading: string;
  timesTablesHint: string;
  timesTablesPresetAll: string;
  timesTablesPresetCore: string;
  timesTablesPresetHard: string;
  timesTableChip: (n: number) => string;
  categoriesHeading: string;
  coreCategoriesSubheading: string;
  extraCategoriesSubheading: string;
  extraCategoriesHint: string;
  categoriesMinOne: string;
  manageChildrenHeading: string;
  settingsPerChildHint: string;
  twentyFrameLabel: string;
  twentyFrameTapHint: string;
  clearTapDots: string;
  dotStates: {
    empty: string;
    red: string;
    blue: string;
    crossed: string;
    marked: string;
  };
  doubleLabel: string;
  halfLabel: string;
  compareLabel: string;
  coinsLabel: (unit: 'Fr.' | 'Rp.') => string;
  swissMoneyMixedLabel: string;
  placeValueLabel: string;
  hundredsShort: string;
  tensShort: string;
  onesShort: string;
  numberLineLabel: string;
  hundredArrayLabel: string;
  pyramidLabel: string;
  clockStartLabel: string;
  clockEndLabel: string;
  diceRuleHint: string;
  quotientLabel: string;
  remainderLabel: string;
  switchToRemainderBtn: string;
  switchToQuotientBtn: string;
  switchToRemainderShort: string;
  switchToQuotientShort: string;
  hintShort: string;
  hideHintShort: string;
  hideHint: string;
  clearBtn: string;
  checkBtn: string;
  nextBtn: string;
  greatJob: string[];
  /** Avatar-specific praise (keyed by avatar emoji), mixed into the greatJob pool. */
  avatarPraise: Record<string, string>;
  firstTryBonus: string;
  secondTryStar: string;
  tabs: {
    settings: string;
    progress: string;
  };
  progressFilterAll: string;
  progressFilterAria: string;
  retrySave: string;
  unsavedResults: (n: number) => string;
  kpiSolved: string;
  kpiFirstTry: string;
  kpiAvgTime: string;
  kpiStars: string;
  weakSpotTitle: string;
  weakSpotDesc: (cats: string) => string;
  byCategoryTitle: string;
  last10DaysTitle: string;
  recentAttemptsTitle: string;
  noAttemptsYet: string;
  exportCsv: string;
  copyTsv: string;
  copiedTsv: string;
  clearHistory: string;
  confirmClearHistory: string;
  firstTryBadge: string;
  retryBadge: string;
  hintUsedBadge: string;
  secondsShort: (s: number) => string;
  defaultChildName: string;
  retryQuestionWarning: string;
}

export const TRANSLATIONS: Record<Language, TranslationPack> = {
  de: {
    htmlLang: 'de-CH',
    appTitle: 'Mathe-Fuchs',
    countryBadge: 'CH',
    parentControls: 'Elternbereich',
    backToPractice: 'Zurück zum Üben',
    switchLangLabel: 'EN',
    helpLabel: 'Hilfe & Anleitung',
    signIn: 'Mit Google anmelden',
    signOut: 'Abmelden',
    savingSignInHint: 'Melde dich mit Google an, um Fortschritt & Einstellungen dauerhaft zu speichern.',
    openInBrowser: 'Im Browser öffnen zum Anmelden',
    savedLabel: 'Gespeichert',
    syncingLabel: 'Speichert …',
    reconnectingLabel: 'Verbinde …',
    sessionExpiredLabel: 'Anmeldung abgelaufen',
    sessionExpiredPrompt:
      'Deine Anmeldung ist abgelaufen. Melde dich erneut mit Google an, damit alle Ergebnisse gespeichert und aktuell angezeigt werden.',
    signInAgain: 'Erneut anmelden',
    guestBadge: 'Gastmodus',
    guestPrompt: 'Zum Speichern von Ergebnissen und Kind-Einstellungen kurz mit Google anmelden.',
    childSelectorAria: 'Kind auswählen',
    addChildShort: 'Kind',
    addChildTitle: 'Kind hinzufügen',
    childNamePlaceholder: 'Vorname',
    chooseAvatar: 'Symbol wählen',
    chooseGradeLabel: 'Klassenstufe',
    curriculumHeading: 'Klassenstufe & Lehrplan (Lehrplan 21)',
    curriculumHint: 'Für dieses Kind fest eingestellt — im Übungsmodus nicht versehentlich verstellbar.',
    save: 'Speichern',
    cancel: 'Abbrechen',
    rename: 'Umbenennen',
    delete: 'Löschen',
    confirmDelete: 'Wirklich löschen?',
    editChildSettings: 'Einstellungen für',
    noChildrenDeleteHint: 'Mindestens ein Kind muss erhalten bleiben.',
    starsLabel: 'Sterne',
    streakLabel: 'Serie',
    bestStreakLabel: 'Rekord',
    levelBadge: (d) => `Stufe ${d}`,
    allowBridgingTitle: 'Zehnerübergang erlauben (Stufe 2)',
    allowBridgingDesc: 'Aufgaben über die 10 hinaus, z. B. 8 + 5 oder 13 − 6.',
    allowRemaindersTitle: 'Teilen mit Rest erlauben (Stufe 2)',
    allowRemaindersDesc: 'Geteiltaufgaben mit Rest wie 32 : 6 = 5 Rest 2 (auf Stufe 3 immer aktiv).',
    timesTablesHeading: 'Aktive Einmaleins-Reihen (1×1 & Division)',
    timesTablesHint: 'Wähle einzelne Reihen zum gezielten Üben (mindestens eine Reihe aktiv).',
    timesTablesPresetAll: 'Alle (2–10)',
    timesTablesPresetCore: 'Kernreihen (2, 5, 10)',
    timesTablesPresetHard: 'Knacknüsse (6–9)',
    timesTableChip: (n) => `${n}er`,
    categoriesHeading: 'Aktive Aufgabenarten',
    coreCategoriesSubheading: 'Kernthemen',
    extraCategoriesSubheading: 'Weitere Lehrplan-21-Themen (optional zuschaltbar)',
    extraCategoriesHint: 'Zusätzliche Kompetenzbereiche wie Formen & Körper, Zahlenmauern oder Diagramme.',
    categoriesMinOne: 'Mindestens eine Aufgabenart muss aktiv bleiben.',
    manageChildrenHeading: 'Kinder verwalten',
    settingsPerChildHint: 'Jedes Kind hat eine feste Klassenstufe, eigene Stufe, Aufgabenauswahl, Sterne und Serie.',
    twentyFrameLabel: 'Zwanzigerfeld (2 × 10)',
    twentyFrameTapHint: 'Tippe auf freie Kreise als Zählhilfe.',
    clearTapDots: 'Markierungen löschen',
    dotStates: {
      empty: 'leer',
      red: 'rot',
      blue: 'blau',
      crossed: 'durchgestrichen',
      marked: 'markiert',
    },
    doubleLabel: 'Verdoppeln (2 Reihen)',
    halfLabel: 'Halbieren (eine Hälfte zählen)',
    compareLabel: 'Vergleich',
    coinsLabel: (unit) => `Schweizer Münzen (${unit})`,
    swissMoneyMixedLabel: 'Schweizer Franken & Rappen',
    placeValueLabel: 'Stellenwerttafel (H · Z · E)',
    hundredsShort: 'H (100)',
    tensShort: 'Z (10)',
    onesShort: 'E (1)',
    numberLineLabel: 'Zahlenstrahl',
    hundredArrayLabel: 'Hunderterfeld',
    pyramidLabel: 'Zahlenmauer',
    clockStartLabel: 'Start',
    clockEndLabel: 'Ende',
    diceRuleHint: 'Tipp: Gegenüberliegende Würfelseiten ergeben zusammen immer 7!',
    quotientLabel: 'Ergebnis',
    remainderLabel: 'Rest',
    switchToRemainderBtn: 'Weiter zu Rest →',
    switchToQuotientBtn: '← Ergebnis',
    switchToRemainderShort: '→ Rest',
    switchToQuotientShort: '← Erg.',
    hintShort: 'Tipp',
    hideHintShort: 'Tipp aus',
    hideHint: 'Tipp ausblenden',
    clearBtn: 'Löschen',
    checkBtn: 'Prüfen',
    nextBtn: 'Nächste Aufgabe',
    greatJob: [
      'Spitze! Richtig gerechnet!',
      'Fantastisch! Weiter so!',
      'Genau richtig! Du bist ein Mathe-Profi!',
      'Bravo! Toll gelöst!',
    ],
    avatarPraise: {
      '🦊': 'Super gemacht, schlauer Fuchs!',
      '🐻': 'Super gemacht, schlauer Bär!',
      '🐰': 'Super gemacht, schlaues Häschen!',
      '🐼': 'Super gemacht, schlauer Panda!',
      '🦁': 'Super gemacht, schlauer Löwe!',
      '🐸': 'Super gemacht, schlauer Frosch!',
      '🐨': 'Super gemacht, schlauer Koala!',
      '🦄': 'Super gemacht, schlaues Einhorn!',
      '🐧': 'Super gemacht, schlauer Pinguin!',
      '🐱': 'Super gemacht, schlaues Kätzchen!',
    },
    firstTryBonus: '+1 Stern (1. Versuch!)',
    secondTryStar: '+1 Stern (Gelöst!)',
    tabs: {
      settings: 'Aufgaben & Stufe',
      progress: 'Lernfortschritt',
    },
    progressFilterAll: 'Alle Kinder',
    progressFilterAria: 'Fortschritt nach Kind filtern',
    retrySave: 'Erneut speichern',
    unsavedResults: (n) =>
      n === 1
        ? '1 gelöstes Ergebnis konnte noch nicht gespeichert werden.'
        : `${n} gelöste Ergebnisse konnten noch nicht gespeichert werden.`,
    kpiSolved: 'Gelöst',
    kpiFirstTry: '1. Versuch',
    kpiAvgTime: 'Ø Zeit',
    kpiStars: 'Sterne / Rekord',
    weakSpotTitle: 'Übungstipp',
    weakSpotDesc: (cats) => `Hier lohnt sich noch etwas Übung (unter 75% im 1. Versuch): ${cats}.`,
    byCategoryTitle: 'Nach Aufgabenart',
    last10DaysTitle: 'Letzte 10 Tage',
    recentAttemptsTitle: 'Letzte Aufgaben',
    noAttemptsYet: 'Noch keine gelösten Aufgaben vorhanden.',
    exportCsv: 'CSV herunterladen',
    copyTsv: 'Für Tabelle kopieren',
    copiedTsv: 'Kopiert!',
    clearHistory: 'Verlauf löschen',
    confirmClearHistory: 'Wirklich löschen?',
    firstTryBadge: '1. Versuch',
    retryBadge: 'Nach Tipp',
    hintUsedBadge: 'Tipp genutzt',
    secondsShort: (s) => `${s.toFixed(1)} s`,
    defaultChildName: 'Kind 1',
    retryQuestionWarning: 'Wähle zuerst eine Antwort.',
  },
  en: {
    htmlLang: 'en',
    appTitle: 'Math Fox',
    countryBadge: 'CH',
    parentControls: 'Parent Controls',
    backToPractice: 'Back to Practice',
    switchLangLabel: 'DE',
    helpLabel: 'Help & Guide',
    signIn: 'Sign in with Google',
    signOut: 'Sign out',
    savingSignInHint: 'Sign in with Google to save progress and per-child settings permanently.',
    openInBrowser: 'Open in Browser to Sign In',
    savedLabel: 'Saved',
    syncingLabel: 'Saving …',
    reconnectingLabel: 'Reconnecting …',
    sessionExpiredLabel: 'Session expired',
    sessionExpiredPrompt:
      'Your sign-in session expired. Sign in with Google again so all results are saved and displayed accurately.',
    signInAgain: 'Sign in again',
    guestBadge: 'Preview',
    guestPrompt: 'Sign in with Google to save results and per-child settings across devices.',
    childSelectorAria: 'Select child',
    addChildShort: 'Child',
    addChildTitle: 'Add child',
    childNamePlaceholder: 'First name',
    chooseAvatar: 'Choose avatar',
    chooseGradeLabel: 'Grade level',
    curriculumHeading: 'Grade Level & Curriculum (Lehrplan 21)',
    curriculumHint: 'Fixed for this child — cannot be accidentally changed during practice.',
    save: 'Save',
    cancel: 'Cancel',
    rename: 'Rename',
    delete: 'Delete',
    confirmDelete: 'Confirm delete?',
    editChildSettings: 'Settings for',
    noChildrenDeleteHint: 'At least one child profile must remain.',
    starsLabel: 'Stars',
    streakLabel: 'Streak',
    bestStreakLabel: 'Best',
    levelBadge: (d) => `Level ${d}`,
    allowBridgingTitle: 'Allow bridging 10 (Level 2)',
    allowBridgingDesc: 'Equations that cross 10, e.g., 8 + 5 or 13 − 6.',
    allowRemaindersTitle: 'Allow remainders in division (Level 2)',
    allowRemaindersDesc: 'Division with remainders like 32 : 6 = 5 R 2 (always active on Level 3).',
    timesTablesHeading: 'Active Times Tables (1×1 & Division)',
    timesTablesHint: 'Pick specific rows for targeted practice (at least one must stay active).',
    timesTablesPresetAll: 'All (2–10)',
    timesTablesPresetCore: 'Core (2, 5, 10)',
    timesTablesPresetHard: 'Tricky (6–9)',
    timesTableChip: (n) => `${n}s`,
    categoriesHeading: 'Enabled exercise types',
    coreCategoriesSubheading: 'Core Topics',
    extraCategoriesSubheading: 'Additional Lehrplan 21 Topics (optional)',
    extraCategoriesHint: 'Extra curriculum areas such as 3D solids & symmetry, number pyramids, or bar charts.',
    categoriesMinOne: 'At least one exercise type must stay enabled.',
    manageChildrenHeading: 'Manage children',
    settingsPerChildHint: 'Each child has a fixed grade level, their own difficulty, topics, stars, and streak.',
    twentyFrameLabel: '20-Frame (Zwanzigerfeld)',
    twentyFrameTapHint: 'Tap empty circles as counting helpers.',
    clearTapDots: 'Clear helper dots',
    dotStates: {
      empty: 'empty',
      red: 'red',
      blue: 'blue',
      crossed: 'crossed out',
      marked: 'marked',
    },
    doubleLabel: 'Doubling (2 rows)',
    halfLabel: 'Halving (count one half)',
    compareLabel: 'Compare',
    coinsLabel: (unit) => `Swiss coins (${unit})`,
    swissMoneyMixedLabel: 'Swiss Francs & Rappen',
    placeValueLabel: 'Place-Value Chart (H · T · O)',
    hundredsShort: 'H (100)',
    tensShort: 'T (10)',
    onesShort: 'O (1)',
    numberLineLabel: 'Number Line',
    hundredArrayLabel: '100-Dot Array',
    pyramidLabel: 'Number Pyramid',
    clockStartLabel: 'Start',
    clockEndLabel: 'End',
    diceRuleHint: 'Hint: Opposite faces on a standard die always add up to 7!',
    quotientLabel: 'Quotient',
    remainderLabel: 'R',
    switchToRemainderBtn: 'Next: Remainder →',
    switchToQuotientBtn: '← Quotient',
    switchToRemainderShort: '→ R',
    switchToQuotientShort: '← Quot.',
    hintShort: 'Hint',
    hideHintShort: 'Hide',
    hideHint: 'Hide Hint',
    clearBtn: 'Clear',
    checkBtn: 'Check',
    nextBtn: 'Next Problem',
    greatJob: [
      'Spot on! Great math!',
      'Fantastic! Keep going!',
      'Exactly right! You are a math star!',
      'Bravo! Well solved!',
    ],
    avatarPraise: {
      '🦊': 'Awesome job, clever fox!',
      '🐻': 'Awesome job, clever bear!',
      '🐰': 'Awesome job, clever bunny!',
      '🐼': 'Awesome job, clever panda!',
      '🦁': 'Awesome job, clever lion!',
      '🐸': 'Awesome job, clever frog!',
      '🐨': 'Awesome job, clever koala!',
      '🦄': 'Awesome job, clever unicorn!',
      '🐧': 'Awesome job, clever penguin!',
      '🐱': 'Awesome job, clever kitty!',
    },
    firstTryBonus: '+1 Star (1st Try!)',
    secondTryStar: '+1 Star (Solved!)',
    tabs: {
      settings: 'Tasks & Difficulty',
      progress: 'Progress Analytics',
    },
    progressFilterAll: 'All children',
    progressFilterAria: 'Filter progress by child',
    retrySave: 'Retry save',
    unsavedResults: (n) =>
      n === 1
        ? '1 solved result could not be saved yet.'
        : `${n} solved results could not be saved yet.`,
    kpiSolved: 'Solved',
    kpiFirstTry: '1st Try',
    kpiAvgTime: 'Avg Time',
    kpiStars: 'Stars / Best',
    weakSpotTitle: 'Practice tip',
    weakSpotDesc: (cats) => `Consider extra practice here (below 75% on 1st try): ${cats}.`,
    byCategoryTitle: 'By topic',
    last10DaysTitle: 'Last 10 days',
    recentAttemptsTitle: 'Recent attempts',
    noAttemptsYet: 'No solved exercises recorded yet.',
    exportCsv: 'Download CSV',
    copyTsv: 'Copy for spreadsheet',
    copiedTsv: 'Copied!',
    clearHistory: 'Clear history',
    confirmClearHistory: 'Confirm clear?',
    firstTryBadge: '1st try',
    retryBadge: 'After hint',
    hintUsedBadge: 'Hint used',
    secondsShort: (s) => `${s.toFixed(1)} s`,
    defaultChildName: 'Child 1',
    retryQuestionWarning: 'Enter an answer first.',
  },
};
