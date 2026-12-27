import { useState } from 'react';
import { ArrowLeft, Check, Cloud, Flame, LogIn, LogOut, Plus, Settings, Star } from 'lucide-react';
import type { User } from 'firebase/auth';
import { getChildModule } from '../curricula/registry';
import type { TranslationPack } from '../i18n';
import type { ChildProfile, GradeId, Language, SubjectId } from '../types';
import { AddChildForm } from './ChildFormFields';

interface HeaderProps {
  lang: Language;
  t: TranslationPack;
  mode: 'practice' | 'parent';
  user: User | null;
  childrenList: ChildProfile[];
  selectedChild: ChildProfile;
  isSyncing: boolean;
  onToggleLang: () => void;
  onToggleMode: () => void;
  onSelectChild: (childId: string) => void;
  onAddChild: (name: string, avatar: string, grade: GradeId, subject?: SubjectId) => Promise<boolean>;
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
  isSyncing,
  onToggleLang,
  onToggleMode,
  onSelectChild,
  onAddChild,
  onSignIn,
  onSignOut,
}: HeaderProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const activeModule = getChildModule(selectedChild);
  const syncLabel = user ? (isSyncing ? t.syncingLabel : t.savedLabel) : t.guestBadge;

  return (
    <header className="safe-top sticky top-0 z-30 border-b-2 border-amber-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto max-w-3xl px-3 py-2 sm:px-4">
        {/* Row 1: Brand + Controls */}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => mode === 'parent' && onToggleMode()}
            className="flex min-w-0 shrink items-center gap-2 text-left"
          >
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-2 border-orange-300 bg-gradient-to-br from-orange-400 to-amber-500 text-xl shadow-xs sm:h-10 sm:w-10"
              aria-hidden="true"
            >
              🦊
            </span>
            <span className="min-w-0">
              <span className="flex items-center gap-1.5">
                <span className="truncate text-base font-extrabold text-slate-900 sm:text-lg">
                  {t.appTitle}
                </span>
                <span className="hidden rounded bg-red-600 px-1 py-0.5 text-[10px] font-black text-white sm:inline">
                  {t.countryBadge}
                </span>
              </span>
              <span className="hidden text-[11px] font-semibold text-amber-700 sm:block">
                {activeModule.subtitle[lang]}
              </span>
            </span>
          </button>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={onToggleLang}
              className="flex h-9 items-center justify-center rounded-xl border border-slate-300 bg-slate-100 px-2.5 text-xs font-extrabold text-slate-700 transition hover:bg-slate-200 active:scale-95"
              aria-label="Toggle language"
            >
              {t.switchLangLabel}
            </button>

            <button
              type="button"
              onClick={onToggleMode}
              className={`flex h-9 items-center gap-1.5 rounded-xl px-2.5 text-xs font-bold text-white transition active:scale-95 sm:px-3 ${
                mode === 'parent' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-slate-800 hover:bg-slate-900'
              }`}
              aria-label={mode === 'parent' ? t.backToPractice : t.parentControls}
            >
              {mode === 'parent' ? <ArrowLeft className="h-4 w-4 shrink-0" /> : <Settings className="h-4 w-4 shrink-0" />}
              <span className="hidden sm:inline">
                {mode === 'parent' ? t.backToPractice : t.parentControls}
              </span>
            </button>

            {user ? (
              <button
                type="button"
                onClick={onSignOut}
                title={`${user.email ?? user.displayName ?? ''} — ${t.signOut}`}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-rose-50 hover:text-rose-700 active:scale-95"
                aria-label={t.signOut}
              >
                <LogOut className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onSignIn}
                title={t.signIn}
                className="flex h-9 items-center gap-1 rounded-xl border border-sky-300 bg-sky-50 px-2.5 text-xs font-bold text-sky-900 transition hover:bg-sky-100 active:scale-95"
              >
                <LogIn className="h-3.5 w-3.5 shrink-0" />
                <span className="hidden sm:inline">{t.signIn}</span>
              </button>
            )}
          </div>
        </div>

        {/* Row 2: Child selector + add + stars & streak */}
        <div className="mt-2 flex items-center justify-between gap-2 border-t border-amber-100 pt-2">
          <div className="flex min-w-0 flex-1 items-center gap-1.5">
            <div className="flex min-w-0 max-w-[230px] flex-1 items-center gap-1 rounded-xl border-2 border-sky-200 bg-sky-50 px-2 py-1 text-sky-950">
              <span className="shrink-0 text-sm" aria-hidden="true">
                {selectedChild.avatar}
              </span>
              <select
                value={selectedChild.id}
                onChange={(e) => onSelectChild(e.target.value)}
                aria-label={t.childSelectorAria}
                className="min-w-0 flex-1 bg-transparent text-xs font-extrabold text-sky-950 focus:outline-none sm:text-sm"
              >
                {childrenList.map((child) => (
                  <option key={child.id} value={child.id}>
                    {child.name} ({getChildModule(child).gradeLabel[lang]})
                  </option>
                ))}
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

            <span className="hidden items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold sm:inline-flex" title={syncLabel}>
              {user && (isSyncing ? <Cloud className="h-3.5 w-3.5 animate-pulse text-amber-500" /> : <Check className="h-3.5 w-3.5 text-emerald-600" />)}
              <span className={user ? (isSyncing ? 'text-amber-700' : 'text-emerald-700') : 'text-slate-500'}>
                {syncLabel}
              </span>
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {([
              { Icon: Star, value: selectedChild.stars, title: t.starsLabel, box: 'border-amber-300 bg-amber-100 text-amber-900', icon: 'fill-amber-500 text-amber-500' },
              { Icon: Flame, value: selectedChild.streak, title: t.streakLabel, box: 'border-orange-300 bg-orange-100 text-orange-900', icon: 'fill-orange-500 text-orange-600' },
            ] as const).map(({ Icon, value, title, box, icon }) => (
              <div key={title} className={`flex items-center gap-1 rounded-xl border-2 px-2 py-0.5 text-xs font-black sm:px-2.5 sm:text-sm ${box}`} title={title}>
                <Icon className={`h-3.5 w-3.5 sm:h-4 sm:w-4 ${icon}`} />
                <span>{value}</span>
              </div>
            ))}
          </div>
        </div>

        {showAddForm && (
          <AddChildForm
            lang={lang}
            t={t}
            variant="header"
            submitContent={t.save}
            onAddChild={onAddChild}
            onCancel={() => setShowAddForm(false)}
          />
        )}
      </div>
    </header>
  );
}
