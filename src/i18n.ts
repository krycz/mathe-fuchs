import type { CategoryKey, Difficulty, Language, PromptKey } from './types';

interface CategoryCopy {
  name: string;
  short: string;
  desc: string;
}

interface LevelCopy {
  title: string;
  desc: string;
}

export interface TranslationPack {
  htmlLang: string;
  appTitle: string;
  appSubtitle: string;
  countryBadge: string;
  parentControls: string;
  backToPractice: string;
  switchLangLabel: string;
  signIn: string;
  signOut: string;
  savingSignInHint: string;
  openInBrowser: string;
  savedLabel: string;
  syncingLabel: string;
  guestBadge: string;
  guestPrompt: string;
  childSelectorAria: string;
  addChildShort: string;
  addChildTitle: string;
  childNamePlaceholder: string;
  chooseAvatar: string;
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
  categories: Record<CategoryKey, CategoryCopy>;
  levels: Record<Difficulty, LevelCopy>;
  allowBridgingTitle: string;
  allowBridgingDesc: string;
  categoriesHeading: string;
  categoriesMinOne: string;
  manageChildrenHeading: string;
  settingsPerChildHint: string;
  prompts: Record<PromptKey, string>;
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
  halfOf: (n: number) => string;
  doubleLabel: string;
  halfLabel: string;
  compareLabel: string;
  coinsLabel: (unit: 'Fr.' | 'Rp.') => string;
  showHint: string;
  hideHint: string;
  clearBtn: string;
  checkBtn: string;
  nextBtn: string;
  greatJob: string[];
  tryAgain: string;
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
    appSubtitle: '1. Klasse • Lehrplan 21',
    countryBadge: 'CH',
    parentControls: 'Elternbereich',
    backToPractice: 'Zurück zum Üben',
    switchLangLabel: 'EN',
    signIn: 'Mit Google anmelden',
    signOut: 'Abmelden',
    savingSignInHint: 'Melde dich mit Google an, um Fortschritt & Einstellungen dauerhaft zu speichern.',
    openInBrowser: 'Im Browser öffnen zum Anmelden',
    savedLabel: 'Gespeichert',
    syncingLabel: 'Speichert …',
    guestBadge: 'Gastmodus',
    guestPrompt: 'Zum Speichern von Ergebnissen und Kind-Einstellungen kurz mit Google anmelden.',
    childSelectorAria: 'Kind auswählen',
    addChildShort: 'Kind',
    addChildTitle: 'Kind hinzufügen',
    childNamePlaceholder: 'Vorname',
    chooseAvatar: 'Symbol wählen',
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
    categories: {
      counting: {
        name: 'Zählen & Mengen',
        short: 'Zählen',
        desc: 'Punkte im Zwanzigerfeld erkennen und zählen (bis 20).',
      },
      bonds: {
        name: 'Verliebte Zahlen',
        short: 'Verliebte Zahlen',
        desc: 'Ergänzen auf 10 und 20 (z. B. 7 + __ = 10).',
      },
      addsub: {
        name: 'Plus & Minus bis 20',
        short: 'Plus & Minus',
        desc: 'Addition und Subtraktion mit und ohne Zehnerübergang.',
      },
      doublehalf: {
        name: 'Verdoppeln & Halbieren',
        short: 'Verdoppeln/Halbieren',
        desc: 'Zahlen verdoppeln und gerade Zahlen halbieren.',
      },
      compare: {
        name: 'Zahlen vergleichen (<, >, =)',
        short: 'Vergleichen',
        desc: 'Zahlen und kleine Rechnungen vergleichen.',
      },
      money: {
        name: 'Schweizer Geld (CHF / Rp.)',
        short: 'Franken & Rappen',
        desc: 'Schweizer Münzen zählen (1, 2, 5 Fr. & 10, 20, 50 Rp.).',
      },
    },
    levels: {
      1: {
        title: 'Stufe 1 (Leicht)',
        desc: 'Zahlen bis 10, kein Zehnerübergang, Zwanzigerfeld immer sichtbar.',
      },
      2: {
        title: 'Stufe 2 (Mittel)',
        desc: 'Zahlen bis 20, optionaler Zehnerübergang, Hilfe auf Knopfdruck.',
      },
      3: {
        title: 'Stufe 3 (Profi)',
        desc: 'Zahlen bis 20 mit Zehnerübergang, Platzhalter-Aufgaben & Kopfrechnen.',
      },
    },
    allowBridgingTitle: 'Zehnerübergang erlauben (Stufe 2)',
    allowBridgingDesc: 'Aufgaben über die 10 hinaus, z. B. 8 + 5 oder 13 − 6.',
    categoriesHeading: 'Aktive Aufgabenarten',
    categoriesMinOne: 'Mindestens eine Aufgabenart muss aktiv bleiben.',
    manageChildrenHeading: 'Kinder verwalten',
    settingsPerChildHint: 'Jedes Kind hat eine eigene Stufe, Aufgabenauswahl, Sterne und Serie.',
    prompts: {
      counting: 'Wie viele Punkte siehst du im Zwanzigerfeld?',
      bonds10: 'Verliebte Zahlen: Ergänze auf 10!',
      bonds20: 'Ergänze auf 20!',
      addsub: 'Rechne aus!',
      addsubMissing: 'Welche Zahl fehlt?',
      double: 'Verdopple die Zahl!',
      half: 'Halbiere die Zahl!',
      compare: 'Welches Zeichen passt in die Mitte?',
      moneyFr: 'Wie viele Franken (Fr.) sind das zusammen?',
      moneyRp: 'Wie viele Rappen (Rp.) sind das zusammen?',
    },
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
    halfOf: (n) => `½ von ${n}`,
    doubleLabel: 'Verdoppeln (2 Reihen)',
    halfLabel: 'Halbieren (eine Hälfte zählen)',
    compareLabel: 'Vergleich',
    coinsLabel: (unit) => `Schweizer Münzen (${unit})`,
    showHint: 'Tipp & Zwanzigerfeld',
    hideHint: 'Tipp ausblenden',
    clearBtn: 'Löschen',
    checkBtn: 'Prüfen',
    nextBtn: 'Nächste Aufgabe',
    greatJob: [
      'Super gemacht, kleiner Fuchs!',
      'Spitze! Richtig gerechnet!',
      'Fantastisch! Weiter so!',
      'Genau richtig! Du bist ein Mathe-Profi!',
      'Bravo! Toll gelöst!',
    ],
    tryAgain: 'Fast! Schau dir das Zwanzigerfeld an und versuche es noch einmal.',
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
    appSubtitle: '1st Grade • Swiss Lehrplan 21',
    countryBadge: 'CH',
    parentControls: 'Parent Controls',
    backToPractice: 'Back to Practice',
    switchLangLabel: 'DE',
    signIn: 'Sign in with Google',
    signOut: 'Sign out',
    savingSignInHint: 'Sign in with Google to save progress and per-child settings permanently.',
    openInBrowser: 'Open in Browser to Sign In',
    savedLabel: 'Saved',
    syncingLabel: 'Saving …',
    guestBadge: 'Preview',
    guestPrompt: 'Sign in with Google to save results and per-child settings across devices.',
    childSelectorAria: 'Select child',
    addChildShort: 'Child',
    addChildTitle: 'Add child',
    childNamePlaceholder: 'First name',
    chooseAvatar: 'Choose avatar',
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
    categories: {
      counting: {
        name: 'Counting & Quantities',
        short: 'Counting',
        desc: 'Recognize and count dots in the 20-frame (up to 20).',
      },
      bonds: {
        name: 'Number Bonds (10 & 20)',
        short: 'Number Bonds',
        desc: 'Make 10 and 20 (e.g., 7 + __ = 10).',
      },
      addsub: {
        name: 'Plus & Minus up to 20',
        short: 'Plus & Minus',
        desc: 'Addition and subtraction with or without bridging 10.',
      },
      doublehalf: {
        name: 'Doubling & Halving',
        short: 'Double & Half',
        desc: 'Double numbers and halve even numbers up to 20.',
      },
      compare: {
        name: 'Comparing Numbers (<, >, =)',
        short: 'Compare',
        desc: 'Compare numbers and simple expressions.',
      },
      money: {
        name: 'Swiss Money (CHF / Rp.)',
        short: 'Swiss Coins',
        desc: 'Count Swiss Francs & Rappen coins (1, 2, 5 Fr. & 10, 20, 50 Rp.).',
      },
    },
    levels: {
      1: {
        title: 'Level 1 (Easy)',
        desc: 'Numbers up to 10, no bridging 10, 20-frame visual helper always shown.',
      },
      2: {
        title: 'Level 2 (Medium)',
        desc: 'Numbers up to 20, optional bridging 10, visual helper on tap.',
      },
      3: {
        title: 'Level 3 (Pro)',
        desc: 'Numbers up to 20 with bridging 10, missing addend equations & mental math.',
      },
    },
    allowBridgingTitle: 'Allow bridging 10 (Level 2)',
    allowBridgingDesc: 'Equations that cross 10, e.g., 8 + 5 or 13 − 6.',
    categoriesHeading: 'Enabled exercise types',
    categoriesMinOne: 'At least one exercise type must stay enabled.',
    manageChildrenHeading: 'Manage children',
    settingsPerChildHint: 'Each child has their own difficulty, categories, stars, and streak.',
    prompts: {
      counting: 'How many dots do you see in the 20-frame?',
      bonds10: 'Number bonds: Make 10!',
      bonds20: 'Make 20!',
      addsub: 'Solve the equation!',
      addsubMissing: 'Which number is missing?',
      double: 'Double the number!',
      half: 'Halve the number!',
      compare: 'Which sign belongs in the middle?',
      moneyFr: 'How many Swiss Francs (Fr.) in total?',
      moneyRp: 'How many Rappen (Rp.) in total?',
    },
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
    halfOf: (n) => `½ of ${n}`,
    doubleLabel: 'Doubling (2 rows)',
    halfLabel: 'Halving (count one half)',
    compareLabel: 'Compare',
    coinsLabel: (unit) => `Swiss coins (${unit})`,
    showHint: 'Hint & 20-Frame',
    hideHint: 'Hide Hint',
    clearBtn: 'Clear',
    checkBtn: 'Check',
    nextBtn: 'Next Problem',
    greatJob: [
      'Awesome job, little fox!',
      'Spot on! Great math!',
      'Fantastic! Keep going!',
      'Exactly right! You are a math star!',
      'Bravo! Well solved!',
    ],
    tryAgain: 'Almost! Look at the 20-frame helper and try again.',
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
    byCategoryTitle: 'By category',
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
