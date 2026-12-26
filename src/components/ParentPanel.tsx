import { useMemo, useState } from 'react';
import {
  BarChart3,
  Copy,
  Download,
  Pencil,
  Plus,
  SlidersHorizontal,
  Trash2,
  Check,
  AlertTriangle,
} from 'lucide-react';
import type { TranslationPack } from '../i18n';
import {
  AVATAR_OPTIONS,
  CATEGORY_COLORS,
  CATEGORY_KEYS,
  type AttemptLog,
  type CategoryKey,
  type ChildProfile,
  type ChildSettings,
  type Difficulty,
} from '../types';

interface ParentPanelProps {
  t: TranslationPack;
  childrenList: ChildProfile[];
  selectedChild: ChildProfile;
  attempts: AttemptLog[];
  onSelectChild: (childId: string) => void;
  onUpdateChildSettings: (childId: string, settings: ChildSettings) => Promise<void>;
  onAddChild: (name: string, avatar: string) => Promise<boolean>;
  onRenameChild: (childId: string, name: string, avatar: string) => Promise<void>;
  onDeleteChild: (childId: string) => Promise<void>;
  onClearHistory: (childId: string | 'all') => Promise<void>;
}

function dayKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function ParentPanel({
  t,
  childrenList,
  selectedChild,
  attempts,
  onSelectChild,
  onUpdateChildSettings,
  onAddChild,
  onRenameChild,
  onDeleteChild,
  onClearHistory,
}: ParentPanelProps) {
  const [tab, setTab] = useState<'settings' | 'progress'>('settings');
  const [filterChildId, setFilterChildId] = useState<string>('all');
  const [newName, setNewName] = useState('');
  const [newAvatar, setNewAvatar] = useState<string>(AVATAR_OPTIONS[0]);
  const [editingChildId, setEditingChildId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editAvatar, setEditAvatar] = useState<string>('🦊');
  const [confirmDeleteChildId, setConfirmDeleteChildId] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [copiedTsv, setCopiedTsv] = useState(false);
  const [addingChild, setAddingChild] = useState(false);

  const filteredAttempts = useMemo(() => {
    if (filterChildId === 'all') return attempts;
    return attempts.filter((a) => a.childId === filterChildId);
  }, [attempts, filterChildId]);

  const stats = useMemo(() => {
    const total = filteredAttempts.length;
    const firstTries = filteredAttempts.filter((a) => a.firstTry).length;
    const pct = total > 0 ? Math.round((firstTries / total) * 100) : 0;
    const avgTime =
      total > 0
        ? filteredAttempts.reduce((sum, a) => sum + (Number.isFinite(a.durationSec) ? a.durationSec : 0), 0) / total
        : 0;

    const targetChildren =
      filterChildId === 'all'
        ? childrenList
        : childrenList.filter((c) => c.id === filterChildId);
    const totalStars = targetChildren.reduce((s, c) => s + c.stars, 0);
    const bestStreak = targetChildren.reduce((s, c) => Math.max(s, c.bestStreak), 0);

    const byCategory = CATEGORY_KEYS.map((key) => {
      const items = filteredAttempts.filter((a) => a.category === key);
      const ok = items.filter((a) => a.firstTry).length;
      const rate = items.length > 0 ? Math.round((ok / items.length) * 100) : 0;
      return { key, total: items.length, ok, rate };
    });

    const weakSpots = byCategory.filter((c) => c.total >= 3 && c.rate < 75);

    const days: { key: string; label: string; total: number; ok: number; rate: number }[] = [];
    for (let i = 9; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = dayKey(d);
      const daily = filteredAttempts.filter((a) => {
        if (!a.createdAt) return false;
        const dt = typeof a.createdAt.toDate === 'function' ? a.createdAt.toDate() : new Date();
        return dayKey(dt) === key;
      });
      const ok = daily.filter((a) => a.firstTry).length;
      const rate = daily.length > 0 ? Math.round((ok / daily.length) * 100) : 0;
      const label = new Intl.DateTimeFormat(t.htmlLang, { day: '2-digit', month: '2-digit' }).format(d);
      days.push({ key, label, total: daily.length, ok, rate });
    }

    return { total, firstTries, pct, avgTime, totalStars, bestStreak, byCategory, weakSpots, days };
  }, [filteredAttempts, childrenList, filterChildId, t.htmlLang]);

  const handleSetDifficulty = (difficulty: Difficulty) => {
    void onUpdateChildSettings(selectedChild.id, {
      ...selectedChild.settings,
      difficulty,
    });
  };

  const handleToggleBridging = (allowBridging: boolean) => {
    void onUpdateChildSettings(selectedChild.id, {
      ...selectedChild.settings,
      allowBridging,
    });
  };

  const handleToggleCategory = (cat: CategoryKey) => {
    const current = selectedChild.settings.categories;
    const enabledCount = CATEGORY_KEYS.filter((k) => current[k]).length;
    if (current[cat] && enabledCount <= 1) return;
    void onUpdateChildSettings(selectedChild.id, {
      ...selectedChild.settings,
      categories: { ...current, [cat]: !current[cat] },
    });
  };

  const handleAddChildSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newName.trim().slice(0, 40);
    if (!cleaned || addingChild) return;
    setAddingChild(true);
    try {
      const ok = await onAddChild(cleaned, newAvatar);
      if (ok) {
        setNewName('');
      }
    } finally {
      setAddingChild(false);
    }
  };

  const handleSaveEdit = async (childId: string) => {
    const cleaned = editName.trim().slice(0, 40);
    if (!cleaned) return;
    await onRenameChild(childId, cleaned, editAvatar);
    setEditingChildId(null);
  };

  const sanitizeExportCell = (raw: string) => {
    const normalized = raw.replace(/[\t\r\n]+/g, ' ');
    return /^[=+\-@]/.test(normalized) ? `'${normalized}` : normalized;
  };

  const buildRows = () => {
    const header = [
      'Timestamp',
      'Child',
      'Category',
      'Difficulty',
      'Question',
      'Answer',
      'FirstTry',
      'Attempts',
      'DurationSec',
      'HintUsed',
    ];
    const rows = filteredAttempts.map((a) =>
      [
        a.createdAt && typeof a.createdAt.toDate === 'function'
          ? a.createdAt.toDate().toISOString()
          : '',
        a.childName,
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
    return { header, rows };
  };

  const handleDownloadCsv = () => {
    const { header, rows } = buildRows();
    const escapeCsv = (val: string) => `"${val.replaceAll('"', '""')}"`;
    const csv = [header, ...rows].map((r) => r.map(escapeCsv).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'mathe-fuchs-fortschritt.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyTsv = async () => {
    const { header, rows } = buildRows();
    const tsv = [header, ...rows].map((r) => r.join('\t')).join('\n');
    await navigator.clipboard.writeText(tsv);
    setCopiedTsv(true);
    setTimeout(() => setCopiedTsv(false), 2000);
  };

  return (
    <div className="safe-bottom mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 px-3 py-4 sm:px-4">
      {/* Tabs */}
      <div className="grid grid-cols-2 gap-2 rounded-2xl border-2 border-amber-200 bg-white p-1.5 shadow-xs">
        <button
          type="button"
          onClick={() => setTab('settings')}
          className={`flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-extrabold transition sm:text-sm ${
            tab === 'settings'
              ? 'bg-slate-800 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <SlidersHorizontal className="h-4 w-4 shrink-0" />
          <span>{t.tabs.settings}</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('progress')}
          className={`flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-extrabold transition sm:text-sm ${
            tab === 'progress'
              ? 'bg-slate-800 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <BarChart3 className="h-4 w-4 shrink-0" />
          <span>{t.tabs.progress}</span>
        </button>
      </div>

      {tab === 'settings' ? (
        <div className="flex flex-col gap-4">
          {/* Per-child selector bar */}
          <section className="rounded-3xl border-2 border-amber-200 bg-white p-4 shadow-xs sm:p-5">
            <div className="mb-3">
              <h2 className="text-base font-extrabold text-slate-900">
                {t.editChildSettings}:{' '}
                <span className="text-orange-600">
                  {selectedChild.avatar} {selectedChild.name}
                </span>
              </h2>
              <p className="text-xs text-slate-500">{t.settingsPerChildHint}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {childrenList.map((child) => {
                const active = child.id === selectedChild.id;
                return (
                  <button
                    key={child.id}
                    type="button"
                    onClick={() => onSelectChild(child.id)}
                    className={`inline-flex items-center gap-1.5 rounded-xl border-2 px-3 py-1.5 text-sm font-bold transition ${
                      active
                        ? 'border-orange-500 bg-orange-100 text-orange-900'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span>{child.avatar}</span>
                    <span>{child.name}</span>
                    <span className="rounded-md bg-white/80 px-1.5 py-0.5 text-[10px] font-black text-slate-600">
                      {t.levelBadge(child.settings.difficulty)}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Difficulty levels */}
          <section className="rounded-3xl border-2 border-amber-200 bg-white p-4 shadow-xs sm:p-5">
            <div className="grid gap-2.5 sm:grid-cols-3">
              {([1, 2, 3] as Difficulty[]).map((level) => {
                const selected = selectedChild.settings.difficulty === level;
                return (
                  <button
                    key={level}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => handleSetDifficulty(level)}
                    className={`flex flex-col items-start gap-1 rounded-2xl border-2 p-3 text-left transition ${
                      selected
                        ? 'border-sky-500 bg-sky-50 text-sky-950 shadow-xs'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span className="text-sm font-extrabold">{t.levels[level].title}</span>
                    <span className="text-xs leading-snug text-slate-600">
                      {t.levels[level].desc}
                    </span>
                  </button>
                );
              })}
            </div>

            {selectedChild.settings.difficulty === 2 && (
              <label className="mt-3 flex cursor-pointer items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-3">
                <input
                  type="checkbox"
                  checked={selectedChild.settings.allowBridging}
                  onChange={(e) => handleToggleBridging(e.target.checked)}
                  className="mt-0.5 h-5 w-5 accent-orange-500"
                />
                <span>
                  <span className="block text-sm font-extrabold text-amber-950">
                    {t.allowBridgingTitle}
                  </span>
                  <span className="block text-xs text-amber-800">{t.allowBridgingDesc}</span>
                </span>
              </label>
            )}
          </section>

          {/* Categories */}
          <section className="rounded-3xl border-2 border-amber-200 bg-white p-4 shadow-xs sm:p-5">
            <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-sm font-extrabold text-slate-900">{t.categoriesHeading}</h3>
              <span className="text-[11px] font-semibold text-slate-500">
                {t.categoriesMinOne}
              </span>
            </div>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {CATEGORY_KEYS.map((key) => {
                const enabled = selectedChild.settings.categories[key];
                const enabledCount = CATEGORY_KEYS.filter(
                  (k) => selectedChild.settings.categories[k]
                ).length;
                const locked = enabled && enabledCount <= 1;
                return (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={enabled}
                    disabled={locked}
                    onClick={() => handleToggleCategory(key)}
                    className={`flex items-start gap-3 rounded-2xl border-2 p-3 text-left transition ${
                      enabled
                        ? 'border-emerald-400 bg-emerald-50/70 text-slate-900'
                        : 'border-slate-200 bg-slate-50 text-slate-500 opacity-75'
                    } ${locked ? 'cursor-not-allowed' : 'hover:shadow-xs active:scale-[0.99]'}`}
                  >
                    <span
                      className="mt-1 h-3 w-3 shrink-0 rounded-full"
                      style={{ backgroundColor: CATEGORY_COLORS[key] }}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-extrabold">
                        {t.categories[key].name}
                      </span>
                      <span className="block text-xs text-slate-600">
                        {t.categories[key].desc}
                      </span>
                    </span>
                    <span
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                        enabled
                          ? 'border-emerald-600 bg-emerald-600 text-white'
                          : 'border-slate-300 bg-white'
                      }`}
                    >
                      {enabled && <Check className="h-3.5 w-3.5" />}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Manage children */}
          <section className="rounded-3xl border-2 border-amber-200 bg-white p-4 shadow-xs sm:p-5">
            <h3 className="mb-3 text-sm font-extrabold text-slate-900">
              {t.manageChildrenHeading}
            </h3>
            <div className="flex flex-col gap-2">
              {childrenList.map((child) => {
                const isEditing = editingChildId === child.id;
                const isConfirmingDelete = confirmDeleteChildId === child.id;
                return (
                  <div
                    key={child.id}
                    className="rounded-2xl border border-slate-200 bg-slate-50 p-2.5"
                  >
                    {isEditing ? (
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
                        <div className="flex flex-wrap gap-1">
                          {AVATAR_OPTIONS.map((emoji) => (
                            <button
                              key={emoji}
                              type="button"
                              onClick={() => setEditAvatar(emoji)}
                              className={`flex h-8 w-8 items-center justify-center rounded-lg border text-base ${
                                editAvatar === emoji
                                  ? 'border-sky-500 bg-sky-200'
                                  : 'border-slate-200 bg-white'
                              }`}
                            >
                              {emoji}
                            </button>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-xl">{child.avatar}</span>
                          <div>
                            <div className="text-sm font-extrabold text-slate-900">
                              {child.name}
                            </div>
                            <div className="text-[11px] font-semibold text-slate-500">
                              ⭐ {child.stars} · 🔥 {child.streak} ({t.bestStreakLabel}{' '}
                              {child.bestStreak}) · {t.levelBadge(child.settings.difficulty)}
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
                          {childrenList.length > 1 && (
                            isConfirmingDelete ? (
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
                            )
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Add child form */}
            <form onSubmit={handleAddChildSubmit} className="mt-3 rounded-2xl border-2 border-dashed border-sky-200 bg-sky-50/50 p-3">
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  maxLength={40}
                  placeholder={t.childNamePlaceholder}
                  className="min-w-[140px] flex-1 rounded-xl border border-sky-300 bg-white px-3 py-1.5 text-sm font-semibold"
                />
                <button
                  type="submit"
                  disabled={!newName.trim() || addingChild}
                  className="inline-flex items-center gap-1 rounded-xl bg-sky-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-sky-700 disabled:opacity-45"
                >
                  <Plus className="h-4 w-4" />
                  <span>{t.addChildTitle}</span>
                </button>
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {AVATAR_OPTIONS.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => setNewAvatar(emoji)}
                    className={`flex h-8 w-8 items-center justify-center rounded-lg border text-base ${
                      newAvatar === emoji ? 'border-sky-500 bg-sky-200' : 'border-slate-200 bg-white'
                    }`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </form>
          </section>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {/* Filter & Actions */}
          <section className="flex flex-wrap items-center justify-between gap-2 rounded-3xl border-2 border-amber-200 bg-white p-4 shadow-xs">
            <select
              value={filterChildId}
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
                  {c.avatar} {c.name}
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
                confirmClear ? (
                  <button
                    type="button"
                    onClick={() => {
                      void onClearHistory(filterChildId === 'all' ? 'all' : filterChildId);
                      setConfirmClear(false);
                    }}
                    className="inline-flex items-center gap-1 rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-bold text-white"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>{t.confirmClearHistory}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmClear(true)}
                    className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>{t.clearHistory}</span>
                  </button>
                )
              )}
            </div>
          </section>

          {/* KPI Cards */}
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <div className="rounded-2xl border-2 border-amber-200 bg-white p-3 text-center">
              <div className="text-[11px] font-bold text-slate-500 uppercase">{t.kpiSolved}</div>
              <div className="mt-1 text-2xl font-black text-slate-900">{stats.total}</div>
            </div>
            <div className="rounded-2xl border-2 border-emerald-200 bg-white p-3 text-center">
              <div className="text-[11px] font-bold text-slate-500 uppercase">{t.kpiFirstTry}</div>
              <div className="mt-1 text-2xl font-black text-emerald-700">{stats.pct}%</div>
            </div>
            <div className="rounded-2xl border-2 border-sky-200 bg-white p-3 text-center">
              <div className="text-[11px] font-bold text-slate-500 uppercase">{t.kpiAvgTime}</div>
              <div className="mt-1 text-2xl font-black text-sky-700">
                {stats.total > 0 ? t.secondsShort(stats.avgTime) : '–'}
              </div>
            </div>
            <div className="rounded-2xl border-2 border-orange-200 bg-white p-3 text-center">
              <div className="text-[11px] font-bold text-slate-500 uppercase">{t.kpiStars}</div>
              <div className="mt-1 text-xl font-black text-amber-700">
                ⭐ {stats.totalStars} · 🔥 {stats.bestStreak}
              </div>
            </div>
          </div>

          {/* Weak spot tip */}
          {stats.weakSpots.length > 0 && (
            <div className="flex items-start gap-2.5 rounded-2xl border-2 border-amber-300 bg-amber-50 p-3.5 text-amber-950">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
              <div className="text-xs sm:text-sm">
                <strong className="font-extrabold">{t.weakSpotTitle}: </strong>
                {t.weakSpotDesc(
                  stats.weakSpots.map((w) => `${t.categories[w.key].short} (${w.rate}%)`).join(', ')
                )}
              </div>
            </div>
          )}

          {/* Category Accuracy Bars */}
          <section className="rounded-3xl border-2 border-amber-200 bg-white p-4 shadow-xs sm:p-5">
            <h3 className="mb-3 text-sm font-extrabold text-slate-900">{t.byCategoryTitle}</h3>
            <div className="flex flex-col gap-2.5">
              {stats.byCategory.map((item) => (
                <div key={item.key} className="flex flex-col gap-1">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-slate-700">{t.categories[item.key].short}</span>
                    <span className="text-slate-500">
                      {item.total > 0 ? `${item.ok}/${item.total} (${item.rate}%)` : '–'}
                    </span>
                  </div>
                  <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${item.total > 0 ? Math.max(item.rate, 4) : 0}%`,
                        backgroundColor: CATEGORY_COLORS[item.key],
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 10-day bar chart */}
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
                  <span className="text-[8px] font-semibold text-slate-400 sm:text-[10px]">
                    {d.label}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* Recent attempts list */}
          <section className="rounded-3xl border-2 border-amber-200 bg-white p-4 shadow-xs sm:p-5">
            <h3 className="mb-3 text-sm font-extrabold text-slate-900">
              {t.recentAttemptsTitle}
            </h3>
            {filteredAttempts.length === 0 ? (
              <p className="py-4 text-center text-sm text-slate-500">{t.noAttemptsYet}</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {filteredAttempts.slice(0, 20).map((a) => (
                  <div
                    key={a.id}
                    className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs sm:text-sm"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: CATEGORY_COLORS[a.category] }}
                        />
                        <span className="font-extrabold text-slate-800">{a.childName}</span>
                        <span className="text-slate-500">·</span>
                        <span className="truncate font-semibold text-slate-700">{a.question}</span>
                        <span className="font-bold text-slate-500">→ {a.expectedAnswer}</span>
                      </div>
                      <div className="mt-0.5 text-[11px] text-slate-500">
                        {t.levelBadge(a.difficulty)} · {t.secondsShort(a.durationSec)}
                        {a.hintUsed ? ` · ${t.hintUsedBadge}` : ''}
                      </div>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                        a.firstTry
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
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
