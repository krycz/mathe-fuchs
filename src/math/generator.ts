import { mathGrade1Module } from '../curricula/math/grade1';
import {
  G1_CATEGORY_KEYS,
  type ChildSettings,
  type G1CategoryKey,
  type Problem,
} from '../types';

export function pickEnabledCategories(settings: ChildSettings): G1CategoryKey[] {
  const active = G1_CATEGORY_KEYS.filter((k) => settings.categories[k]);
  return active.length > 0 ? active : ['addsub'];
}

export function generateProblem(settings: ChildSettings, previousQuestion?: string): Problem {
  return mathGrade1Module.generateProblem(
    {
      difficulty: settings.difficulty,
      allowBridging: settings.allowBridging,
      enabledTopics: pickEnabledCategories(settings),
    },
    previousQuestion
  );
}
