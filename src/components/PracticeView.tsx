import { useEffect } from 'react';
import { ArrowRight, Check, Delete, Lightbulb } from 'lucide-react';
import type { TranslationPack } from '../i18n';
import {
  CATEGORY_COLORS,
  type ChildProfile,
  type FeedbackState,
  type Problem,
} from '../types';
import { VisualAid } from './VisualAid';

interface PracticeViewProps {
  t: TranslationPack;
  child: ChildProfile;
  problem: Problem;
  userInput: string;
  showHint: boolean;
  feedback: FeedbackState | null;
  submitting: boolean;
  onDigit: (digit: string) => void;
  onBackspace: () => void;
  onSubmitAnswer: (overrideValue?: string) => void;
  onToggleHint: () => void;
  onNextProblem: () => void;
}

export function PracticeView({
  t,
  problem,
  userInput,
  showHint,
  feedback,
  submitting,
  onDigit,
  onBackspace,
  onSubmitAnswer,
  onToggleHint,
  onNextProblem,
}: PracticeViewProps) {
  const isSuccess = feedback?.type === 'success';
  const isRetry = feedback?.type === 'retry';
  const showVisual =
    problem.visual.alwaysShow || showHint || isRetry || isSuccess;
  const showSecondary = showHint || isSuccess;
  const catColor = CATEGORY_COLORS[problem.category];

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.closest('input, textarea, select') || target.isContentEditable)
      ) {
        return;
      }
      const isInteractiveTrigger = Boolean(
        target?.closest('button, a, [role="button"]')
      );
      if (isInteractiveTrigger && (e.key === 'Enter' || e.key === ' ')) {
        return;
      }
      if (isSuccess) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onNextProblem();
        }
        return;
      }
      if (problem.inputType === 'number') {
        if (/^[0-9]$/.test(e.key)) {
          e.preventDefault();
          onDigit(e.key);
        } else if (e.key === 'Backspace') {
          e.preventDefault();
          onBackspace();
        } else if (e.key === 'Enter') {
          e.preventDefault();
          onSubmitAnswer();
        }
      } else {
        if (['<', '=', '>'].includes(e.key)) {
          e.preventDefault();
          onSubmitAnswer(e.key);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSuccess, problem.inputType, onDigit, onBackspace, onSubmitAnswer, onNextProblem]);

  const answerBoxClass = isSuccess
    ? 'border-emerald-500 bg-emerald-100 text-emerald-800'
    : isRetry
      ? 'border-rose-400 bg-rose-50 text-rose-700'
      : 'border-sky-400 bg-sky-50 text-sky-900';

  const renderEquation = () => {
    if (problem.inputType === 'compare') {
      return (
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
          <span className="rounded-2xl border-2 border-amber-200 bg-amber-50/90 px-4 py-2 text-3xl font-black text-slate-900 sm:text-4xl">
            {problem.leftLabel}
          </span>
          <span
            className={`inline-flex min-w-[60px] items-center justify-center rounded-2xl border-[3px] px-3 py-2 text-3xl font-black transition-colors sm:min-w-[72px] sm:border-4 sm:text-4xl ${answerBoxClass}`}
          >
            {userInput || '?'}
          </span>
          <span className="rounded-2xl border-2 border-amber-200 bg-amber-50/90 px-4 py-2 text-3xl font-black text-slate-900 sm:text-4xl">
            {problem.rightLabel}
          </span>
        </div>
      );
    }

    if (problem.displayEquation.includes('__')) {
      const [before, after] = problem.displayEquation.split('__');
      return (
        <div className="flex flex-wrap items-center justify-center gap-2 text-2xl font-black text-slate-900 sm:gap-3 sm:text-4xl">
          {before.trim() && (
            <span className="rounded-2xl border-2 border-amber-200 bg-amber-50/90 px-3 py-2">
              {before.trim()}
            </span>
          )}
          <span
            className={`inline-flex min-w-[64px] items-center justify-center rounded-2xl border-[3px] px-3 py-2 text-3xl font-black transition-colors sm:min-w-[80px] sm:border-4 sm:text-4xl ${answerBoxClass}`}
          >
            {userInput || '?'}
          </span>
          {after.trim() && (
            <span className="rounded-2xl border-2 border-amber-200 bg-amber-50/90 px-3 py-2">
              {after.trim()}
            </span>
          )}
        </div>
      );
    }

    const isDirectAnswer = problem.category === 'counting' || problem.category === 'money';
    const leftExpression =
      problem.halfOfValue !== undefined
        ? `${t.halfOf(problem.halfOfValue)} =`
        : problem.displayEquation.replace(/\s*=\s*\?$/, ' =');

    return (
      <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
        {!isDirectAnswer && (
          <span className="rounded-2xl border-2 border-amber-200 bg-amber-50/90 px-4 py-2 text-3xl font-black text-slate-900 sm:text-4xl">
            {leftExpression}
          </span>
        )}
        <span
          className={`inline-flex min-w-[74px] items-center justify-center rounded-2xl border-[3px] px-4 py-2 text-3xl font-black transition-colors sm:min-w-[92px] sm:border-4 sm:text-4xl ${answerBoxClass}`}
        >
          {userInput || '?'}
        </span>
        {problem.unitSuffix && (
          <span className="text-xl font-black text-slate-700 sm:text-2xl">
            {problem.unitSuffix}
          </span>
        )}
      </div>
    );
  };

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-3 px-3 py-3 sm:px-4 sm:py-4">
      {/* Top badges row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-white px-3 py-1 text-xs font-extrabold text-slate-700 shadow-xs">
          <span
            className="h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: catColor }}
            aria-hidden="true"
          />
          <span>{t.categories[problem.category].short}</span>
        </div>

        <div className="flex items-center gap-2">
          {!problem.visual.alwaysShow && !isSuccess && (
            <button
              type="button"
              onClick={onToggleHint}
              className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-100 px-3 py-1 text-xs font-extrabold text-amber-900 transition hover:bg-amber-200 active:scale-95"
            >
              <Lightbulb className="h-3.5 w-3.5" />
              <span>{showHint ? t.hideHint : t.showHint}</span>
            </button>
          )}
          <span className="rounded-full border border-sky-200 bg-sky-100 px-3 py-1 text-xs font-extrabold text-sky-900">
            {t.levelBadge(problem.difficulty)}
          </span>
        </div>
      </div>

      {/* Main problem card (no overflow-hidden clipping!) */}
      <section className="flex flex-col items-center gap-4 rounded-3xl border-[3px] border-amber-200/90 bg-white p-4 shadow-sm sm:border-4 sm:p-6">
        <p className="text-center text-sm font-bold text-slate-600 sm:text-base">
          {t.prompts[problem.promptKey]}
        </p>

        {showVisual && (
          <div className="animate-pop-in w-full">
            <VisualAid
              problemId={problem.id}
              visual={problem.visual}
              showSecondary={showSecondary}
              t={t}
            />
          </div>
        )}

        <div className="py-1">{renderEquation()}</div>

        {/* Feedback banner */}
        {feedback && (
          <div
            role="status"
            aria-live="polite"
            className={`animate-pop-in flex w-full flex-col items-center justify-between gap-2 rounded-2xl border-2 px-4 py-3 text-center sm:flex-row sm:text-left ${
              isSuccess
                ? 'border-emerald-400 bg-emerald-50 text-emerald-900'
                : 'border-amber-400 bg-amber-50 text-amber-900'
            }`}
          >
            <div>
              <p className="text-sm font-extrabold sm:text-base">{feedback.message}</p>
              {feedback.bonus && (
                <p className="text-xs font-bold text-emerald-700">{feedback.bonus}</p>
              )}
            </div>
            {isSuccess && (
              <button
                type="button"
                onClick={onNextProblem}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-extrabold text-white shadow-sm transition hover:bg-emerald-700 active:scale-95"
              >
                <span>{t.nextBtn}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        )}
      </section>

      {/* Tactile Keypad */}
      <section className="safe-bottom rounded-3xl border-2 border-slate-200 bg-white/95 p-3 shadow-sm sm:p-4">
        {problem.inputType === 'compare' ? (
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
            {(['<', '=', '>'] as const).map((sign) => (
              <button
                key={sign}
                type="button"
                disabled={isSuccess || submitting}
                onClick={() => onSubmitAnswer(sign)}
                className="flex h-16 items-center justify-center rounded-2xl border-2 border-b-4 border-sky-300 bg-gradient-to-b from-sky-50 to-sky-100 text-3xl font-black text-sky-900 transition hover:from-sky-100 hover:to-sky-200 active:translate-y-0.5 active:border-b-2 disabled:opacity-50 sm:h-20 sm:text-4xl"
              >
                {sign}
              </button>
            ))}
          </div>
        ) : (
          <div className="flex flex-col gap-2 sm:gap-2.5">
            <div className="grid grid-cols-5 gap-2">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].map((digit) => (
                <button
                  key={digit}
                  type="button"
                  disabled={isSuccess || submitting}
                  onClick={() => onDigit(digit)}
                  className="flex h-12 items-center justify-center rounded-2xl border-2 border-b-4 border-slate-300 bg-slate-50 text-xl font-black text-slate-800 transition hover:bg-sky-50 active:translate-y-0.5 active:border-b-2 disabled:opacity-50 sm:h-14 sm:text-2xl"
                >
                  {digit}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={isSuccess || submitting}
                onClick={onBackspace}
                className="flex h-12 items-center justify-center gap-1.5 rounded-2xl border-2 border-b-4 border-rose-300 bg-rose-100 px-3 text-sm font-extrabold text-rose-800 transition hover:bg-rose-200 active:translate-y-0.5 active:border-b-2 disabled:opacity-50 sm:h-14 sm:text-base"
              >
                <Delete className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" />
                <span>{t.clearBtn}</span>
              </button>
              <button
                type="button"
                disabled={isSuccess || submitting || !userInput}
                onClick={() => onSubmitAnswer()}
                className="flex h-12 items-center justify-center gap-1.5 rounded-2xl border-2 border-b-4 border-orange-700 bg-gradient-to-r from-orange-500 to-amber-500 px-3 text-sm font-extrabold text-white transition hover:from-orange-600 hover:to-amber-600 active:translate-y-0.5 active:border-b-2 disabled:opacity-45 sm:h-14 sm:text-base"
              >
                <Check className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" />
                <span>{t.checkBtn}</span>
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
