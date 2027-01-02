import { useState } from 'react';
import { ArrowLeft, Check, Cloud, Flame, HelpCircle, LogIn, LogOut, Plus, Settings, Star } from 'lucide-react';
import type { User } from 'firebase/auth';
import { getChildModule } from '../curricula/registry';
import type { TranslationPack } from '../i18n';
import type { ChildProfile, GradeId, Language, SubjectId } from '../types';
import { AddChildForm } from './ChildFormFields';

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
  syncStatus,
  onToggleLang,
  onToggleMode,
  onSelectChild,
  onAddChild,
  onSignIn,
  onSignOut,
}: HeaderProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const isExpired = syncStatus === 'auth_expired';
  const signInLabel = isExpired ? t.signInAgain : t.signIn;
  const syncMeta = {
    syncing: { label: t.syncingLabel, text: 'text-amber-700', icon: <Cloud className="h-3.5 w-3.5 animate-pulse text-amber-500" /> },
    synced: { label: t.savedLabel, text: 'text-emerald-700', icon: <Check className="h-3.5 w-3.5 text-emerald-600" /> },
    guest: { label: t.guestBadge, text: 'text-slate-500', icon: null },
  }[syncStatus === 'syncing' || syncStatus === 'synced' ? syncStatus : 'guest'];

  return (
    <header className="safe-top sticky top-0 z-30 border-b-2 border-amber-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto max-w-3xl px-3 py-1 sm:px-4">
        {/* Row 1: Brand + Controls */}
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
            <span className="flex min-w-0 items-center gap-1.5">
              <span className="truncate text-sm font-extrabold text-slate-900 sm:text-base">
                {t.appTitle}
              </span>
              <span className="hidden rounded bg-red-600 px-1 py-0.5 text-[10px] font-black text-white sm:inline">
                {t.countryBadge}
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
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-amber-300 bg-amber-50 text-amber-800 transition hover:bg-amber-100 active:scale-95"
            >
              <HelpCircle className="h-4 w-4" />
            </a>

            <button
              type="button"
              onClick={onToggleMode}
              className={`flex h-8 items-center gap-1.5 rounded-xl px-2 text-xs font-bold text-white transition active:scale-95 sm:px-3 ${
                mode === 'parent' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-slate-800 hover:bg-slate-900'
              }`}
              aria-label={mode === 'parent' ? t.backToPractice : t.parentControls}
            >
              {mode === 'parent' ? <ArrowLeft className="h-4 w-4 shrink-0" /> : <Settings className="h-4 w-4 shrink-0" />}
              <span className="hidden sm:inline">
                {mode === 'parent' ? t.backToPractice : t.parentControls}
              </span>
            </button>

            {user && !isExpired ? (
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
                title={signInLabel}
                className={`flex h-8 items-center gap-1 rounded-xl border px-2 text-xs font-bold transition active:scale-95 sm:px-2.5 ${
                  isExpired
                    ? 'border-rose-300 bg-rose-50 text-rose-900 hover:bg-rose-100'
                    : 'border-sky-300 bg-sky-50 text-sky-900 hover:bg-sky-100'
                }`}
              >
                <LogIn className="h-3.5 w-3.5 shrink-0" />
                <span className="hidden sm:inline">{signInLabel}</span>
              </button>
            )}
          </div>
        </div>

        {/* Row 2: Child selector + add + sync status + stars & streak */}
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

            {isExpired ? (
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
                title={syncMeta.label}
              >
                {syncMeta.icon}
                <span className={syncMeta.text}>{syncMeta.label}</span>
              </span>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {([
              { Icon: Star, value: selectedChild.stars, title: t.starsLabel, box: 'border-amber-300 bg-amber-100 text-amber-900', icon: 'fill-amber-500 text-amber-500' },
              { Icon: Flame, value: selectedChild.streak, title: t.streakLabel, box: 'border-orange-300 bg-orange-100 text-orange-900', icon: 'fill-orange-500 text-orange-600' },
            ] as const).map(({ Icon, value, title, box, icon }) => (
              <div key={title} className={`flex items-center gap-1 rounded-xl border-2 px-2 py-0.5 text-xs font-black sm:px-2.5 sm:text-sm ${box}`} title={title}>
                <Icon className={`h-3.5 w-3.5 ${icon}`} />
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
