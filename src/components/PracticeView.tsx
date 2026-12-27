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
  const showVisual = problem.visual.alwaysShow || showHint || isRetry || isSuccess;
  const showSecondary = showHint || isSuccess;
  const catColor = getTopicColor(problem.category);
  const catCopy = getTopicCopy(problem.category, lang);
  const activeModule = getChildModule(child);

  const canSubmitNumber =
    problem.inputType === 'quotientRemainder'
      ? userInput.trim().length > 0 && secondaryInput.trim().length > 0
      : userInput.trim().length > 0;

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

      const blurFocusedTrigger = () => {
        if (
          document.activeElement instanceof HTMLElement &&
          document.activeElement.closest('button, a, [role="button"]')
        ) {
          document.activeElement.blur();
        }
      };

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
          const idx = Number(e.key) - 1;
          if (idx >= 0 && idx < problem.choices.length) {
            e.preventDefault();
            blurFocusedTrigger();
            onSubmitAnswer(problem.choices[idx].value);
          }
        }
        return;
      }

      if (problem.inputType === 'quotientRemainder') {
        if (/^[0-9]$/.test(e.key)) {
          e.preventDefault();
          blurFocusedTrigger();
          onDigit(e.key);
        } else if (e.key === 'Backspace') {
          e.preventDefault();
          blurFocusedTrigger();
          onBackspace();
        } else if (
          e.key === ' ' ||
          e.key === 'r' ||
          e.key === 'R' ||
          e.key === 'ArrowRight' ||
          e.key === 'ArrowLeft'
        ) {
          e.preventDefault();
          blurFocusedTrigger();
          onSelectSlot(activeSlot === 'primary' ? 'secondary' : 'primary');
        } else if (e.key === 'Enter') {
          e.preventDefault();
          if (activeSlot === 'primary' && userInput && !secondaryInput) {
            onSelectSlot('secondary');
          } else {
            onSubmitAnswer();
          }
        }
        return;
      }

      // Standard 'number'
      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        blurFocusedTrigger();
        onDigit(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        blurFocusedTrigger();
        onBackspace();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        onSubmitAnswer();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    activeSlot,
    isSuccess,
    onBackspace,
    onDigit,
    onNextProblem,
    onSelectSlot,
    onSubmitAnswer,
    problem.choices,
    problem.inputType,
    secondaryInput,
    userInput,
  ]);

  const answerBoxClass = (focused = true) =>
    isSuccess
      ? 'border-emerald-500 bg-emerald-100 text-emerald-800'
      : isRetry
        ? 'border-rose-400 bg-rose-50 text-rose-700'
        : focused
          ? 'border-sky-500 bg-sky-50 text-sky-900 ring-2 ring-sky-200'
          : 'border-slate-300 bg-slate-50 text-slate-700';

  const resolvedEquation =
    typeof problem.displayEquation === 'string'
      ? problem.displayEquation
      : problem.displayEquation?.[lang];

  const renderEquation = () => {
    if (problem.inputType === 'choice') {
      if (!resolvedEquation) return null;
      return (
        <div className="rounded-xl border-2 border-amber-200 bg-amber-50/90 px-3 py-1.5 text-center text-xl font-black text-slate-900 sm:text-2xl">
          {resolvedEquation}
        </div>
      );
    }

    if (problem.inputType === 'compare') {
      return (
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5">
          <span className="rounded-xl border-2 border-amber-200 bg-amber-50/90 px-3 py-1 text-xl font-black text-slate-900 sm:rounded-2xl sm:px-3.5 sm:py-1.5 sm:text-3xl">
            {problem.leftLabel}
          </span>
          <span
            className={`inline-flex min-w-[54px] items-center justify-center rounded-xl border-[3px] px-2.5 py-1 text-2xl font-black transition-colors sm:min-w-[68px] sm:rounded-2xl sm:px-3 sm:py-1.5 sm:text-3xl ${answerBoxClass()}`}
          >
            {userInput || '?'}
          </span>
          <span className="rounded-xl border-2 border-amber-200 bg-amber-50/90 px-3 py-1 text-xl font-black text-slate-900 sm:rounded-2xl sm:px-3.5 sm:py-1.5 sm:text-3xl">
            {problem.rightLabel}
          </span>
        </div>
      );
    }

    if (problem.inputType === 'quotientRemainder') {
      const leftExpr = (resolvedEquation ?? '').replace(/\s*=\s*\?$/, ' =');
      return (
        <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
          {leftExpr && (
            <span className="rounded-xl border-2 border-amber-200 bg-amber-50/90 px-3 py-1 text-xl font-black text-slate-900 sm:rounded-2xl sm:px-3.5 sm:py-1.5 sm:text-3xl">
              {leftExpr}
            </span>
          )}
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => !isSuccess && onSelectSlot('primary')}
            aria-label={t.quotientLabel}
            aria-pressed={activeSlot === 'primary'}
            className={`inline-flex min-w-[54px] items-center justify-center rounded-xl border-[3px] px-2.5 py-1 text-2xl font-black transition sm:min-w-[68px] sm:rounded-2xl sm:px-3 sm:py-1.5 sm:text-3xl ${answerBoxClass(
              activeSlot === 'primary'
            )}`}
          >
            {userInput || '?'}
          </button>
          <span className="text-base font-extrabold text-slate-600 sm:text-xl">
            {t.remainderLabel}
          </span>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => !isSuccess && onSelectSlot('secondary')}
            aria-label={t.remainderLabel}
            aria-pressed={activeSlot === 'secondary'}
            className={`inline-flex min-w-[54px] items-center justify-center rounded-xl border-[3px] px-2.5 py-1 text-2xl font-black transition sm:min-w-[68px] sm:rounded-2xl sm:px-3 sm:py-1.5 sm:text-3xl ${answerBoxClass(
              activeSlot === 'secondary'
            )}`}
          >
            {secondaryInput || '?'}
          </button>
        </div>
      );
    }

    if (resolvedEquation && resolvedEquation.includes('__')) {
      const [before, after] = resolvedEquation.split('__');
      const isLongBlank = resolvedEquation.length > 16;
      return (
        <div
          className={`flex flex-wrap items-center justify-center font-black text-slate-900 ${
            isLongBlank
              ? 'gap-1.5 text-base sm:gap-2.5 sm:text-2xl'
              : 'gap-2 text-xl sm:gap-2.5 sm:text-3xl'
          }`}
        >
          {before.trim() && (
            <span
              className={`rounded-xl border-2 border-amber-200 bg-amber-50/90 sm:rounded-2xl sm:px-3.5 sm:py-1.5 ${
                isLongBlank ? 'px-2.5 py-0.5' : 'px-3 py-1'
              }`}
            >
              {before.trim()}
            </span>
          )}
          <span
            className={`inline-flex items-center justify-center rounded-xl border-[3px] font-black transition-colors sm:min-w-[68px] sm:rounded-2xl sm:px-3 sm:py-1.5 ${
              isLongBlank
                ? 'min-w-[46px] px-2 py-0.5 text-xl sm:text-2xl'
                : 'min-w-[54px] px-2.5 py-1 text-2xl sm:text-3xl'
            } ${answerBoxClass()}`}
          >
            {userInput || '?'}
          </span>
          {after.trim() && (
            <span
              className={`rounded-xl border-2 border-amber-200 bg-amber-50/90 sm:rounded-2xl sm:px-3.5 sm:py-1.5 ${
                isLongBlank ? 'px-2.5 py-0.5' : 'px-3 py-1'
              }`}
            >
              {after.trim()}
            </span>
          )}
        </div>
      );
    }

    const leftExpression = resolvedEquation
      ? resolvedEquation.replace(/\s*=\s*\?$/, ' =')
      : '';
    const isLongExpr =
      leftExpression.length +
        (problem.unitSuffix ? problem.unitSuffix.length + 1 : 0) >
      14;

    return (
      <div
        className={`flex flex-wrap items-center justify-center ${
          isLongExpr ? 'gap-1.5 sm:gap-2.5' : 'gap-2 sm:gap-2.5'
        }`}
      >
        {leftExpression && (
          <span
            className={`rounded-xl border-2 border-amber-200 bg-amber-50/90 font-black text-slate-900 sm:rounded-2xl sm:px-3.5 sm:py-1.5 ${
              isLongExpr
                ? 'px-2.5 py-0.5 text-base sm:text-2xl'
                : 'px-3 py-1 text-xl sm:text-3xl'
            }`}
          >
            {leftExpression}
          </span>
        )}
        <span
          className={`inline-flex items-center justify-center rounded-xl border-[3px] font-black transition-colors sm:min-w-[68px] sm:rounded-2xl sm:px-3 sm:py-1.5 ${
            isLongExpr
              ? 'min-w-[46px] px-2 py-0.5 text-xl sm:text-2xl'
              : 'min-w-[54px] px-2.5 py-1 text-2xl sm:text-3xl'
          } ${answerBoxClass()}`}
        >
          {userInput || '?'}
        </span>
        {problem.unitSuffix && (
          <span
            className={`font-extrabold text-slate-700 sm:text-xl ${
              isLongExpr ? 'text-sm' : 'text-base'
            }`}
          >
            {problem.unitSuffix}
          </span>
        )}
      </div>
    );
  };

  const renderSuccessBar = (className = '') => {
    if (!feedback || !isSuccess) return null;
    return (
      <div
        role="status"
        aria-live="polite"
        className={`animate-pop-in flex w-full flex-col items-center justify-between gap-2 rounded-xl border-2 border-emerald-400 bg-emerald-50 px-3.5 py-2.5 text-center text-emerald-900 sm:flex-row sm:rounded-2xl sm:px-4 sm:text-left ${className}`}
      >
        <div>
          <p className="text-sm font-extrabold sm:text-base">{feedback.message}</p>
          {feedback.bonus && (
            <p className="text-xs font-bold text-emerald-700">{feedback.bonus}</p>
          )}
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
    );
  };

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
      <VisualAid
        problemId={problem.id}
        visual={problem.visual}
        showSecondary={showSecondary}
        lang={lang}
        t={t}
      />
    </div>
  ) : null;

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-1.5 px-2.5 py-1.5 sm:gap-2 sm:px-4 sm:py-2">
      {/* Top badges row */}
      <div className="flex flex-nowrap items-center justify-between gap-1.5">
        <div className="inline-flex min-w-0 items-center gap-1 rounded-full border border-amber-200 bg-white px-2 py-0.5 text-[11px] font-extrabold text-slate-700 shadow-xs sm:gap-1.5 sm:px-2.5 sm:text-xs">
          <span
            className="h-2.5 w-2.5 shrink-0 rounded-full"
            style={{ backgroundColor: catColor }}
            aria-hidden="true"
          />
          <span className="truncate" title={catCopy.short}>
            {catCopy.short}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {(() => {
            const hasOptionalHint =
              !problem.visual.alwaysShow ||
              (problem.visual.type === 'analogClock' && Boolean(problem.visual.caption)) ||
              (problem.visual.type === 'geometryVisual' &&
                (problem.visual.variant === 'dice' ||
                  (problem.visual.variant === 'symmetry' &&
                    Boolean(problem.visual.showAxesOnHint))));
            if (!hasOptionalHint || isSuccess) return null;
            const fullHintLabel = showHint
              ? t.hideHint
              : activeModule.hintButtonLabel[lang];
            return (
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={onToggleHint}
                aria-label={fullHintLabel}
                className="inline-flex min-h-[26px] shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-amber-300 bg-amber-100 px-2 py-1 text-[11px] font-extrabold text-amber-900 transition hover:bg-amber-200 active:scale-95 sm:px-2.5 sm:text-xs"
              >
                <Lightbulb className="h-3.5 w-3.5" />
                <span className="sm:hidden">
                  {showHint ? t.hideHintShort : t.hintShort}
                </span>
                <span className="hidden sm:inline">{fullHintLabel}</span>
              </button>
            );
          })()}
          <span className="shrink-0 whitespace-nowrap rounded-full border border-sky-200 bg-sky-100 px-2 py-0.5 text-[11px] font-extrabold text-sky-900 sm:px-2.5 sm:text-xs">
            {t.levelBadge(problem.difficulty)}
          </span>
        </div>
      </div>

      {/* Main problem card */}
      <section className="flex flex-col items-center gap-1.5 rounded-2xl border-2 border-amber-200/90 bg-white p-2.5 shadow-sm sm:gap-2.5 sm:rounded-3xl sm:border-[3px] sm:p-4">
        <p className="text-center text-xs leading-snug font-bold text-slate-600 sm:text-sm">
          {problem.prompt[lang]}
        </p>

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
                className="flex h-12 items-center justify-center rounded-xl border-2 border-b-4 border-sky-300 bg-gradient-to-b from-sky-50 to-sky-100 text-2xl font-black text-sky-900 transition hover:from-sky-100 hover:to-sky-200 active:translate-y-0.5 active:border-b-2 disabled:opacity-50 sm:h-14 sm:rounded-2xl sm:text-3xl"
              >
                {sign}
              </button>
            ))}
          </div>
        ) : problem.inputType === 'choice' && problem.choices ? (
          <>
            <div className="grid grid-cols-2 gap-2">
              {problem.choices.map((opt) => {
                const selected = userInput === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    disabled={isSuccess || submitting}
                    onClick={() => onSubmitAnswer(opt.value)}
                    className={`flex min-h-[44px] items-center justify-center rounded-xl border-2 border-b-4 px-2.5 py-1.5 text-center text-sm font-black transition active:translate-y-0.5 active:border-b-2 disabled:opacity-55 sm:min-h-[50px] sm:rounded-2xl sm:text-base ${
                      selected && isSuccess
                        ? 'border-emerald-500 bg-emerald-100 text-emerald-900'
                        : 'border-sky-300 bg-gradient-to-b from-sky-50 to-sky-100 text-sky-950 hover:from-sky-100 hover:to-sky-200'
                    }`}
                  >
                    {opt.label[lang]}
                  </button>
                );
              })}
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
                  className="flex h-10 items-center justify-center rounded-xl border-2 border-b-4 border-slate-300 bg-slate-50 text-base font-black text-slate-800 transition hover:bg-sky-50 active:translate-y-0.5 active:border-b-2 disabled:opacity-50 sm:h-12 sm:rounded-2xl sm:text-xl"
                >
                  {digit}
                </button>
              ))}
            </div>
            <div
              className={`grid gap-1.5 sm:gap-2 ${
                problem.inputType === 'quotientRemainder'
                  ? 'grid-cols-[1fr_auto_1fr]'
                  : 'grid-cols-2'
              }`}
            >
              <button
                type="button"
                disabled={isSuccess || submitting}
                onMouseDown={(e) => e.preventDefault()}
                onClick={onBackspace}
                className="flex h-10 items-center justify-center gap-1.5 rounded-xl border-2 border-b-4 border-rose-300 bg-rose-100 px-3 text-xs font-extrabold text-rose-800 transition hover:bg-rose-200 active:translate-y-0.5 active:border-b-2 disabled:opacity-50 sm:h-12 sm:rounded-2xl sm:text-base"
              >
                <Delete className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" />
                <span>{t.clearBtn}</span>
              </button>
              {problem.inputType === 'quotientRemainder' && (
                <button
                  type="button"
                  disabled={isSuccess || submitting}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() =>
                    onSelectSlot(activeSlot === 'primary' ? 'secondary' : 'primary')
                  }
                  aria-label={
                    activeSlot === 'primary'
                      ? t.switchToRemainderBtn
                      : t.switchToQuotientBtn
                  }
                  className="flex h-10 items-center justify-center whitespace-nowrap rounded-xl border-2 border-b-4 border-sky-300 bg-sky-50 px-2.5 text-xs font-extrabold text-sky-900 transition hover:bg-sky-100 active:translate-y-0.5 active:border-b-2 disabled:opacity-50 sm:h-12 sm:rounded-2xl sm:px-3 sm:text-sm"
                >
                  <span className="sm:hidden">
                    {activeSlot === 'primary'
                      ? t.switchToRemainderShort
                      : t.switchToQuotientShort}
                  </span>
                  <span className="hidden sm:inline">
                    {activeSlot === 'primary'
                      ? t.switchToRemainderBtn
                      : t.switchToQuotientBtn}
                  </span>
                </button>
              )}
              <button
                type="button"
                disabled={isSuccess || submitting || !canSubmitNumber}
                onClick={() => onSubmitAnswer()}
                className="flex h-10 items-center justify-center gap-1.5 rounded-xl border-2 border-b-4 border-orange-700 bg-gradient-to-r from-orange-500 to-amber-500 px-3 text-xs font-extrabold text-white transition hover:from-orange-600 hover:to-amber-600 active:translate-y-0.5 active:border-b-2 disabled:opacity-45 sm:h-12 sm:rounded-2xl sm:text-base"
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
