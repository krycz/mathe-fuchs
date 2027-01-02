import deRaw from './locales/de.json';
import enRaw from './locales/en.json';
import type { Difficulty, Language } from './types';

type RawLocale = typeof deRaw;
const RAW: Record<Language, RawLocale> = { de: deRaw, en: enRaw };

function buildPack(raw: RawLocale) {
  const {
    levelBadgeTpl,
    timesTableChipTpl,
    coinsLabelTpl,
    unsavedResultsOne,
    unsavedResultsManyTpl,
    weakSpotDescTpl,
    secondsShortTpl,
    avatarPraisePrefix,
    avatarNames,
    ...rest
  } = raw;
  return {
    ...rest,
    avatarPraise: Object.fromEntries(
      Object.entries(avatarNames).map(([emoji, label]) => [emoji, `${avatarPraisePrefix}, ${label}!`])
    ) as Record<string, string>,
    levelBadge: (d: Difficulty) => levelBadgeTpl.replace('{d}', String(d)),
    timesTableChip: (n: number) => timesTableChipTpl.replace('{n}', String(n)),
    coinsLabel: (unit: 'Fr.' | 'Rp.') => coinsLabelTpl.replace('{unit}', unit),
    unsavedResults: (n: number) =>
      n === 1 ? unsavedResultsOne : unsavedResultsManyTpl.replace('{n}', String(n)),
    weakSpotDesc: (cats: string) => weakSpotDescTpl.replace('{cats}', cats),
    secondsShort: (s: number) => secondsShortTpl.replace('{s}', s.toFixed(1)),
  };
}

export type TranslationPack = ReturnType<typeof buildPack>;

export const TRANSLATIONS: Record<Language, TranslationPack> = {
  de: buildPack(RAW.de),
  en: buildPack(RAW.en),
};
