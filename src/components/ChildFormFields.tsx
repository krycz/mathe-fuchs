import { useState, type ReactNode } from 'react';
import { CURRICULUM_LIST } from '../curricula/registry';
import type { TranslationPack } from '../i18n';
import { AVATAR_OPTIONS, type GradeId, type Language, type SubjectId } from '../types';

export function AvatarPicker({
  value,
  onChange,
  compact = false,
}: {
  value: string;
  onChange: (emoji: string) => void;
  compact?: boolean;
}) {
  return (
    <div className={`flex flex-wrap ${compact ? 'gap-1' : 'mt-2 gap-1.5'}`}>
      {AVATAR_OPTIONS.map((emoji) => (
        <button
          key={emoji}
          type="button"
          onClick={() => onChange(emoji)}
          className={`flex h-8 w-8 items-center justify-center rounded-lg border text-base transition ${
            value === emoji ? 'border-sky-500 bg-sky-200' : 'border-slate-200 bg-white hover:bg-slate-50'
          }`}
        >
          {emoji}
        </button>
      ))}
    </div>
  );
}

export function AddChildForm({
  lang,
  t,
  onAddChild,
  onCancel,
  submitContent,
  variant,
}: {
  lang: Language;
  t: TranslationPack;
  onAddChild: (name: string, avatar: string, grade: GradeId, subject?: SubjectId) => Promise<boolean>;
  onCancel?: () => void;
  submitContent: ReactNode;
  variant: 'header' | 'panel';
}) {
  const [name, setName] = useState('');
  const [avatar, setAvatar] = useState<string>(AVATAR_OPTIONS[0]);
  const [grade, setGrade] = useState<GradeId>(1);
  const [adding, setAdding] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = name.trim().slice(0, 40);
    if (!cleaned || adding) return;
    setAdding(true);
    try {
      const ok = await onAddChild(cleaned, avatar, grade, 'math');
      if (ok) {
        setName('');
        onCancel?.();
      }
    } finally {
      setAdding(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={
        variant === 'header'
          ? 'animate-pop-in mt-2 rounded-2xl border-2 border-sky-200 bg-sky-50/90 p-2.5'
          : 'mt-3 rounded-2xl border-2 border-dashed border-sky-200 bg-sky-50/50 p-3'
      }
    >
      <div className="flex flex-wrap items-center gap-2">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={40}
          placeholder={t.childNamePlaceholder}
          autoFocus={variant === 'header'}
          className="min-w-[120px] flex-1 rounded-xl border border-sky-300 bg-white px-3 py-1.5 text-sm font-semibold text-slate-900 focus:border-sky-500 focus:outline-none"
        />
        <div className="flex items-center gap-1" role="group" aria-label={t.chooseGradeLabel}>
          {CURRICULUM_LIST.map((mod) => {
            const selected = grade === mod.grade;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => setGrade(mod.grade)}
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
          disabled={!name.trim() || adding}
          className="inline-flex items-center gap-1 rounded-xl bg-sky-600 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-sky-700 disabled:opacity-45"
        >
          {submitContent}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-100"
          >
            {t.cancel}
          </button>
        )}
      </div>
      <AvatarPicker value={avatar} onChange={setAvatar} />
    </form>
  );
}
