import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Check,
  Copy,
  Download,
  GraduationCap,
  Pencil,
  Plus,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import { mathGrade1Module } from '../curricula/math/grade1';
import { mathGrade3Module } from '../curricula/math/grade3';
import {
  CURRICULUM_LIST,
  getChildDifficulty,
  getChildModule,
  getCurriculumModule,
  getTopicColor,
  getTopicCopy,
  syncLegacyG1Settings,
} from '../curricula/registry';
import type { TopicDefinition } from '../curricula/types';
import type { TranslationPack } from '../i18n';
import {
  ALL_TIMES_TABLES,
  type AttemptLog,
  type ChildProfile,
  type ChildSettings,
  type Difficulty,
  type G1CategoryKey,
  type G3CategoryKey,
  type GradeId,
  type Language,
  type ModuleSettingsMap,
  type SubjectId,
  type TimesTableNumber,
  type TopicKey,
} from '../types';
import { AddChildForm, AvatarPicker } from './ChildFormFields';

export interface ChildCurriculumPatch {
  subject: SubjectId;
  grade: GradeId;
  settings: ChildSettings;
  moduleSettings: ModuleSettingsMap;
}

interface ParentPanelProps {
  lang: Language;
  t: TranslationPack;
  childrenList: ChildProfile[];
  selectedChild: ChildProfile;
  attempts: AttemptLog[];
  onSelectChild: (childId: string) => void;
  onUpdateChildCurriculum: (childId: string, patch: ChildCurriculumPatch) => Promise<void>;
  onAddChild: (name: string, avatar: string, grade: GradeId, subject?: SubjectId) => Promise<boolean>;
  onRenameChild: (childId: string, name: string, avatar: string) => Promise<void>;
  onDeleteChild: (childId: string) => Promise<void>;
  onClearHistory: (childId: string | 'all') => Promise<void>;
}

const dayKey = (d: Date): string =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const sanitizeExportCell = (raw: string): string => {
  const normalized = raw.replace(/[\t\r\n]+/g, ' ');
  return /^[=+\-@]/.test(normalized) ? `'${normalized}` : normalized;
};

function toggleInList<T>(list: T[], item: T, sort?: (a: T, b: T) => number): T[] | null {
  const exists = list.includes(item);
  if (exists && list.length <= 1) return null;
  const next = exists ? list.filter((x) => x !== item) : [...list, item];
  return sort ? next.sort(sort) : next;
}

const EXPORT_HEADER = [
  'Timestamp', 'Child', 'Grade', 'Category', 'Difficulty',
  'Question', 'Answer', 'FirstTry', 'Attempts', 'DurationSec', 'HintUsed',
];

export function ParentPanel({
  lang,
  t,
  childrenList,
  selectedChild,
  attempts,
  onSelectChild,
  onUpdateChildCurriculum,
  onAddChild,
  onRenameChild,
  onDeleteChild,
  onClearHistory,
}: ParentPanelProps) {
  const [tab, setTab] = useState<'settings' | 'progress'>('settings');
  const [filterChildId, setFilterChildId] = useState<string>('all');
  const [editingChildId, setEditingChildId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editAvatar, setEditAvatar] = useState<string>('🦊');
  const [confirmDeleteChildId, setConfirmDeleteChildId] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [copiedTsv, setCopiedTsv] = useState(false);

  const isG3 = selectedChild.grade === 3;
  const activeModule = getChildModule(selectedChild);
  const g1Config = mathGrade1Module.resolveConfig(selectedChild);
  const g3Config = mathGrade3Module.resolveConfig(selectedChild);
  const activeDifficulty: Difficulty = isG3 ? g3Config.difficulty : g1Config.difficulty;
  const activeEnabledTopics: TopicKey[] = isG3 ? g3Config.enabledTopics : g1Config.enabledTopics;

  const coreTopics = activeModule.topics.filter((tp) => tp.group === 'core');
  const extraTopics = activeModule.topics.filter((tp) => tp.group === 'extra');

  const commitPatch = (next: {
    subject?: SubjectId;
    grade?: GradeId;
    g1?: typeof g1Config;
    g3?: typeof g3Config;
  }) => {
    const resolvedG1 = next.g1 ?? g1Config;
    const resolvedG3 = next.g3 ?? g3Config;
    void onUpdateChildCurriculum(selectedChild.id, {
      subject: next.subject ?? selectedChild.subject,
      grade: next.grade ?? selectedChild.grade,
      settings: syncLegacyG1Settings(resolvedG1),
      moduleSettings: { 'math-g1': resolvedG1, 'math-g3': resolvedG3 },
    });
  };

  const handleToggleTopic = (topicId: TopicKey) => {
    if (isG3) {
      const next = toggleInList(g3Config.enabledTopics, topicId as G3CategoryKey);
      if (next) commitPatch({ g3: { ...g3Config, enabledTopics: next } });
    } else {
      const next = toggleInList(g1Config.enabledTopics, topicId as G1CategoryKey);
      if (next) commitPatch({ g1: { ...g1Config, enabledTopics: next } });
    }
  };

  const handleToggleTimesTable = (n: TimesTableNumber) => {
    const next = toggleInList(g3Config.timesTables, n, (a, b) => a - b);
    if (next) commitPatch({ g3: { ...g3Config, timesTables: next } });
  };

  const effectiveFilterChildId =
    filterChildId === 'all' || childrenList.some((c) => c.id === filterChildId) ? filterChildId : 'all';

  const targetChildren = useMemo(
    () =>
      effectiveFilterChildId === 'all'
        ? childrenList
        : childrenList.filter((c) => c.id === effectiveFilterChildId),
    [childrenList, effectiveFilterChildId]
  );

  const filteredAttempts = useMemo(
    () => (effectiveFilterChildId === 'all' ? attempts : attempts.filter((a) => a.childId === effectiveFilterChildId)),
    [attempts, effectiveFilterChildId]
  );

  const relevantTopicsForAnalytics = useMemo((): TopicKey[] => {
    const seen = new Set<TopicKey>();
    for (const child of targetChildren) {
      const mod = getChildModule(child);
      const cfg = mod.resolveConfig(child) as { enabledTopics: TopicKey[] };
      for (const tp of mod.topics) {
        if (cfg.enabledTopics.includes(tp.id)) seen.add(tp.id);
      }
    }
    for (const a of filteredAttempts) seen.add(a.category);
    return Array.from(seen);
  }, [targetChildren, filteredAttempts]);

  const stats = useMemo(() => {
    const total = filteredAttempts.length;
    const firstTries = filteredAttempts.filter((a) => a.firstTry).length;
    const pct = total > 0 ? Math.round((firstTries / total) * 100) : 0;
    const avgTime =
      total > 0
        ? filteredAttempts.reduce((sum, a) => sum + (Number.isFinite(a.durationSec) ? a.durationSec : 0), 0) / total
        : 0;
    const totalStars = targetChildren.reduce((s, c) => s + c.stars, 0);
    const bestStreak = targetChildren.reduce((s, c) => Math.max(s, c.bestStreak), 0);

    const byCategory = relevantTopicsForAnalytics.map((key) => {
      const items = filteredAttempts.filter((a) => a.category === key);
      const ok = items.filter((a) => a.firstTry).length;
      return { key, total: items.length, ok, rate: items.length > 0 ? Math.round((ok / items.length) * 100) : 0 };
    });

    const days = Array.from({ length: 10 }, (_, idx) => {
      const d = new Date();
      d.setDate(d.getDate() - (9 - idx));
      const key = dayKey(d);
      const daily = filteredAttempts.filter(
        (a) => a.createdAt && dayKey(typeof a.createdAt.toDate === 'function' ? a.createdAt.toDate() : new Date()) === key
      );
      const ok = daily.filter((a) => a.firstTry).length;
      return {
        key,
        label: new Intl.DateTimeFormat(t.htmlLang, { day: '2-digit', month: '2-digit' }).format(d),
        total: daily.length,
        rate: daily.length > 0 ? Math.round((ok / daily.length) * 100) : 0,
      };
    });

    return {
      total,
      pct,
      avgTime,
      totalStars,
      bestStreak,
      byCategory,
      weakSpots: byCategory.filter((c) => c.total >= 3 && c.rate < 75),
      days,
    };
  }, [filteredAttempts, targetChildren, relevantTopicsForAnalytics, t.htmlLang]);

  const handleSaveEdit = async (childId: string) => {
    const cleaned = editName.trim().slice(0, 40);
    if (!cleaned) return;
    await onRenameChild(childId, cleaned, editAvatar);
    setEditingChildId(null);
  };

  const buildRows = () =>
    filteredAttempts.map((a) =>
      [
        a.createdAt && typeof a.createdAt.toDate === 'function' ? a.createdAt.toDate().toISOString() : '',
        a.childName,
        String(a.grade),
        a.category,
        String(a.difficulty),
        a.question,
        a.expectedAnswer,
        String(a.firstTry),
        String(a.attemptsCount),
        String(a.durationSec),
        String(a.hintUsed),
      ].map(sanitizeExportCell)
    );

  const handleDownloadCsv = () => {
    const csv = [EXPORT_HEADER, ...buildRows()]
      .map((r) => r.map((v) => `"${v.replaceAll('"', '""')}"`).join(','))
      .join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'mathe-fuchs-fortschritt.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyTsv = async () => {
    const tsv = [EXPORT_HEADER, ...buildRows()].map((r) => r.join('\t')).join('\n');
    await navigator.clipboard.writeText(tsv);
    setCopiedTsv(true);
    setTimeout(() => setCopiedTsv(false), 2000);
  };

  const renderTopicButton = (topic: TopicDefinition<any>) => {
    const enabled = activeEnabledTopics.includes(topic.id);
    const locked = enabled && activeEnabledTopics.length <= 1;
    const copy = topic.copy[lang];
    return (
      <button
        key={topic.id}
        type="button"
        aria-pressed={enabled}
        disabled={locked}
        onClick={() => handleToggleTopic(topic.id)}
        className={`flex items-start gap-3 rounded-2xl border-2 p-3 text-left transition ${
          enabled ? 'border-emerald-400 bg-emerald-50/70 text-slate-900' : 'border-slate-200 bg-slate-50 text-slate-500 opacity-80'
        } ${locked ? 'cursor-not-allowed' : 'hover:shadow-xs active:scale-[0.99]'}`}
      >
        <span className="mt-1 h-3 w-3 shrink-0 rounded-full" style={{ backgroundColor: topic.color }} />
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-extrabold">{copy.name}</span>
          <span className="block text-xs text-slate-600">{copy.desc}</span>
        </span>
        <span
          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
            enabled ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-slate-300 bg-white'
          }`}
        >
          {enabled && <Check className="h-3.5 w-3.5" />}
        </span>
      </button>
    );
  };

  const level2Toggle =
    !isG3 && activeDifficulty === 2
      ? {
          checked: g1Config.allowBridging,
          title: t.allowBridgingTitle,
          desc: t.allowBridgingDesc,
          onChange: (allowBridging: boolean) => commitPatch({ g1: { ...g1Config, allowBridging } }),
        }
      : isG3 && activeDifficulty === 2 && g3Config.enabledTopics.includes('divide')
        ? {
            checked: g3Config.allowRemainders,
            title: t.allowRemaindersTitle,
            desc: t.allowRemaindersDesc,
            onChange: (allowRemainders: boolean) => commitPatch({ g3: { ...g3Config, allowRemainders } }),
          }
        : null;

  const showTimesTableConfig =
    isG3 && (g3Config.enabledTopics.includes('multiply') || g3Config.enabledTopics.includes('divide'));

  const kpiCards = [
    { label: t.kpiSolved, value: stats.total, border: 'border-amber-200', color: 'text-2xl text-slate-900' },
    { label: t.kpiFirstTry, value: `${stats.pct}%`, border: 'border-emerald-200', color: 'text-2xl text-emerald-700' },
    { label: t.kpiAvgTime, value: stats.total > 0 ? t.secondsShort(stats.avgTime) : '–', border: 'border-sky-200', color: 'text-2xl text-sky-700' },
    { label: t.kpiStars, value: `⭐ ${stats.totalStars} · 🔥 ${stats.bestStreak}`, border: 'border-orange-200', color: 'text-xl text-amber-700' },
  ];

  return (
    <div className="safe-bottom mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 px-3 py-4 sm:px-4">
      <div className="grid grid-cols-2 gap-2 rounded-2xl border-2 border-amber-200 bg-white p-1.5 shadow-xs">
        {([
          { id: 'settings', label: t.tabs.settings, Icon: SlidersHorizontal },
          { id: 'progress', label: t.tabs.progress, Icon: BarChart3 },
        ] as const).map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-extrabold transition sm:text-sm ${
              tab === id ? 'bg-slate-800 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {tab === 'settings' ? (
        <div className="flex flex-col gap-4">
          <section className="rounded-3xl border-2 border-amber-200 bg-white p-4 shadow-xs sm:p-5">
            <div className="mb-3">
              <h2 className="text-base font-extrabold text-slate-900">
                {t.editChildSettings}: <span className="text-orange-600">{selectedChild.avatar} {selectedChild.name}</span>
              </h2>
              <p className="text-xs text-slate-500">{t.settingsPerChildHint}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {childrenList.map((child) => (
                <button
                  key={child.id}
                  type="button"
                  onClick={() => onSelectChild(child.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border-2 px-3 py-1.5 text-sm font-bold transition ${
                    child.id === selectedChild.id
                      ? 'border-orange-500 bg-orange-100 text-orange-900'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span>{child.avatar}</span>
                  <span>{child.name}</span>
                  <span className="rounded-md bg-white/85 px-1.5 py-0.5 text-[10px] font-black text-orange-800">
                    {getChildModule(child).gradeLabel[lang]}
                  </span>
                  <span className="rounded-md bg-white/85 px-1.5 py-0.5 text-[10px] font-black text-slate-600">
                    {t.levelBadge(getChildDifficulty(child))}
                  </span>
                </button>
              ))}
            </div>
          </section>

          <section className="rounded-3xl border-2 border-amber-200 bg-white p-4 shadow-xs sm:p-5">
            <div className="mb-3">
              <h3 className="flex items-center gap-1.5 text-sm font-extrabold text-slate-900">
                <GraduationCap className="h-4 w-4 text-orange-600" />
                <span>{t.curriculumHeading}</span>
              </h3>
              <p className="text-xs text-slate-500">{t.curriculumHint}</p>
            </div>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {CURRICULUM_LIST.map((mod) => {
                const selected = selectedChild.subject === mod.subject && selectedChild.grade === mod.grade;
                return (
                  <button
                    key={mod.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => !selected && commitPatch({ subject: mod.subject, grade: mod.grade })}
                    className={`flex items-center justify-between rounded-2xl border-2 p-3 text-left transition ${
                      selected ? 'border-orange-500 bg-orange-50 text-orange-950 shadow-xs' : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <div>
                      <div className="text-sm font-extrabold">
                        {mod.subjectLabel[lang]} • {mod.gradeLabel[lang]}
                      </div>
                      <div className="text-xs text-slate-600">Zyklus {mod.zyklus} • Lehrplan 21</div>
                    </div>
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                        selected ? 'border-orange-600 bg-orange-600 text-white' : 'border-slate-300 bg-white'
                      }`}
                    >
                      {selected && <Check className="h-3.5 w-3.5" />}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="rounded-3xl border-2 border-amber-200 bg-white p-4 shadow-xs sm:p-5">
            <div className="grid gap-2.5 sm:grid-cols-3">
              {([1, 2, 3] as Difficulty[]).map((level) => {
                const selected = activeDifficulty === level;
                const copy = activeModule.levels[lang][level];
                return (
                  <button
                    key={level}
                    type="button"
                    aria-pressed={selected}
                    onClick={() =>
                      isG3
                        ? commitPatch({ g3: { ...g3Config, difficulty: level } })
                        : commitPatch({ g1: { ...g1Config, difficulty: level } })
                    }
                    className={`flex flex-col items-start gap-1 rounded-2xl border-2 p-3 text-left transition ${
                      selected ? 'border-sky-500 bg-sky-50 text-sky-950 shadow-xs' : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span className="text-sm font-extrabold">{copy.title}</span>
                    <span className="text-xs leading-snug text-slate-600">{copy.desc}</span>
                  </button>
                );
              })}
            </div>

            {level2Toggle && (
              <label className="mt-3 flex cursor-pointer items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-3">
                <input
                  type="checkbox"
                  checked={level2Toggle.checked}
                  onChange={(e) => level2Toggle.onChange(e.target.checked)}
                  className="mt-0.5 h-5 w-5 accent-orange-500"
                />
                <span>
                  <span className="block text-sm font-extrabold text-amber-950">{level2Toggle.title}</span>
                  <span className="block text-xs text-amber-800">{level2Toggle.desc}</span>
                </span>
              </label>
            )}
          </section>

          {showTimesTableConfig && (
            <section className="rounded-3xl border-2 border-violet-200 bg-white p-4 shadow-xs sm:p-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">{t.timesTablesHeading}</h3>
                  <p className="text-xs text-slate-500">{t.timesTablesHint}</p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {([
                    [t.timesTablesPresetAll, ALL_TIMES_TABLES],
                    [t.timesTablesPresetCore, [2, 5, 10]],
                    [t.timesTablesPresetHard, [6, 7, 8, 9]],
                  ] as [string, readonly TimesTableNumber[]][]).map(([label, rows]) => (
                    <button
                      key={label}
                      type="button"
                      onClick={() => commitPatch({ g3: { ...g3Config, timesTables: [...rows] } })}
                      className="rounded-lg border border-violet-300 bg-violet-50 px-2.5 py-1 text-[11px] font-extrabold text-violet-900 hover:bg-violet-100"
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {ALL_TIMES_TABLES.map((row) => {
                  const active = g3Config.timesTables.includes(row);
                  const locked = active && g3Config.timesTables.length <= 1;
                  return (
                    <button
                      key={row}
                      type="button"
                      aria-pressed={active}
                      disabled={locked}
                      onClick={() => handleToggleTimesTable(row)}
                      className={`flex h-10 min-w-[52px] items-center justify-center rounded-xl border-2 px-3 text-xs font-black transition sm:text-sm ${
                        active ? 'border-violet-600 bg-violet-600 text-white shadow-2xs' : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                      } ${locked ? 'cursor-not-allowed' : 'active:scale-95'}`}
                    >
                      {t.timesTableChip(row)}
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          <section className="rounded-3xl border-2 border-amber-200 bg-white p-4 shadow-xs sm:p-5">
            <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-sm font-extrabold text-slate-900">
                {t.categoriesHeading} ({activeModule.gradeLabel[lang]})
              </h3>
              <span className="text-[11px] font-semibold text-slate-500">{t.categoriesMinOne}</span>
            </div>
            {extraTopics.length > 0 && (
              <div className="mb-2 text-xs font-extrabold tracking-wide text-slate-500 uppercase">
                {t.coreCategoriesSubheading}
              </div>
            )}
            <div className="grid gap-2.5 sm:grid-cols-2">{coreTopics.map(renderTopicButton)}</div>
            {extraTopics.length > 0 && (
              <div className="mt-5 border-t border-amber-100 pt-4">
                <div className="mb-2">
                  <div className="text-xs font-extrabold tracking-wide text-sky-800 uppercase">
                    {t.extraCategoriesSubheading}
                  </div>
                  <p className="text-xs text-slate-500">{t.extraCategoriesHint}</p>
                </div>
                <div className="grid gap-2.5 sm:grid-cols-2">{extraTopics.map(renderTopicButton)}</div>
              </div>
            )}
          </section>

          <section className="rounded-3xl border-2 border-amber-200 bg-white p-4 shadow-xs sm:p-5">
            <h3 className="mb-3 text-sm font-extrabold text-slate-900">{t.manageChildrenHeading}</h3>
            <div className="flex flex-col gap-2">
              {childrenList.map((child) => (
                <div key={child.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-2.5">
                  {editingChildId === child.id ? (
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          maxLength={40}
                          aria-label={t.rename}
                          placeholder={t.childNamePlaceholder}
                          className="min-w-0 flex-1 rounded-xl border border-sky-300 bg-white px-3 py-1.5 text-sm font-bold"
                        />
                        <button
                          type="button"
                          onClick={() => void handleSaveEdit(child.id)}
                          className="rounded-xl bg-sky-600 px-3 py-1.5 text-xs font-bold text-white"
                        >
                          {t.save}
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingChildId(null)}
                          className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-600"
                        >
                          {t.cancel}
                        </button>
                      </div>
                      <AvatarPicker value={editAvatar} onChange={setEditAvatar} compact />
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xl">{child.avatar}</span>
                        <div>
                          <div className="flex items-center gap-1.5 text-sm font-extrabold text-slate-900">
                            <span>{child.name}</span>
                            <span className="rounded-md bg-orange-100 px-1.5 py-0.5 text-[10px] font-black text-orange-900">
                              {getChildModule(child).gradeLabel[lang]}
                            </span>
                          </div>
                          <div className="text-[11px] font-semibold text-slate-500">
                            ⭐ {child.stars} · 🔥 {child.streak} ({t.bestStreakLabel} {child.bestStreak}) · {t.levelBadge(getChildDifficulty(child))}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingChildId(child.id);
                            setEditName(child.name);
                            setEditAvatar(child.avatar);
                            setConfirmDeleteChildId(null);
                          }}
                          className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          <span>{t.rename}</span>
                        </button>
                        {childrenList.length > 1 &&
                          (confirmDeleteChildId === child.id ? (
                            <button
                              type="button"
                              onClick={() => {
                                void onDeleteChild(child.id);
                                setConfirmDeleteChildId(null);
                              }}
                              className="inline-flex h-8 items-center gap-1 rounded-lg bg-rose-600 px-2.5 text-xs font-bold text-white"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              <span>{t.confirmDelete}</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteChildId(child.id)}
                              className="inline-flex h-8 items-center justify-center rounded-lg border border-rose-200 bg-rose-50 px-2.5 text-xs font-bold text-rose-700 hover:bg-rose-100"
                              aria-label={t.delete}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
            <AddChildForm
              lang={lang}
              t={t}
              variant="panel"
              onAddChild={onAddChild}
              submitContent={
                <>
                  <Plus className="h-4 w-4" />
                  <span>{t.addChildTitle}</span>
                </>
              }
            />
          </section>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <section className="flex flex-wrap items-center justify-between gap-2 rounded-3xl border-2 border-amber-200 bg-white p-4 shadow-xs">
            <select
              value={effectiveFilterChildId}
              aria-label={t.progressFilterAria}
              onChange={(e) => {
                setFilterChildId(e.target.value);
                setConfirmClear(false);
              }}
              className="rounded-xl border-2 border-sky-200 bg-sky-50 px-3 py-1.5 text-sm font-extrabold text-sky-950"
            >
              <option value="all">{t.progressFilterAll}</option>
              {childrenList.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.avatar} {c.name} ({getChildModule(c).gradeLabel[lang]})
                </option>
              ))}
            </select>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleDownloadCsv}
                disabled={filteredAttempts.length === 0}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-45"
              >
                <Download className="h-3.5 w-3.5" />
                <span>{t.exportCsv}</span>
              </button>
              <button
                type="button"
                onClick={() => void handleCopyTsv()}
                disabled={filteredAttempts.length === 0}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-45"
              >
                <Copy className="h-3.5 w-3.5" />
                <span>{copiedTsv ? t.copiedTsv : t.copyTsv}</span>
              </button>
              {filteredAttempts.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    if (confirmClear) {
                      void onClearHistory(effectiveFilterChildId);
                      setConfirmClear(false);
                    } else {
                      setConfirmClear(true);
                    }
                  }}
                  className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold ${
                    confirmClear
                      ? 'bg-rose-600 text-white'
                      : 'border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100'
                  }`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>{confirmClear ? t.confirmClearHistory : t.clearHistory}</span>
                </button>
              )}
            </div>
          </section>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {kpiCards.map((k) => (
              <div key={k.label} className={`rounded-2xl border-2 bg-white p-3 text-center ${k.border}`}>
                <div className="text-[11px] font-bold text-slate-500 uppercase">{k.label}</div>
                <div className={`mt-1 font-black ${k.color}`}>{k.value}</div>
              </div>
            ))}
          </div>

          {stats.weakSpots.length > 0 && (
            <div className="flex items-start gap-2.5 rounded-2xl border-2 border-amber-300 bg-amber-50 p-3.5 text-amber-950">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
              <div className="text-xs sm:text-sm">
                <strong className="font-extrabold">{t.weakSpotTitle}: </strong>
                {t.weakSpotDesc(stats.weakSpots.map((w) => `${getTopicCopy(w.key, lang).short} (${w.rate}%)`).join(', '))}
              </div>
            </div>
          )}

          <section className="rounded-3xl border-2 border-amber-200 bg-white p-4 shadow-xs sm:p-5">
            <h3 className="mb-3 text-sm font-extrabold text-slate-900">{t.byCategoryTitle}</h3>
            <div className="flex flex-col gap-2.5">
              {stats.byCategory.map((item) => (
                <div key={item.key} className="flex flex-col gap-1">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-slate-700">{getTopicCopy(item.key, lang).short}</span>
                    <span className="text-slate-500">
                      {item.total > 0 ? `${item.ok}/${item.total} (${item.rate}%)` : '–'}
                    </span>
                  </div>
                  <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${item.total > 0 ? Math.max(item.rate, 4) : 0}%`,
                        backgroundColor: getTopicColor(item.key),
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-3xl border-2 border-amber-200 bg-white p-4 shadow-xs sm:p-5">
            <h3 className="mb-3 text-sm font-extrabold text-slate-900">{t.last10DaysTitle}</h3>
            <div className="grid grid-cols-10 items-end gap-1 sm:gap-2">
              {stats.days.map((d) => (
                <div key={d.key} className="flex flex-col items-center gap-1">
                  <span className="text-[9px] font-bold text-slate-500 sm:text-[10px]">
                    {d.total > 0 ? `${d.rate}%` : '–'}
                  </span>
                  <div className="flex h-20 w-full max-w-[30px] items-end overflow-hidden rounded-lg bg-slate-100">
                    <div
                      className="w-full rounded-lg bg-gradient-to-t from-orange-500 to-amber-400 transition-all duration-500"
                      style={{ height: `${d.total > 0 ? Math.max(d.rate, 6) : 0}%` }}
                    />
                  </div>
                  <span className="text-[8px] font-semibold text-slate-400 sm:text-[10px]">{d.label}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-3xl border-2 border-amber-200 bg-white p-4 shadow-xs sm:p-5">
            <h3 className="mb-3 text-sm font-extrabold text-slate-900">{t.recentAttemptsTitle}</h3>
            {filteredAttempts.length === 0 ? (
              <p className="py-4 text-center text-sm text-slate-500">{t.noAttemptsYet}</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {filteredAttempts.slice(0, 20).map((a) => (
                  <div key={a.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs sm:text-sm">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: getTopicColor(a.category) }} />
                        <span className="font-extrabold text-slate-800">{a.childName}</span>
                        <span className="rounded bg-orange-100 px-1.5 py-0.5 text-[10px] font-black text-orange-900">
                          {getCurriculumModule(a.subject, a.grade).gradeLabel[lang]}
                        </span>
                        <span className="text-slate-500">·</span>
                        <span className="truncate font-semibold text-slate-700">{a.question}</span>
                        <span className="font-bold text-slate-500">→ {a.expectedAnswer}</span>
                      </div>
                      <div className="mt-0.5 text-[11px] text-slate-500">
                        {getTopicCopy(a.category, lang).short} · {t.levelBadge(a.difficulty)} · {t.secondsShort(a.durationSec)}
                        {a.hintUsed ? ` · ${t.hintUsedBadge}` : ''}
                      </div>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                        a.firstTry ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {a.firstTry ? t.firstTryBadge : t.retryBadge}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
