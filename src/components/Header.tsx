import { useState } from 'react';
import { Flame, HelpCircle, LogIn, LogOut, Plus, Settings, Star, ArrowLeft, Check, Cloud } from 'lucide-react';
import type { User } from 'firebase/auth';
import { CURRICULUM_LIST, getChildModule } from '../curricula/registry';
import type { TranslationPack } from '../i18n';
import {
  AVATAR_OPTIONS,
  type ChildProfile,
  type GradeId,
  type Language,
  type SubjectId,
} from '../types';

export type SyncStatus = 'guest' | 'synced' | 'syncing' | 'reconnecting' | 'auth_expired';

interface HeaderProps {
  lang: Language;
  t: TranslationPack;
  mode: 'practice' | 'parent';
  user: User | null;
  childrenList: ChildProfile[];
  selectedChild: ChildProfile;
  syncStatus: SyncStatus;
  onToggleLang: () => void;
  onToggleMode: () => void;
  onSelectChild: (childId: string) => void;
  onAddChild: (
    name: string,
    avatar: string,
    grade: GradeId,
    subject?: SubjectId
  ) => Promise<boolean>;
  onSignIn: () => void;
  onSignOut: () => void;
}

export function Header({
  lang,
  t,
  mode,
  user,
  childrenList,
  selectedChild,
  syncStatus,
  onToggleLang,
  onToggleMode,
  onSelectChild,
  onAddChild,
  onSignIn,
  onSignOut,
}: HeaderProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newAvatar, setNewAvatar] = useState<string>(AVATAR_OPTIONS[0]);
  const [newGrade, setNewGrade] = useState<GradeId>(1);
  const [adding, setAdding] = useState(false);

  const handleSubmitNewChild = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newName.trim().slice(0, 40);
    if (!cleaned || adding) return;
    setAdding(true);
    try {
      const ok = await onAddChild(cleaned, newAvatar, newGrade, 'math');
      if (ok) {
        setNewName('');
        setShowAddForm(false);
      }
    } finally {
      setAdding(false);
    }
  };

  return (
    <header className="safe-top sticky top-0 z-30 border-b-2 border-amber-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto max-w-3xl px-3 py-1 sm:px-4">
        {/* Row 1: Brand + Controls (never overlaps at 320px) */}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => mode === 'parent' && onToggleMode()}
            className="flex min-w-0 shrink items-center gap-2 text-left"
          >
            <span
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border-2 border-orange-300 bg-gradient-to-br from-orange-400 to-amber-500 text-lg shadow-xs"
              aria-hidden="true"
            >
              🦊
            </span>
            <span className="min-w-0">
              <span className="flex items-center gap-1.5">
                <span className="truncate text-sm font-extrabold text-slate-900 sm:text-base">
                  {t.appTitle}
                </span>
                <span className="hidden rounded bg-red-600 px-1 py-0.5 text-[10px] font-black text-white sm:inline">
                  {t.countryBadge}
                </span>
              </span>
            </span>
          </button>

          <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
            <button
              type="button"
              onClick={onToggleLang}
              className="flex h-8 items-center justify-center rounded-xl border border-slate-300 bg-slate-100 px-2 text-xs font-extrabold text-slate-700 transition hover:bg-slate-200 active:scale-95 sm:px-2.5"
              aria-label="Toggle language"
            >
              {t.switchLangLabel}
            </button>

            <a
              href={`/help/${lang}.html`}
              target="_blank"
              rel="noopener noreferrer"
              title={t.helpLabel}
              aria-label={t.helpLabel}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-amber-300 bg-amber-50 text-amber-800 transition hover:bg-amber-100 active:scale-95 sm:w-8"
            >
              <HelpCircle className="h-4 w-4" />
            </a>

            <button
              type="button"
              onClick={onToggleMode}
              className={`flex h-8 items-center gap-1.5 rounded-xl px-2 text-xs font-bold text-white transition active:scale-95 sm:px-3 ${
                mode === 'parent'
                  ? 'bg-emerald-600 hover:bg-emerald-700'
                  : 'bg-slate-800 hover:bg-slate-900'
              }`}
              aria-label={mode === 'parent' ? t.backToPractice : t.parentControls}
            >
              {mode === 'parent' ? (
                <ArrowLeft className="h-4 w-4 shrink-0" />
              ) : (
                <Settings className="h-4 w-4 shrink-0" />
              )}
              <span className="hidden sm:inline">
                {mode === 'parent' ? t.backToPractice : t.parentControls}
              </span>
            </button>

            {user && syncStatus !== 'auth_expired' ? (
              <button
                type="button"
                onClick={onSignOut}
                title={`${user.email ?? user.displayName ?? ''} — ${t.signOut}`}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-rose-50 hover:text-rose-700 active:scale-95"
                aria-label={t.signOut}
              >
                <LogOut className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onSignIn}
                title={syncStatus === 'auth_expired' ? t.signInAgain : t.signIn}
                className={`flex h-8 items-center gap-1 rounded-xl border px-2 text-xs font-bold transition active:scale-95 sm:px-2.5 ${
                  syncStatus === 'auth_expired'
                    ? 'border-rose-300 bg-rose-50 text-rose-900 hover:bg-rose-100'
                    : 'border-sky-300 bg-sky-50 text-sky-900 hover:bg-sky-100'
                }`}
              >
                <LogIn className="h-3.5 w-3.5 shrink-0" />
                <span className="hidden sm:inline">
                  {syncStatus === 'auth_expired' ? t.signInAgain : t.signIn}
                </span>
              </button>
            )}
          </div>
        </div>

        {/* Row 2: Child selector + add + ALWAYS-VISIBLE stars & streak */}
        <div className="mt-1 flex items-center justify-between gap-2 border-t border-amber-100 pt-1">
          <div className="flex min-w-0 flex-1 items-center gap-1.5">
            <div className="flex min-w-0 max-w-[230px] flex-1 items-center gap-1 rounded-xl border-2 border-sky-200 bg-sky-50 px-2 py-0.5 text-sky-950">
              <span className="shrink-0 text-sm" aria-hidden="true">
                {selectedChild.avatar}
              </span>
              <select
                value={selectedChild.id}
                onChange={(e) => onSelectChild(e.target.value)}
                aria-label={t.childSelectorAria}
                className="min-w-0 flex-1 bg-transparent text-xs font-extrabold text-sky-950 focus:outline-none sm:text-sm"
              >
                {childrenList.map((child) => {
                  const mod = getChildModule(child);
                  return (
                    <option key={child.id} value={child.id}>
                      {child.name} ({mod.gradeLabel[lang]})
                    </option>
                  );
                })}
              </select>
            </div>

            <button
              type="button"
              onClick={() => setShowAddForm((prev) => !prev)}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border-2 border-sky-200 bg-white text-sky-700 transition hover:bg-sky-50 active:scale-95"
              aria-label={t.addChildTitle}
              title={t.addChildTitle}
            >
              <Plus className="h-4 w-4" />
            </button>

            {syncStatus === 'auth_expired' ? (
              <button
                type="button"
                onClick={onSignIn}
                className="hidden shrink-0 items-center gap-1 rounded-full border border-rose-300 bg-rose-50 px-2 py-0.5 text-[11px] font-bold text-rose-800 transition hover:bg-rose-100 active:scale-95 sm:inline-flex"
                title={t.signInAgain}
              >
                <LogIn className="h-3 w-3 shrink-0" />
                <span>{t.sessionExpiredLabel}</span>
              </button>
            ) : syncStatus === 'reconnecting' ? (
              <span
                className="inline-flex shrink-0 items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-1.5 py-0.5 text-[11px] font-bold text-amber-800 sm:px-2"
                title={t.reconnectingLabel}
              >
                <Cloud className="h-3.5 w-3.5 animate-pulse text-amber-600" />
                <span className="hidden sm:inline">{t.reconnectingLabel}</span>
              </span>
            ) : (
              <span
                className="hidden items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold sm:inline-flex"
                title={
                  syncStatus === 'syncing'
                    ? t.syncingLabel
                    : syncStatus === 'synced'
                      ? t.savedLabel
                      : t.guestBadge
                }
              >
                {syncStatus === 'syncing' ? (
                  <Cloud className="h-3.5 w-3.5 animate-pulse text-amber-500" />
                ) : syncStatus === 'synced' ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                ) : null}
                <span
                  className={
                    syncStatus === 'syncing'
                      ? 'text-amber-700'
                      : syncStatus === 'synced'
                        ? 'text-emerald-700'
                        : 'text-slate-500'
                  }
                >
                  {syncStatus === 'syncing'
                    ? t.syncingLabel
                    : syncStatus === 'synced'
                      ? t.savedLabel
                      : t.guestBadge}
                </span>
              </span>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <div
              className="flex items-center gap-1 rounded-xl border-2 border-amber-300 bg-amber-100 px-2 py-0.5 text-xs font-black text-amber-900 sm:px-2.5 sm:text-sm"
              title={t.starsLabel}
            >
              <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
              <span>{selectedChild.stars}</span>
            </div>
            <div
              className="flex items-center gap-1 rounded-xl border-2 border-orange-300 bg-orange-100 px-2 py-0.5 text-xs font-black text-orange-900 sm:px-2.5 sm:text-sm"
              title={t.streakLabel}
            >
              <Flame className="h-3.5 w-3.5 fill-orange-500 text-orange-600" />
              <span>{selectedChild.streak}</span>
            </div>
          </div>
        </div>

        {/* Inline add-child form */}
        {showAddForm && (
          <form
            onSubmit={handleSubmitNewChild}
            className="animate-pop-in mt-2 rounded-2xl border-2 border-sky-200 bg-sky-50/90 p-2.5"
          >
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                maxLength={40}
                placeholder={t.childNamePlaceholder}
                autoFocus
                className="min-w-[120px] flex-1 rounded-xl border border-sky-300 bg-white px-3 py-1.5 text-sm font-semibold text-slate-900 focus:border-sky-500 focus:outline-none"
              />
              <div className="flex items-center gap-1">
                {CURRICULUM_LIST.map((mod) => {
                  const selected = newGrade === mod.grade;
                  return (
                    <button
                      key={mod.id}
                      type="button"
                      onClick={() => setNewGrade(mod.grade)}
                      aria-pressed={selected}
                      className={`rounded-xl border px-2.5 py-1.5 text-xs font-extrabold transition ${
                        selected
                          ? 'border-orange-500 bg-orange-500 text-white'
                          : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {mod.gradeLabel[lang]}
                    </button>
                  );
                })}
              </div>
              <button
                type="submit"
                disabled={!newName.trim() || adding}
                className="rounded-xl bg-sky-600 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-sky-700 disabled:opacity-50"
              >
                {t.save}
              </button>
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-100"
              >
                {t.cancel}
              </button>
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {AVATAR_OPTIONS.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => setNewAvatar(emoji)}
                  className={`flex h-8 w-8 items-center justify-center rounded-lg border text-base transition ${
                    newAvatar === emoji
                      ? 'scale-105 border-sky-500 bg-sky-200'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </form>
        )}
      </div>
    </header>
  );
}
