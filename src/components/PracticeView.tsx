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

const EQ_PILL = 'rounded-xl border-2 border-amber-200 bg-amber-50/90 px-3 py-1 font-black text-slate-900 sm:rounded-2xl sm:px-3.5 sm:py-1.5';
const EQ_TEXT = 'text-xl sm:text-3xl';
const ANSWER_BOX = 'inline-flex items-center justify-center rounded-xl border-[3px] font-black transition sm:min-w-[68px] sm:rounded-2xl sm:px-3 sm:py-1.5';

const eqSizing = (isLong: boolean) => ({
  gap: isLong ? 'gap-1.5 sm:gap-2.5' : 'gap-2 sm:gap-2.5',
  pill: isLong ? 'px-2.5 py-0.5 text-base sm:text-2xl' : 'px-3 py-1 text-xl sm:text-3xl',
  box: isLong ? 'min-w-[46px] px-2 py-0.5 text-xl sm:text-2xl' : 'min-w-[54px] px-2.5 py-1 text-2xl sm:text-3xl',
  wrap: isLong ? 'text-base sm:text-2xl' : 'text-xl sm:text-3xl',
});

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
  const catShort = getTopicCopy(problem.category, lang).short;
  const fullHintLabel = showHint ? t.hideHint : activeModule.hintButtonLabel[lang];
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
        <div className="rounded-xl border-2 border-amber-200 bg-amber-50/90 px-3 py-1.5 text-center text-xl font-black text-slate-900 sm:text-2xl">
          {resolvedEquation}
        </div>
      ) : null;
    }

    if (problem.inputType === 'compare') {
      return (
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5">
          <span className={`${EQ_PILL} ${EQ_TEXT}`}>{problem.leftLabel}</span>
          <span className={`${ANSWER_BOX} min-w-[54px] px-2.5 py-1 text-2xl sm:text-3xl ${answerBoxClass()}`}>
            {userInput || '?'}
          </span>
          <span className={`${EQ_PILL} ${EQ_TEXT}`}>{problem.rightLabel}</span>
        </div>
      );
    }

    if (isQR) {
      return (
        <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
          {leftExpression && <span className={`${EQ_PILL} ${EQ_TEXT}`}>{leftExpression}</span>}
          {([
            { slot: 'primary', val: userInput, label: t.quotientLabel },
            { slot: 'secondary', val: secondaryInput, label: t.remainderLabel },
          ] as const).map(({ slot, val, label }, idx) => (
            <div key={slot} className="contents">
              {idx === 1 && <span className="text-base font-extrabold text-slate-600 sm:text-xl">{t.remainderLabel}</span>}
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => !isSuccess && onSelectSlot(slot)}
                aria-label={label}
                aria-pressed={activeSlot === slot}
                className={`${ANSWER_BOX} min-w-[54px] px-2.5 py-1 text-2xl sm:text-3xl ${answerBoxClass(activeSlot === slot)}`}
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
      const sz = eqSizing(resolvedEquation.length > 16);
      const sideClass = `rounded-xl border-2 border-amber-200 bg-amber-50/90 sm:rounded-2xl sm:px-3.5 sm:py-1.5 ${sz.pill}`;
      return (
        <div className={`flex flex-wrap items-center justify-center font-black text-slate-900 ${sz.gap} ${sz.wrap}`}>
          {before.trim() && <span className={sideClass}>{before.trim()}</span>}
          <span className={`${ANSWER_BOX} ${sz.box} ${answerBoxClass()}`}>{userInput || '?'}</span>
          {after.trim() && <span className={sideClass}>{after.trim()}</span>}
        </div>
      );
    }

    const isLongExpr = leftExpression.length + (problem.unitSuffix ? problem.unitSuffix.length + 1 : 0) > 14;
    const sz = eqSizing(isLongExpr);
    return (
      <div className={`flex flex-wrap items-center justify-center ${sz.gap}`}>
        {leftExpression && (
          <span className={`rounded-xl border-2 border-amber-200 bg-amber-50/90 font-black text-slate-900 sm:rounded-2xl sm:px-3.5 sm:py-1.5 ${sz.pill}`}>
            {leftExpression}
          </span>
        )}
        <span className={`${ANSWER_BOX} ${sz.box} ${answerBoxClass()}`}>{userInput || '?'}</span>
        {problem.unitSuffix && (
          <span className={`font-extrabold text-slate-700 sm:text-xl ${isLongExpr ? 'text-sm' : 'text-base'}`}>
            {problem.unitSuffix}
          </span>
        )}
      </div>
    );
  };

  const renderSuccessBar = (className = '') =>
    feedback && isSuccess ? (
      <div
        role="status"
        aria-live="polite"
        className={`animate-pop-in flex w-full flex-col items-center justify-between gap-2 rounded-xl border-2 border-emerald-400 bg-emerald-50 px-3.5 py-2.5 text-center text-emerald-900 sm:flex-row sm:rounded-2xl sm:px-4 sm:text-left ${className}`}
      >
        <div>
          <p className="text-sm font-extrabold sm:text-base">{feedback.message}</p>
          {feedback.bonus && <p className="text-xs font-bold text-emerald-700">{feedback.bonus}</p>}
        </div>
        <button
          type="button"
          onClick={onNextProblem}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-extrabold text-white shadow-sm transition hover:bg-emerald-700 active:scale-95"
        >
          <span>{t.nextBtn}</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    ) : null;

  const equationNode = renderEquation();
  const retryBanner =
    feedback && isRetry ? (
      <div
        role="status"
        aria-live="polite"
        className="animate-pop-in w-full rounded-xl border-2 border-amber-400 bg-amber-50 px-2.5 py-1 text-center text-[11px] leading-tight font-extrabold text-amber-900 sm:px-3 sm:py-1.5 sm:text-xs"
      >
        {feedback.message}
      </div>
    ) : null;

  const useSideBySide =
    showVisual &&
    problem.visual.type !== 'numberLine' &&
    problem.visual.type !== 'swissMoneyMixed' &&
    Boolean(equationNode || retryBanner);

  const visualNode = showVisual ? (
    <div className={`animate-pop-in w-full${useSideBySide ? ' md:w-auto' : ''}`}>
      <VisualAid key={problem.id} visual={problem.visual} showSecondary={showHint || isSuccess} lang={lang} t={t} />
    </div>
  ) : null;

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-1.5 px-2.5 py-1.5 sm:gap-2 sm:px-4 sm:py-2">
      {/* Top badges row */}
      <div className="flex flex-nowrap items-center justify-between gap-1.5">
        <div className="inline-flex min-w-0 items-center gap-1 rounded-full border border-amber-200 bg-white px-2 py-0.5 text-[11px] font-extrabold text-slate-700 shadow-xs sm:gap-1.5 sm:px-2.5 sm:text-xs">
          <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: getTopicColor(problem.category) }} aria-hidden="true" />
          <span className="truncate" title={catShort}>{catShort}</span>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          {hasOptionalHint && !isSuccess && (
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={onToggleHint}
              aria-label={fullHintLabel}
              className="inline-flex min-h-[26px] shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-amber-300 bg-amber-100 px-2 py-1 text-[11px] font-extrabold text-amber-900 transition hover:bg-amber-200 active:scale-95 sm:px-2.5 sm:text-xs"
            >
              <Lightbulb className="h-3.5 w-3.5" />
              <span className="sm:hidden">{showHint ? t.hideHintShort : t.hintShort}</span>
              <span className="hidden sm:inline">{fullHintLabel}</span>
            </button>
          )}
          <span className="shrink-0 whitespace-nowrap rounded-full border border-sky-200 bg-sky-100 px-2 py-0.5 text-[11px] font-extrabold text-sky-900 sm:px-2.5 sm:text-xs">
            {t.levelBadge(problem.difficulty)}
          </span>
        </div>
      </div>

      {/* Main problem card */}
      <section className="flex flex-col items-center gap-1.5 rounded-2xl border-2 border-amber-200/90 bg-white p-2.5 shadow-sm sm:gap-2.5 sm:rounded-3xl sm:border-[3px] sm:p-4">
        <p className="text-center text-xs leading-snug font-bold text-slate-600 sm:text-sm">{problem.prompt[lang]}</p>
        {problem.storyText && (
          <div className="w-full max-w-xl rounded-xl border-2 border-indigo-200 bg-indigo-50/70 px-3 py-2 text-center text-xs leading-snug font-bold text-slate-800 sm:rounded-2xl sm:px-3.5 sm:text-sm">
            {problem.storyText[lang]}
          </div>
        )}
        {useSideBySide ? (
          <div className="flex w-full flex-col items-center gap-1.5 md:grid md:grid-cols-[auto_1fr] md:items-center md:gap-x-5 md:gap-y-2">
            {visualNode}
            <div className="flex w-full flex-col items-center gap-1.5 sm:gap-2.5">
              {equationNode}
              {retryBanner}
            </div>
          </div>
        ) : (
          <>
            {visualNode}
            {equationNode}
            {retryBanner}
          </>
        )}
      </section>

      {/* Tactile Keypad / Choice Controls / Success Action */}
      <section className="safe-bottom rounded-2xl border-2 border-slate-200 bg-white/95 p-1.5 shadow-sm sm:rounded-3xl sm:p-2">
        {isSuccess && problem.inputType !== 'choice' ? (
          renderSuccessBar()
        ) : problem.inputType === 'compare' ? (
          <div className="grid grid-cols-3 gap-2">
            {(['<', '=', '>'] as const).map((sign) => (
              <button
                key={sign}
                type="button"
                disabled={isSuccess || submitting}
                onClick={() => onSubmitAnswer(sign)}
                className="key-3d h-12 border-sky-300 bg-gradient-to-b from-sky-50 to-sky-100 text-2xl text-sky-900 hover:from-sky-100 hover:to-sky-200 sm:h-14 sm:text-3xl"
              >
                {sign}
              </button>
            ))}
          </div>
        ) : problem.inputType === 'choice' && problem.choices ? (
          <>
            <div className="grid grid-cols-2 gap-2">
              {problem.choices.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  disabled={isSuccess || submitting}
                  onClick={() => onSubmitAnswer(opt.value)}
                  className={`key-3d min-h-[44px] px-2.5 py-1.5 text-center text-sm disabled:opacity-55 sm:min-h-[50px] sm:text-base ${
                    userInput === opt.value && isSuccess
                      ? 'border-emerald-500 bg-emerald-100 text-emerald-900'
                      : 'border-sky-300 bg-gradient-to-b from-sky-50 to-sky-100 text-sky-950 hover:from-sky-100 hover:to-sky-200'
                  }`}
                >
                  {opt.label[lang]}
                </button>
              ))}
            </div>
            {isSuccess && renderSuccessBar('mt-2')}
          </>
        ) : (
          <div className="flex flex-col gap-1 sm:gap-1.5">
            <div className="grid grid-cols-5 gap-1 sm:gap-2">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].map((digit) => (
                <button
                  key={digit}
                  type="button"
                  disabled={isSuccess || submitting}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => onDigit(digit)}
                  className="key-3d h-10 border-slate-300 bg-slate-50 text-base text-slate-800 hover:bg-sky-50 sm:h-12 sm:text-xl"
                >
                  {digit}
                </button>
              ))}
            </div>
            <div className={`grid gap-1.5 sm:gap-2 ${isQR ? 'grid-cols-[1fr_auto_1fr]' : 'grid-cols-2'}`}>
              <button
                type="button"
                disabled={isSuccess || submitting}
                onMouseDown={(e) => e.preventDefault()}
                onClick={onBackspace}
                className="key-3d h-10 gap-1.5 border-rose-300 bg-rose-100 px-3 text-xs font-extrabold text-rose-800 hover:bg-rose-200 sm:h-12 sm:text-base"
              >
                <Delete className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" />
                <span>{t.clearBtn}</span>
              </button>
              {isQR && (
                <button
                  type="button"
                  disabled={isSuccess || submitting}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => onSelectSlot(activeSlot === 'primary' ? 'secondary' : 'primary')}
                  aria-label={activeSlot === 'primary' ? t.switchToRemainderBtn : t.switchToQuotientBtn}
                  className="key-3d h-10 whitespace-nowrap border-sky-300 bg-sky-50 px-2.5 text-xs font-extrabold text-sky-900 hover:bg-sky-100 sm:h-12 sm:px-3 sm:text-sm"
                >
                  <span className="sm:hidden">{activeSlot === 'primary' ? t.switchToRemainderShort : t.switchToQuotientShort}</span>
                  <span className="hidden sm:inline">{activeSlot === 'primary' ? t.switchToRemainderBtn : t.switchToQuotientBtn}</span>
                </button>
              )}
              <button
                type="button"
                disabled={isSuccess || submitting || !canSubmitNumber}
                onClick={() => onSubmitAnswer()}
                className="key-3d h-10 gap-1.5 border-orange-700 bg-gradient-to-r from-orange-500 to-amber-500 px-3 text-xs font-extrabold text-white hover:from-orange-600 hover:to-amber-600 disabled:opacity-45 sm:h-12 sm:text-base"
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
