import { useEffect } from 'react';
import { ArrowRight, Check, Delete, Lightbulb } from 'lucide-react';
import { getChildModule, getTopicColor, getTopicCopy } from '../curricula/registry';
import type { TranslationPack } from '../i18n';
import type { ChildProfile, FeedbackState, Language, Problem } from '../types';
import { VisualAid } from './VisualAid';

export type InputSlot = 'primary' | 'secondary';

interface PracticeViewProps {
  lang: Language;
  t: TranslationPack;
  child: ChildProfile;
  problem: Problem;
  userInput: string;
  secondaryInput: string;
  activeSlot: InputSlot;
  showHint: boolean;
  feedback: FeedbackState | null;
  submitting: boolean;
  onDigit: (digit: string) => void;
  onBackspace: () => void;
  onSelectSlot: (slot: InputSlot) => void;
  onSubmitAnswer: (overrideValue?: string) => void;
  onToggleHint: () => void;
  onNextProblem: () => void;
}

const EQ_PILL = 'rounded-2xl border-2 border-amber-200 bg-amber-50/90 px-4 py-2 text-2xl font-black text-slate-900 sm:text-4xl';
const ANSWER_BOX = 'inline-flex items-center justify-center rounded-2xl border-[3px] py-2 font-black transition sm:border-4 sm:text-4xl';

export function PracticeView({
  lang,
  t,
  child,
  problem,
  userInput,
  secondaryInput,
  activeSlot,
  showHint,
  feedback,
  submitting,
  onDigit,
  onBackspace,
  onSelectSlot,
  onSubmitAnswer,
  onToggleHint,
  onNextProblem,
}: PracticeViewProps) {
  const isSuccess = feedback?.type === 'success';
  const isRetry = feedback?.type === 'retry';
  const isQR = problem.inputType === 'quotientRemainder';
  const showVisual = problem.visual.alwaysShow || showHint || isRetry || isSuccess;
  const activeModule = getChildModule(child);
  const canSubmitNumber = userInput.trim().length > 0 && (!isQR || secondaryInput.trim().length > 0);
  const hasOptionalHint =
    !problem.visual.alwaysShow ||
    (problem.visual.type === 'analogClock' && Boolean(problem.visual.caption)) ||
    (problem.visual.type === 'geometryVisual' &&
      (problem.visual.variant === 'dice' ||
        (problem.visual.variant === 'symmetry' && Boolean(problem.visual.showAxesOnHint))));

  useEffect(() => {
    const blurFocusedTrigger = () => {
      if (
        document.activeElement instanceof HTMLElement &&
        document.activeElement.closest('button, a, [role="button"]')
      ) {
        document.activeElement.blur();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.closest('input, textarea, select') || target.isContentEditable)) return;
      if (target?.closest('button, a, [role="button"]') && (e.key === 'Enter' || e.key === ' ')) return;

      if (isSuccess) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onNextProblem();
        }
        return;
      }

      if (problem.inputType === 'compare') {
        if (['<', '=', '>'].includes(e.key)) {
          e.preventDefault();
          blurFocusedTrigger();
          onSubmitAnswer(e.key);
        }
        return;
      }

      if (problem.inputType === 'choice' && problem.choices) {
        if (/^[1-4]$/.test(e.key)) {
          const opt = problem.choices[Number(e.key) - 1];
          if (opt) {
            e.preventDefault();
            blurFocusedTrigger();
            onSubmitAnswer(opt.value);
          }
        }
        return;
      }

      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        blurFocusedTrigger();
        onDigit(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        blurFocusedTrigger();
        onBackspace();
      } else if (isQR && [' ', 'r', 'R', 'ArrowRight', 'ArrowLeft'].includes(e.key)) {
        e.preventDefault();
        blurFocusedTrigger();
        onSelectSlot(activeSlot === 'primary' ? 'secondary' : 'primary');
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (isQR && activeSlot === 'primary' && userInput && !secondaryInput) {
          onSelectSlot('secondary');
        } else {
          onSubmitAnswer();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeSlot, isQR, isSuccess, onBackspace, onDigit, onNextProblem, onSelectSlot, onSubmitAnswer, problem.choices, problem.inputType, secondaryInput, userInput]);

  const answerBoxClass = (focused = true) =>
    isSuccess
      ? 'border-emerald-500 bg-emerald-100 text-emerald-800'
      : isRetry
        ? 'border-rose-400 bg-rose-50 text-rose-700'
        : focused
          ? 'border-sky-500 bg-sky-50 text-sky-900 ring-2 ring-sky-200'
          : 'border-slate-300 bg-slate-50 text-slate-700';

  const resolvedEquation =
    typeof problem.displayEquation === 'string' ? problem.displayEquation : problem.displayEquation?.[lang];
  const leftExpression = resolvedEquation ? resolvedEquation.replace(/\s*=\s*\?$/, ' =') : '';

  const renderEquation = () => {
    if (problem.inputType === 'choice') {
      return resolvedEquation ? (
        <div className="rounded-2xl border-2 border-amber-200 bg-amber-50/90 px-4 py-2 text-center text-2xl font-black text-slate-900 sm:text-3xl">
          {resolvedEquation}
        </div>
      ) : null;
    }

    if (problem.inputType === 'compare') {
      return (
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
          <span className={EQ_PILL}>{problem.leftLabel}</span>
          <span className={`${ANSWER_BOX} min-w-[60px] px-3 text-3xl sm:min-w-[72px] ${answerBoxClass()}`}>
            {userInput || '?'}
          </span>
          <span className={EQ_PILL}>{problem.rightLabel}</span>
        </div>
      );
    }

    if (isQR) {
      return (
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5">
          {leftExpression && <span className={EQ_PILL}>{leftExpression}</span>}
          {([
            { slot: 'primary', val: userInput, label: t.quotientLabel, minW: 'min-w-[64px] sm:min-w-[80px]' },
            { slot: 'secondary', val: secondaryInput, label: t.remainderLabel, minW: 'min-w-[58px] sm:min-w-[72px]' },
          ] as const).map(({ slot, val, label, minW }, idx) => (
            <div key={slot} className="contents">
              {idx === 1 && <span className="text-lg font-extrabold text-slate-600 sm:text-2xl">{t.remainderLabel}</span>}
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => !isSuccess && onSelectSlot(slot)}
                aria-label={label}
                aria-pressed={activeSlot === slot}
                className={`${ANSWER_BOX} ${minW} px-3 text-2xl ${answerBoxClass(activeSlot === slot)}`}
              >
                {val || '?'}
              </button>
            </div>
          ))}
        </div>
      );
    }

    if (resolvedEquation?.includes('__')) {
      const [before, after] = resolvedEquation.split('__');
      return (
        <div className="flex flex-wrap items-center justify-center gap-2 text-2xl font-black text-slate-900 sm:gap-3 sm:text-4xl">
          {before.trim() && <span className="rounded-2xl border-2 border-amber-200 bg-amber-50/90 px-3 py-2">{before.trim()}</span>}
          <span className={`${ANSWER_BOX} min-w-[68px] px-3 text-3xl sm:min-w-[84px] ${answerBoxClass()}`}>
            {userInput || '?'}
          </span>
          {after.trim() && <span className="rounded-2xl border-2 border-amber-200 bg-amber-50/90 px-3 py-2">{after.trim()}</span>}
        </div>
      );
    }

    return (
      <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
        {leftExpression && <span className={EQ_PILL}>{leftExpression}</span>}
        <span className={`${ANSWER_BOX} min-w-[78px] px-4 text-3xl sm:min-w-[96px] ${answerBoxClass()}`}>
          {userInput || '?'}
        </span>
        {problem.unitSuffix && <span className="text-xl font-black text-slate-700 sm:text-2xl">{problem.unitSuffix}</span>}
      </div>
    );
  };

  const equationNode = renderEquation();

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-3 px-3 py-3 sm:px-4 sm:py-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="rounded-full border border-orange-200 bg-orange-100 px-2.5 py-1 text-xs font-extrabold text-orange-950">
            {activeModule.gradeLabel[lang]}
          </span>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-white px-3 py-1 text-xs font-extrabold text-slate-700 shadow-xs">
            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: getTopicColor(problem.category) }} aria-hidden="true" />
            <span>{getTopicCopy(problem.category, lang).short}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {hasOptionalHint && !isSuccess && (
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={onToggleHint}
              className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-100 px-3 py-1 text-xs font-extrabold text-amber-900 transition hover:bg-amber-200 active:scale-95"
            >
              <Lightbulb className="h-3.5 w-3.5" />
              <span>{showHint ? t.hideHint : activeModule.hintButtonLabel[lang]}</span>
            </button>
          )}
          <span className="rounded-full border border-sky-200 bg-sky-100 px-3 py-1 text-xs font-extrabold text-sky-900">
            {t.levelBadge(problem.difficulty)}
          </span>
        </div>
      </div>

      <section className="flex flex-col items-center gap-4 rounded-3xl border-[3px] border-amber-200/90 bg-white p-4 shadow-sm sm:border-4 sm:p-6">
        <p className="text-center text-sm font-bold text-slate-600 sm:text-base">{problem.prompt[lang]}</p>
        {problem.storyText && (
          <div className="w-full max-w-xl rounded-2xl border-2 border-indigo-200 bg-indigo-50/70 px-4 py-3 text-center text-sm leading-relaxed font-bold text-slate-800 sm:text-base">
            {problem.storyText[lang]}
          </div>
        )}
        {showVisual && (
          <div className="animate-pop-in w-full">
            <VisualAid key={problem.id} visual={problem.visual} showSecondary={showHint || isSuccess} lang={lang} t={t} />
          </div>
        )}
        {equationNode && <div className="py-1">{equationNode}</div>}
        {feedback && (
          <div
            role="status"
            aria-live="polite"
            className={`animate-pop-in flex w-full flex-col items-center justify-between gap-2 rounded-2xl border-2 px-4 py-3 text-center sm:flex-row sm:text-left ${
              isSuccess ? 'border-emerald-400 bg-emerald-50 text-emerald-900' : 'border-amber-400 bg-amber-50 text-amber-900'
            }`}
          >
            <div>
              <p className="text-sm font-extrabold sm:text-base">{feedback.message}</p>
              {feedback.bonus && <p className="text-xs font-bold text-emerald-700">{feedback.bonus}</p>}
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
        ) : problem.inputType === 'choice' && problem.choices ? (
          <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
            {problem.choices.map((opt) => (
              <button
                key={opt.value}
                type="button"
                disabled={isSuccess || submitting}
                onClick={() => onSubmitAnswer(opt.value)}
                className={`flex min-h-[56px] items-center justify-center rounded-2xl border-2 border-b-4 px-3 py-2.5 text-center text-base font-black transition active:translate-y-0.5 active:border-b-2 disabled:opacity-55 sm:min-h-[64px] sm:text-lg ${
                  userInput === opt.value && isSuccess
                    ? 'border-emerald-500 bg-emerald-100 text-emerald-900'
                    : 'border-sky-300 bg-gradient-to-b from-sky-50 to-sky-100 text-sky-950 hover:from-sky-100 hover:to-sky-200'
                }`}
              >
                {opt.label[lang]}
              </button>
            ))}
          </div>
        ) : (
          <div className="flex flex-col gap-2 sm:gap-2.5">
            {isQR && (
              <div className="flex items-center justify-center gap-2">
                <button
                  type="button"
                  disabled={isSuccess || submitting}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => onSelectSlot(activeSlot === 'primary' ? 'secondary' : 'primary')}
                  className="rounded-xl border border-sky-300 bg-sky-50 px-3 py-1 text-xs font-extrabold text-sky-900 hover:bg-sky-100 disabled:opacity-50"
                >
                  {activeSlot === 'primary' ? t.switchToRemainderBtn : t.switchToQuotientBtn}
                </button>
              </div>
            )}
            <div className="grid grid-cols-5 gap-2">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].map((digit) => (
                <button
                  key={digit}
                  type="button"
                  disabled={isSuccess || submitting}
                  onMouseDown={(e) => e.preventDefault()}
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
                onMouseDown={(e) => e.preventDefault()}
                onClick={onBackspace}
                className="flex h-12 items-center justify-center gap-1.5 rounded-2xl border-2 border-b-4 border-rose-300 bg-rose-100 px-3 text-sm font-extrabold text-rose-800 transition hover:bg-rose-200 active:translate-y-0.5 active:border-b-2 disabled:opacity-50 sm:h-14 sm:text-base"
              >
                <Delete className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" />
                <span>{t.clearBtn}</span>
              </button>
              <button
                type="button"
                disabled={isSuccess || submitting || !canSubmitNumber}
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
