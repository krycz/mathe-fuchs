import { useState } from 'react';
import type { TranslationPack } from '../i18n';
import type { VisualAid as VisualAidType } from '../types';

interface VisualAidProps {
  problemId: string;
  visual: VisualAidType;
  showSecondary: boolean;
  t: TranslationPack;
}

export function VisualAid({ problemId, visual, showSecondary, t }: VisualAidProps) {
  const [helperDotsByProblem, setHelperDotsByProblem] = useState<Record<string, number[]>>({});
  const helperDots = helperDotsByProblem[problemId] ?? [];

  const toggleHelperDot = (idx: number) => {
    setHelperDotsByProblem((prev) => {
      const current = prev[problemId] ?? [];
      const next = current.includes(idx)
        ? current.filter((i) => i !== idx)
        : [...current, idx];
      return { ...prev, [problemId]: next };
    });
  };

  const clearHelperDots = () => {
    setHelperDotsByProblem((prev) => ({ ...prev, [problemId]: [] }));
  };

  if (visual.type === 'twentyFrame' || visual.type === 'twentyFrameSubtract') {
    const isSub = visual.type === 'twentyFrameSubtract';
    const primaryCount = isSub ? visual.total - visual.subtracted : visual.primary;
    const secondaryCount = isSub
      ? visual.subtracted
      : visual.showSecondaryOnlyOnHint && !showSecondary
        ? 0
        : visual.secondary;

    const cells = Array.from({ length: 20 }, (_, index) => {
      const isRightHalf = index % 10 === 5;
      const isPrimary = index < primaryCount;
      const isSecondary = !isPrimary && index < primaryCount + secondaryCount;
      const isHelper = !isPrimary && !isSecondary && helperDots.includes(index);

      let dotClass = 'bg-slate-100 border border-slate-200 hover:border-sky-300';
      let content: string | null = null;
      let ariaState = t.dotStates.empty;

      if (isPrimary) {
        dotClass = 'bg-rose-500 border-2 border-rose-600 shadow-inner';
        ariaState = t.dotStates.red;
      } else if (isSecondary && isSub) {
        dotClass = 'bg-rose-200 border-2 border-rose-400 text-rose-700 font-black';
        content = '✕';
        ariaState = t.dotStates.crossed;
      } else if (isSecondary) {
        dotClass = 'bg-sky-500 border-2 border-sky-600 shadow-inner';
        ariaState = t.dotStates.blue;
      } else if (isHelper) {
        dotClass = 'bg-amber-300 border-2 border-amber-500 shadow-inner';
        ariaState = t.dotStates.marked;
      }

      const interactive = !isPrimary && !isSecondary;

      return (
        <button
          key={index}
          type="button"
          onClick={() => interactive && toggleHelperDot(index)}
          disabled={!interactive}
          aria-pressed={interactive ? isHelper : undefined}
          aria-label={`${index + 1}: ${ariaState}`}
          className={`flex aspect-square w-full items-center justify-center rounded-full text-[10px] leading-none transition-transform sm:text-xs ${
            isRightHalf ? 'twenty-frame-dot-right' : ''
          } ${dotClass} ${interactive ? 'cursor-pointer active:scale-90' : 'cursor-default'}`}
        >
          {content}
        </button>
      );
    });

    return (
      <div className="mx-auto w-full max-w-[340px] rounded-2xl border-2 border-amber-200 bg-white/95 p-2.5 shadow-sm sm:max-w-[420px] sm:p-3.5">
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold tracking-wide text-amber-700 uppercase">
            {t.twentyFrameLabel}
          </span>
          {helperDots.length > 0 && (
            <button
              type="button"
              onClick={clearHelperDots}
              className="rounded-lg bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800 hover:bg-amber-200"
            >
              {t.clearTapDots}
            </button>
          )}
        </div>
        <div className="twenty-frame-grid" role="group" aria-label={t.twentyFrameLabel}>
          {cells}
        </div>
        <p className="mt-2 text-center text-[11px] text-slate-500">{t.twentyFrameTapHint}</p>
      </div>
    );
  }

  if (visual.type === 'doubleRows') {
    return (
      <div className="mx-auto w-full max-w-[360px] rounded-2xl border-2 border-purple-200 bg-purple-50 p-3 shadow-sm sm:max-w-[420px]">
        <div className="mb-2 text-center text-[11px] font-bold tracking-wide text-purple-700 uppercase">
          {t.doubleLabel}
        </div>
        <div className="flex flex-col items-center gap-2">
          {[0, 1].map((row) => (
            <div key={row} className="flex flex-wrap justify-center gap-1.5">
              {Array.from({ length: visual.base }, (_, idx) => (
                <span
                  key={idx}
                  className={`h-5 w-5 rounded-md shadow-xs sm:h-6 sm:w-6 ${
                    row === 0
                      ? 'border border-purple-600 bg-purple-500'
                      : 'border border-fuchsia-600 bg-fuchsia-500'
                  }`}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (visual.type === 'halfRows') {
    const rightCount = visual.full - visual.half;
    return (
      <div className="mx-auto w-full max-w-[360px] rounded-2xl border-2 border-purple-200 bg-purple-50 p-3 shadow-sm sm:max-w-[420px]">
        <div className="mb-2 text-center text-[11px] font-bold tracking-wide text-purple-700 uppercase">
          {t.halfLabel}
        </div>
        <div className="flex items-stretch justify-center gap-2 sm:gap-3">
          <div className="flex flex-1 flex-wrap items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-purple-500 bg-purple-200/70 p-2">
            {Array.from({ length: visual.half }, (_, idx) => (
              <span
                key={idx}
                className="h-4 w-4 rounded-full border border-purple-700 bg-purple-600 sm:h-5 sm:w-5"
              />
            ))}
          </div>
          <div className="w-0.5 self-stretch rounded-full bg-purple-300" />
          <div className="flex flex-1 flex-wrap items-center justify-center gap-1.5 rounded-xl border border-purple-200 bg-white/65 p-2 opacity-55">
            {Array.from({ length: rightCount }, (_, idx) => (
              <span
                key={idx}
                className="h-4 w-4 rounded-full border border-purple-500 bg-purple-400 sm:h-5 sm:w-5"
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (visual.type === 'compareBars') {
    return (
      <div className="mx-auto w-full max-w-[360px] rounded-2xl border-2 border-emerald-200 bg-emerald-50/80 p-3 shadow-sm sm:max-w-[420px]">
        <div className="mb-2 text-center text-[11px] font-bold tracking-wide text-emerald-800 uppercase">
          {t.compareLabel}
        </div>
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-3">
          <div className="flex flex-col items-center gap-1.5 rounded-xl bg-white/80 p-2">
            <div className="flex flex-wrap justify-center gap-1">
              {Array.from({ length: visual.leftVal }, (_, idx) => (
                <span key={idx} className="h-3 w-3 rounded-full bg-rose-500 sm:h-3.5 sm:w-3.5" />
              ))}
            </div>
            <span className="text-sm font-extrabold text-rose-700">{visual.leftVal}</span>
          </div>
          <span className="text-xs font-extrabold tracking-wide text-emerald-700 uppercase">
            vs
          </span>
          <div className="flex flex-col items-center gap-1.5 rounded-xl bg-white/80 p-2">
            <div className="flex flex-wrap justify-center gap-1">
              {Array.from({ length: visual.rightVal }, (_, idx) => (
                <span key={idx} className="h-3 w-3 rounded-full bg-sky-500 sm:h-3.5 sm:w-3.5" />
              ))}
            </div>
            <span className="text-sm font-extrabold text-sky-700">{visual.rightVal}</span>
          </div>
        </div>
      </div>
    );
  }

  // Swiss coins
  return (
    <div className="mx-auto w-full max-w-[380px] rounded-2xl border-2 border-emerald-200 bg-emerald-50/80 p-3 shadow-sm sm:max-w-[440px]">
      <div className="mb-2.5 text-center text-[11px] font-bold tracking-wide text-emerald-800 uppercase">
        {t.coinsLabel(visual.unit)}
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
        {visual.coins.map((value, idx) => {
          const isSilver = visual.unit === 'Fr.' || value === 50;
          const sizeClass =
            visual.unit === 'Fr.' && value === 5
              ? 'h-16 w-16 text-sm sm:h-20 sm:w-20 sm:text-base'
              : (visual.unit === 'Fr.' && value === 2) || (visual.unit === 'Rp.' && value === 50)
                ? 'h-14 w-14 text-xs sm:h-16 sm:w-16 sm:text-sm'
                : 'h-12 w-12 text-xs sm:h-14 sm:w-14 sm:text-sm';
          const colorClass = isSilver
            ? 'bg-gradient-to-br from-slate-100 via-white to-slate-300 border-slate-400 text-slate-800'
            : 'bg-gradient-to-br from-amber-100 via-yellow-50 to-amber-200 border-amber-400 text-amber-900';
          return (
            <div
              key={`${value}-${idx}`}
              className={`flex flex-col items-center justify-center rounded-full border-[3px] font-black shadow-md select-none ${sizeClass} ${colorClass}`}
            >
              <span className="leading-none">{value}</span>
              <span className="mt-0.5 text-[10px] font-bold opacity-80">{visual.unit}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
