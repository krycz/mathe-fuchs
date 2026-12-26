import { useState, type ReactNode } from 'react';
import type { TranslationPack } from '../i18n';
import type {
  Language,
  SolidKind,
  SymmetryShapeKind,
  VisualAid as VisualAidType,
} from '../types';

interface VisualAidProps {
  visual: VisualAidType;
  showSecondary: boolean;
  lang: Language;
  t: TranslationPack;
}

type Pt = [number, number];
type Seg = [number, number, number, number];

function VisualCard({
  className,
  paddingClass = 'p-3',
  title,
  titleClassName,
  uppercaseTitle = true,
  headerAlign,
  headerRight,
  children,
}: {
  className: string;
  paddingClass?: string;
  title?: string;
  titleClassName?: string;
  uppercaseTitle?: boolean;
  headerAlign?: 'center' | 'between';
  headerRight?: ReactNode;
  children: ReactNode;
}) {
  const isBetween = headerAlign === 'between' || headerRight !== undefined;
  return (
    <div className={`mx-auto w-full rounded-2xl border-2 shadow-sm ${paddingClass} ${className}`}>
      {title && (
        <div
          className={`mb-2 flex items-center ${
            isBetween ? 'justify-between gap-2' : 'justify-center text-center'
          }`}
        >
          <span
            className={`${
              uppercaseTitle ? 'text-[11px] font-bold tracking-wide uppercase' : ''
            } ${titleClassName ?? ''}`}
          >
            {title}
          </span>
          {headerRight}
        </div>
      )}
      {children}
    </div>
  );
}

function SwissCoin({
  value,
  unit,
  sizeClass = 'h-12 w-12 text-xs sm:h-14 sm:w-14 sm:text-sm',
  unitClass = 'text-[9px]',
}: {
  value: number;
  unit: 'Fr.' | 'Rp.';
  sizeClass?: string;
  unitClass?: string;
}) {
  const isSilver = unit === 'Fr.' || value === 50;
  const colorClass = isSilver
    ? 'bg-gradient-to-br from-slate-100 via-white to-slate-300 border-slate-400 text-slate-800'
    : 'bg-gradient-to-br from-amber-100 via-yellow-50 to-amber-200 border-amber-400 text-amber-900';
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-full border-[3px] font-black shadow-md select-none ${sizeClass} ${colorClass}`}
    >
      <span className="leading-none">{value}</span>
      <span className={`mt-0.5 font-bold opacity-80 ${unitClass}`}>{unit}</span>
    </div>
  );
}

function DashedEdges({ segments }: { segments: Seg[] }) {
  return (
    <>
      {segments.map(([x1, y1, x2, y2], i) => (
        <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} strokeDasharray="4 3" stroke="#475569" />
      ))}
    </>
  );
}

function ClockFace({ hours, minutes, label }: { hours: number; minutes: number; label?: string }) {
  const minuteAngle = minutes * 6;
  const hourAngle = ((hours % 12) + minutes / 60) * 30;
  const hand = (deg: number, r: number, stroke: string, width: string) => {
    const rad = (deg * Math.PI) / 180;
    return (
      <line
        x1="60"
        y1="60"
        x2={60 + r * Math.sin(rad)}
        y2={60 - r * Math.cos(rad)}
        stroke={stroke}
        strokeWidth={width}
        strokeLinecap="round"
      />
    );
  };
  return (
    <div className="flex flex-col items-center gap-1">
      {label && (
        <span className="rounded-full bg-slate-200/80 px-2.5 py-0.5 text-[10px] font-extrabold text-slate-700 uppercase">
          {label}
        </span>
      )}
      <svg viewBox="0 0 120 120" className="h-28 w-28 sm:h-32 sm:w-32" aria-hidden="true">
        <circle cx="60" cy="60" r="55" fill="#ffffff" stroke="#334155" strokeWidth="4" />
        {Array.from({ length: 60 }, (_, i) => {
          const isHour = i % 5 === 0;
          const rad = (i * 6 * Math.PI) / 180;
          const rIn = isHour ? 43 : 47;
          return (
            <line
              key={i}
              x1={60 + rIn * Math.sin(rad)}
              y1={60 - rIn * Math.cos(rad)}
              x2={60 + 50 * Math.sin(rad)}
              y2={60 - 50 * Math.cos(rad)}
              stroke={isHour ? '#1e293b' : '#94a3b8'}
              strokeWidth={isHour ? '2.2' : '1'}
              strokeLinecap="round"
            />
          );
        })}
        {Array.from({ length: 12 }, (_, idx) => {
          const num = idx + 1;
          const rad = (num * 30 * Math.PI) / 180;
          return (
            <text
              key={num}
              x={60 + 34 * Math.sin(rad)}
              y={60 - 34 * Math.cos(rad)}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize="10"
              fontWeight="800"
              fill="#1e293b"
            >
              {num}
            </text>
          );
        })}
        {hand(hourAngle, 24, '#0f172a', '4.2')}
        {hand(minuteAngle, 38, '#0284c7', '2.8')}
        <circle cx="60" cy="60" r="3.6" fill="#dc2626" />
      </svg>
    </div>
  );
}

function SolidSvg({ solid }: { solid: SolidKind }) {
  return (
    <svg viewBox="0 0 160 130" className="mx-auto h-28 w-36 sm:h-32 sm:w-40" aria-hidden="true">
      {solid === 'cube' && (
        <g stroke="#0f172a" strokeWidth="2.2" strokeLinejoin="round">
          <polygon points="36,46 86,46 86,96 36,96" fill="#bae6fd" />
          <polygon points="36,46 62,24 112,24 86,46" fill="#e0f2fe" />
          <polygon points="86,46 112,24 112,74 86,96" fill="#7dd3fc" />
          <DashedEdges segments={[[36, 96, 62, 74], [62, 24, 62, 74], [62, 74, 112, 74]]} />
        </g>
      )}
      {solid === 'cuboid' && (
        <g stroke="#0f172a" strokeWidth="2.2" strokeLinejoin="round">
          <polygon points="22,52 104,52 104,96 22,96" fill="#c7d2fe" />
          <polygon points="22,52 50,30 132,30 104,52" fill="#e0e7ff" />
          <polygon points="104,52 132,30 132,74 104,96" fill="#a5b4fc" />
          <DashedEdges segments={[[22, 96, 50, 74], [50, 30, 50, 74], [50, 74, 132, 74]]} />
        </g>
      )}
      {solid === 'pyramid' && (
        <g stroke="#0f172a" strokeWidth="2.2" strokeLinejoin="round">
          <polygon points="80,18 30,96 94,96" fill="#fde68a" />
          <polygon points="80,18 94,96 126,74" fill="#fcd34d" />
          <DashedEdges segments={[[30, 96, 62, 74], [62, 74, 126, 74], [80, 18, 62, 74]]} />
        </g>
      )}
      {solid === 'cylinder' && (
        <g stroke="#0f172a" strokeWidth="2.2">
          <path d="M44,34 L44,92 A36,13 0 0,0 116,92 L116,34 Z" fill="#a7f3d0" />
          <ellipse cx="80" cy="34" rx="36" ry="13" fill="#d1fae5" />
          <path d="M44,92 A36,13 0 0,1 116,92" fill="none" strokeDasharray="4 3" stroke="#475569" />
        </g>
      )}
      {solid === 'cone' && (
        <g stroke="#0f172a" strokeWidth="2.2" strokeLinejoin="round">
          <path d="M80,18 L40,94 A40,13 0 0,0 120,94 Z" fill="#fbcfe8" />
          <path d="M40,94 A40,13 0 0,1 120,94" fill="none" strokeDasharray="4 3" stroke="#475569" />
        </g>
      )}
      {solid === 'sphere' && (
        <g>
          <defs>
            <radialGradient id="sphereGrad" cx="38%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#fef3c7" />
              <stop offset="55%" stopColor="#fdba74" />
              <stop offset="100%" stopColor="#ea580c" />
            </radialGradient>
          </defs>
          <circle cx="80" cy="64" r="44" fill="url(#sphereGrad)" stroke="#0f172a" strokeWidth="2.2" />
          <ellipse cx="80" cy="64" rx="44" ry="14" fill="none" stroke="#7c2d12" strokeWidth="1.4" strokeDasharray="4 3" />
        </g>
      )}
    </svg>
  );
}

const SYMMETRY_AXES: Record<SymmetryShapeKind, Seg[]> = {
  square: [[80, 13, 80, 117], [28, 65, 132, 65], [30, 15, 130, 115], [130, 15, 30, 115]],
  rectangle: [[80, 20, 80, 110], [14, 65, 146, 65]],
  equilateralTriangle: [[80, 10, 80, 112], [24, 108, 112, 57], [136, 108, 48, 57]],
  isoscelesTriangle: [[80, 8, 80, 118]],
  parallelogram: [],
  heart: [[80, 10, 80, 118]],
  butterfly: [[80, 10, 80, 118]],
  arrow: [[12, 65, 148, 65]],
};

function SymmetrySvg({ shape, showAxes }: { shape: SymmetryShapeKind; showAxes: boolean }) {
  return (
    <svg viewBox="0 0 160 130" className="mx-auto h-28 w-36 sm:h-32 sm:w-40" aria-hidden="true">
      {shape === 'square' && <rect x="40" y="25" width="80" height="80" fill="#dbeafe" stroke="#1e40af" strokeWidth="2.5" />}
      {shape === 'rectangle' && <rect x="26" y="35" width="108" height="60" fill="#dcfce7" stroke="#166534" strokeWidth="2.5" />}
      {shape === 'equilateralTriangle' && <polygon points="80,20 32,103 128,103" fill="#fef3c7" stroke="#b45309" strokeWidth="2.5" />}
      {shape === 'isoscelesTriangle' && <polygon points="80,16 48,108 112,108" fill="#ede9fe" stroke="#6d28d9" strokeWidth="2.5" />}
      {shape === 'parallelogram' && <polygon points="46,35 132,35 114,95 28,95" fill="#fee2e2" stroke="#991b1b" strokeWidth="2.5" />}
      {shape === 'heart' && (
        <path
          d="M80,106 C45,82 28,58 28,42 C28,28 40,20 54,20 C65,20 74,26 80,35 C86,26 95,20 106,20 C120,20 132,28 132,42 C132,58 115,82 80,106 Z"
          fill="#fce7f3"
          stroke="#be185d"
          strokeWidth="2.5"
        />
      )}
      {shape === 'butterfly' && (
        <>
          <path
            d="M80,45 C62,18 30,22 34,48 C37,63 58,64 68,65 C52,69 38,84 46,98 C54,110 72,96 80,82 C88,96 106,110 114,98 C122,84 108,69 92,65 C102,64 123,63 126,48 C130,22 98,18 80,45 Z"
            fill="#fed7aa"
            stroke="#c2410c"
            strokeWidth="2.4"
          />
          <line x1="80" y1="36" x2="80" y2="92" stroke="#7c2d12" strokeWidth="4" strokeLinecap="round" />
        </>
      )}
      {shape === 'arrow' && (
        <polygon points="24,50 92,50 92,28 136,65 92,102 92,80 24,80" fill="#cffafe" stroke="#0e7490" strokeWidth="2.5" />
      )}
      {showAxes && SYMMETRY_AXES[shape].length > 0 && (
        <g stroke="#dc2626" strokeWidth="2.2" strokeDasharray="5 4">
          {SYMMETRY_AXES[shape].map(([x1, y1, x2, y2], i) => (
            <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} />
          ))}
        </g>
      )}
    </svg>
  );
}

const PIP_COORDS: Record<number, Pt[]> = {
  1: [[0.5, 0.5]],
  2: [[0.26, 0.26], [0.74, 0.74]],
  3: [[0.25, 0.25], [0.5, 0.5], [0.75, 0.75]],
  4: [[0.26, 0.26], [0.74, 0.26], [0.26, 0.74], [0.74, 0.74]],
  5: [[0.25, 0.25], [0.75, 0.25], [0.5, 0.5], [0.25, 0.75], [0.75, 0.75]],
  6: [[0.26, 0.22], [0.74, 0.22], [0.26, 0.5], [0.74, 0.5], [0.26, 0.78], [0.74, 0.78]],
};

const projectQuad = (p00: Pt, p10: Pt, p01: Pt, u: number, v: number): Pt => [
  p00[0] + u * (p10[0] - p00[0]) + v * (p01[0] - p00[0]),
  p00[1] + u * (p10[1] - p00[1]) + v * (p01[1] - p00[1]),
];

function DiceSvg({ top, front, right, frontLabel }: { top: number; front: number; right: number; frontLabel?: string }) {
  const [pTopBack, pTopLeft, pTopCenter, pTopRight, pBotLeft, pBotCenter, pBotRight]: Pt[] = [
    [80, 16], [34, 39], [80, 62], [126, 39], [34, 92], [80, 115], [126, 92],
  ];
  const faces: { key: string; value: number; fill: string; pts: [Pt, Pt, Pt, Pt] }[] = [
    { key: 't', value: top, fill: '#ffffff', pts: [pTopBack, pTopRight, pTopCenter, pTopLeft] },
    { key: 'f', value: front, fill: '#f8fafc', pts: [pTopLeft, pTopCenter, pBotCenter, pBotLeft] },
    { key: 'r', value: right, fill: '#e2e8f0', pts: [pTopCenter, pTopRight, pBotRight, pBotCenter] },
  ];
  return (
    <svg viewBox="0 0 160 132" className="mx-auto h-28 w-36 sm:h-32 sm:w-40" aria-hidden="true">
      {faces.map(({ key, fill, pts }) => (
        <polygon
          key={key}
          points={pts.map((p) => p.join(',')).join(' ')}
          fill={fill}
          stroke="#0f172a"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
      ))}
      {faces.map(({ key, value, pts: [p00, p10, , p01] }) =>
        (PIP_COORDS[value] ?? PIP_COORDS[1]).map(([u, v], idx) => {
          const [x, y] = projectQuad(p00, p10, p01, u, v);
          return <circle key={`${key}-${idx}`} cx={x} cy={y} r="3.8" fill="#0f172a" />;
        })
      )}
      {frontLabel && (
        <text x="52" y="122" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#475569">
          {frontLabel}
        </text>
      )}
    </svg>
  );
}

function CubeBuildingSvg({ stacks }: { stacks: number[][] }) {
  const [dx, dy, dz, ox, oy] = [22, 11, 20, 80, 76];
  const cubes: { r: number; c: number; z: number; cx: number; cy: number }[] = [];
  for (let r = 0; r < stacks.length; r++) {
    for (let c = 0; c < stacks[r].length; c++) {
      for (let z = 0; z < stacks[r][c]; z++) {
        cubes.push({ r, c, z, cx: ox + (c - r) * dx, cy: oy + (c + r) * dy - z * dz });
      }
    }
  }
  cubes.sort((a, b) => a.r + a.c - (b.r + b.c) || a.z - b.z);
  return (
    <svg viewBox="0 0 180 152" className="mx-auto h-32 w-44 sm:h-36 sm:w-48" aria-hidden="true">
      {cubes.map(({ r, c, z, cx, cy }) => (
        <g key={`${r}-${c}-${z}`} stroke="#78350f" strokeWidth="1.6" strokeLinejoin="round">
          <polygon points={`${cx},${cy - dy} ${cx + dx},${cy} ${cx},${cy + dy} ${cx - dx},${cy}`} fill="#fde68a" />
          <polygon points={`${cx - dx},${cy} ${cx},${cy + dy} ${cx},${cy + dy + dz} ${cx - dx},${cy + dz}`} fill="#fbbf24" />
          <polygon points={`${cx},${cy + dy} ${cx + dx},${cy} ${cx + dx},${cy + dz} ${cx},${cy + dy + dz}`} fill="#f59e0b" />
        </g>
      ))}
    </svg>
  );
}

const NOTE_STYLES: Record<number, string> = {
  10: 'from-yellow-200 via-amber-100 to-yellow-300 border-amber-500 text-amber-950',
  20: 'from-rose-200 via-red-100 to-rose-300 border-rose-500 text-rose-950',
  50: 'from-emerald-200 via-green-100 to-emerald-300 border-emerald-600 text-emerald-950',
  100: 'from-sky-200 via-blue-100 to-sky-300 border-sky-600 text-sky-950',
  200: 'from-orange-200 via-amber-200 to-orange-300 border-amber-700 text-amber-950',
};

export function VisualAid({ visual, showSecondary, lang, t }: VisualAidProps) {
  const [helperDots, setHelperDots] = useState<number[]>([]);
  const toggleHelperDot = (idx: number) =>
    setHelperDots((cur) => (cur.includes(idx) ? cur.filter((i) => i !== idx) : [...cur, idx]));

  if (visual.type === 'twentyFrame' || visual.type === 'twentyFrameSubtract') {
    const isSub = visual.type === 'twentyFrameSubtract';
    const primaryCount = isSub ? visual.total - visual.subtracted : visual.primary;
    const secondaryCount = isSub
      ? visual.subtracted
      : visual.showSecondaryOnlyOnHint && !showSecondary
        ? 0
        : visual.secondary;

    return (
      <VisualCard
        className="max-w-[340px] border-amber-200 bg-white/95 sm:max-w-[420px]"
        paddingClass="p-2.5 sm:p-3.5"
        title={t.twentyFrameLabel}
        titleClassName="text-amber-700"
        headerAlign="between"
        headerRight={
          helperDots.length > 0 && (
            <button
              type="button"
              onClick={() => setHelperDots([])}
              className="rounded-lg bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800 hover:bg-amber-200"
            >
              {t.clearTapDots}
            </button>
          )
        }
      >
        <div className="twenty-frame-grid" role="group" aria-label={t.twentyFrameLabel}>
          {Array.from({ length: 20 }, (_, index) => {
            const isPrimary = index < primaryCount;
            const isSecondary = !isPrimary && index < primaryCount + secondaryCount;
            const isHelper = !isPrimary && !isSecondary && helperDots.includes(index);
            const [dotClass, content, ariaState] = isPrimary
              ? ['bg-rose-500 border-2 border-rose-600 shadow-inner', null, t.dotStates.red]
              : isSecondary && isSub
                ? ['bg-rose-200 border-2 border-rose-400 text-rose-700 font-black', '✕', t.dotStates.crossed]
                : isSecondary
                  ? ['bg-sky-500 border-2 border-sky-600 shadow-inner', null, t.dotStates.blue]
                  : isHelper
                    ? ['bg-amber-300 border-2 border-amber-500 shadow-inner', null, t.dotStates.marked]
                    : ['bg-slate-100 border border-slate-200 hover:border-sky-300', null, t.dotStates.empty];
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
                  index % 10 === 5 ? 'twenty-frame-dot-right' : ''
                } ${dotClass} ${interactive ? 'cursor-pointer active:scale-90' : 'cursor-default'}`}
              >
                {content}
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-center text-[11px] text-slate-500">{t.twentyFrameTapHint}</p>
      </VisualCard>
    );
  }

  if (visual.type === 'doubleRows') {
    return (
      <VisualCard className="max-w-[360px] border-purple-200 bg-purple-50 sm:max-w-[420px]" title={t.doubleLabel} titleClassName="text-purple-700">
        <div className="flex flex-col items-center gap-2">
          {[
            'border border-purple-600 bg-purple-500',
            'border border-fuchsia-600 bg-fuchsia-500',
          ].map((cls, row) => (
            <div key={row} className="flex flex-wrap justify-center gap-1.5">
              {Array.from({ length: visual.base }, (_, idx) => (
                <span key={idx} className={`h-5 w-5 rounded-md shadow-xs sm:h-6 sm:w-6 ${cls}`} />
              ))}
            </div>
          ))}
        </div>
      </VisualCard>
    );
  }

  if (visual.type === 'halfRows') {
    const halves = [
      { count: visual.half, box: 'border-2 border-dashed border-purple-500 bg-purple-200/70', dot: 'border-purple-700 bg-purple-600' },
      { count: visual.full - visual.half, box: 'border border-purple-200 bg-white/65 opacity-55', dot: 'border-purple-500 bg-purple-400' },
    ];
    return (
      <VisualCard className="max-w-[360px] border-purple-200 bg-purple-50 sm:max-w-[420px]" title={t.halfLabel} titleClassName="text-purple-700">
        <div className="flex items-stretch justify-center gap-2 sm:gap-3">
          {halves.map((h, side) => (
            <div key={side} className="contents">
              {side === 1 && <div className="w-0.5 self-stretch rounded-full bg-purple-300" />}
              <div className={`flex flex-1 flex-wrap items-center justify-center gap-1.5 rounded-xl p-2 ${h.box}`}>
                {Array.from({ length: h.count }, (_, idx) => (
                  <span key={idx} className={`h-4 w-4 rounded-full border sm:h-5 sm:w-5 ${h.dot}`} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </VisualCard>
    );
  }

  if (visual.type === 'compareBars') {
    const sides = [
      { val: visual.leftVal, dot: 'bg-rose-500', text: 'text-rose-700' },
      { val: visual.rightVal, dot: 'bg-sky-500', text: 'text-sky-700' },
    ];
    return (
      <VisualCard className="max-w-[360px] border-emerald-200 bg-emerald-50/80 sm:max-w-[420px]" title={t.compareLabel} titleClassName="text-emerald-800">
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-3">
          {sides.map((s, idx) => (
            <div key={idx} className="contents">
              {idx === 1 && <span className="text-xs font-extrabold tracking-wide text-emerald-700 uppercase">vs</span>}
              <div className="flex flex-col items-center gap-1.5 rounded-xl bg-white/80 p-2">
                <div className="flex flex-wrap justify-center gap-1">
                  {Array.from({ length: s.val }, (_, i) => (
                    <span key={i} className={`h-3 w-3 rounded-full sm:h-3.5 sm:w-3.5 ${s.dot}`} />
                  ))}
                </div>
                <span className={`text-sm font-extrabold ${s.text}`}>{s.val}</span>
              </div>
            </div>
          ))}
        </div>
      </VisualCard>
    );
  }

  if (visual.type === 'swissCoins') {
    return (
      <VisualCard
        className="max-w-[380px] border-emerald-200 bg-emerald-50/80 sm:max-w-[440px]"
        title={t.coinsLabel(visual.unit)}
        titleClassName="text-emerald-800"
      >
        <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
          {visual.coins.map((value, idx) => {
            const sizeClass =
              visual.unit === 'Fr.' && value === 5
                ? 'h-16 w-16 text-sm sm:h-20 sm:w-20 sm:text-base'
                : (visual.unit === 'Fr.' && value === 2) || (visual.unit === 'Rp.' && value === 50)
                  ? 'h-14 w-14 text-xs sm:h-16 sm:w-16 sm:text-sm'
                  : 'h-12 w-12 text-xs sm:h-14 sm:w-14 sm:text-sm';
            return <SwissCoin key={`${value}-${idx}`} value={value} unit={visual.unit} sizeClass={sizeClass} unitClass="text-[10px]" />;
          })}
        </div>
      </VisualCard>
    );
  }

  if (visual.type === 'placeValue') {
    const showDigits = !visual.hideDigits || showSecondary;
    const cols = [
      {
        label: t.hundredsShort,
        count: visual.hundreds,
        box: 'border-emerald-200',
        title: 'text-emerald-800',
        badge: 'bg-emerald-50 text-emerald-900',
        block: 'flex h-6 w-6 items-center justify-center rounded border-2 border-emerald-600 bg-emerald-400/85 text-[9px] font-black text-emerald-950 shadow-2xs',
        text: '100',
      },
      {
        label: t.tensShort,
        count: visual.tens,
        box: 'border-sky-200',
        title: 'text-sky-800',
        badge: 'bg-sky-50 text-sky-900',
        block: 'h-7 w-2 rounded-xs border border-sky-700 bg-sky-500 shadow-2xs',
      },
      {
        label: t.onesShort,
        count: visual.ones,
        box: 'border-amber-200',
        title: 'text-amber-800',
        badge: 'bg-amber-50 text-amber-900',
        block: 'h-3 w-3 rounded-xs border border-amber-600 bg-amber-400 shadow-2xs',
      },
    ];
    return (
      <VisualCard className="max-w-[420px] border-orange-200 bg-orange-50/70" title={t.placeValueLabel} titleClassName="text-orange-800">
        <div className="grid grid-cols-3 gap-2">
          {cols.map((col) => (
            <div key={col.label} className={`flex flex-col items-center justify-between rounded-xl border bg-white p-2 ${col.box}`}>
              <span className={`text-[11px] font-extrabold ${col.title}`}>{col.label}</span>
              <div className="my-2 flex min-h-[52px] flex-wrap items-center justify-center gap-1">
                {col.count === 0 ? (
                  <span className="text-xs font-bold text-slate-300">–</span>
                ) : (
                  Array.from({ length: col.count }, (_, i) => (
                    <span key={i} className={col.block}>
                      {col.text}
                    </span>
                  ))
                )}
              </div>
              <span className={`rounded-md px-2 py-0.5 text-xs font-black ${col.badge}`}>
                {showDigits ? col.count : '?'}
              </span>
            </div>
          ))}
        </div>
      </VisualCard>
    );
  }

  if (visual.type === 'numberLine') {
    const span = Math.max(1, visual.max - visual.min);
    const xOf = (val: number) => 24 + ((val - visual.min) / span) * 332;
    const majorCount = Math.round(span / visual.step);
    const tx = xOf(visual.target);
    return (
      <VisualCard
        className="max-w-[440px] border-sky-200 bg-white"
        title={`${t.numberLineLabel} (${visual.min} – ${visual.max})`}
        titleClassName="text-sky-800"
      >
        <svg viewBox="0 0 380 96" className="w-full" aria-hidden="true">
          {visual.jumps?.map((jmp, idx) => {
            const [x1, x2] = [xOf(jmp.from), xOf(jmp.to)];
            const mid = (x1 + x2) / 2;
            return (
              <g key={idx}>
                <path d={`M ${x1} 54 Q ${mid} 20 ${x2} 54`} fill="none" stroke="#0284c7" strokeWidth="2" />
                <text x={mid} y={24} textAnchor="middle" fontSize="10" fontWeight="800" fill="#0369a1">
                  {jmp.label}
                </text>
              </g>
            );
          })}
          <line x1="20" y1="58" x2="360" y2="58" stroke="#334155" strokeWidth="2.5" />
          {Array.from({ length: majorCount + 1 }, (_, i) => {
            const val = visual.min + i * visual.step;
            const x = xOf(val);
            const showLabel = majorCount <= 5 || i === 0 || i === majorCount || i % 2 === 0;
            return (
              <g key={val}>
                <line x1={x} y1="50" x2={x} y2="66" stroke="#1e293b" strokeWidth="2" />
                {i < majorCount && (
                  <line x1={xOf(val + visual.step / 2)} y1="54" x2={xOf(val + visual.step / 2)} y2="62" stroke="#94a3b8" strokeWidth="1.4" />
                )}
                {showLabel && (
                  <text x={x} y="82" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#334155">
                    {val}
                  </text>
                )}
              </g>
            );
          })}
          <circle cx={tx} cy="58" r="5.5" fill="#e11d48" stroke="#ffffff" strokeWidth="2" />
          {!visual.jumps && (
            <g>
              <polygon points={`${tx},48 ${tx - 5},38 ${tx + 5},38`} fill="#e11d48" />
              <text x={tx} y="32" textAnchor="middle" fontSize="12" fontWeight="900" fill="#be123c">
                {!visual.hideTargetLabel || showSecondary ? visual.target : '?'}
              </text>
            </g>
          )}
        </svg>
      </VisualCard>
    );
  }

  if (visual.type === 'hundredArray') {
    const rem = visual.remainder ?? 0;
    const cells: ReactNode[] = [];
    for (let r = 0; r < 10; r++) {
      if (r === 5) cells.push(<div key="row-gap" className="col-span-11 h-1.5" aria-hidden="true" />);
      for (let c = 0; c < 10; c++) {
        if (c === 5) cells.push(<div key={`gap-${r}`} aria-hidden="true" />);
        const cls =
          r < visual.rows && c < visual.cols
            ? 'bg-violet-600 border border-violet-700'
            : rem > 0 && r === visual.rows && c < rem
              ? 'bg-amber-400 border border-amber-600'
              : 'bg-slate-100 border border-slate-200/80';
        cells.push(<span key={`${r}-${c}`} className={`aspect-square w-full rounded-full ${cls}`} />);
      }
    }
    return (
      <VisualCard
        className="max-w-[290px] border-violet-200 bg-white sm:max-w-[330px]"
        title={t.hundredArrayLabel}
        titleClassName="text-violet-800"
        headerAlign="between"
        headerRight={
          showSecondary && (
            <span className="rounded bg-violet-100 px-1.5 py-0.5 text-[10px] font-black text-violet-900">
              {visual.rows} · {visual.cols}
              {rem > 0 ? ` + ${rem}` : ''}
            </span>
          )
        }
      >
        <div className="hundred-field-grid" aria-hidden="true">
          {cells}
        </div>
      </VisualCard>
    );
  }

  if (visual.type === 'swissMoneyMixed') {
    return (
      <VisualCard className="max-w-[440px] border-amber-200 bg-amber-50/60" title={t.swissMoneyMixedLabel} titleClassName="text-amber-800">
        {visual.priceTag && (
          <div className="mb-2.5 rounded-xl border border-amber-300 bg-white px-3 py-1.5 text-center text-xs font-extrabold text-slate-800 sm:text-sm">
            {visual.priceTag[lang]}
          </div>
        )}
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5">
          {visual.items.map((item, idx) =>
            item.kind === 'note' ? (
              <div
                key={`note-${item.value}-${idx}`}
                className={`relative flex h-12 w-24 flex-col items-center justify-center rounded-xl border-2 bg-gradient-to-br font-black shadow-sm select-none sm:h-14 sm:w-28 ${
                  NOTE_STYLES[item.value] ?? 'from-slate-200 to-slate-300 border-slate-500 text-slate-900'
                }`}
              >
                <span className="absolute top-1 left-1.5 flex h-3.5 w-3.5 items-center justify-center rounded-xs bg-red-600 text-[9px] leading-none font-black text-white">
                  +
                </span>
                <span className="text-base leading-none sm:text-lg">{item.value}</span>
                <span className="text-[10px] font-extrabold opacity-80">CHF / Fr.</span>
              </div>
            ) : (
              <SwissCoin key={`coin-${item.value}-${idx}`} value={item.value} unit={item.unit} />
            )
          )}
        </div>
      </VisualCard>
    );
  }

  if (visual.type === 'analogClock') {
    const hasEnd = visual.endHours !== undefined && visual.endMinutes !== undefined;
    return (
      <VisualCard className="max-w-[420px] border-emerald-200 bg-emerald-50/60">
        <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-5">
          <ClockFace hours={visual.hours} minutes={visual.minutes} label={hasEnd ? t.clockStartLabel : undefined} />
          {hasEnd && (
            <>
              <span className="text-xl font-black text-emerald-700" aria-hidden="true">→</span>
              <ClockFace hours={visual.endHours!} minutes={visual.endMinutes!} label={t.clockEndLabel} />
            </>
          )}
        </div>
        {visual.caption && showSecondary && (
          <p className="mt-2 text-center text-xs font-bold text-emerald-900">{visual.caption[lang]}</p>
        )}
      </VisualCard>
    );
  }

  if (visual.type === 'numberPyramid') {
    const brick = (idx: number) => {
      const val = visual.cells[idx];
      const isTarget = idx === visual.missingIndex;
      return (
        <div
          key={idx}
          className={`flex h-11 w-20 items-center justify-center rounded-xl border-2 text-base font-black shadow-2xs sm:h-12 sm:w-24 sm:text-lg ${
            isTarget
              ? 'border-sky-500 bg-sky-100 text-sky-900 ring-2 ring-sky-300'
              : val
                ? 'border-amber-300 bg-amber-50 text-slate-900'
                : 'border-dashed border-slate-300 bg-slate-50 text-slate-400'
          }`}
        >
          {isTarget ? '?' : val || '·'}
        </div>
      );
    };
    return (
      <VisualCard className="max-w-[380px] border-rose-200 bg-white" title={t.pyramidLabel} titleClassName="text-rose-700">
        <div className="flex flex-col items-center gap-1.5">
          {[[5], [3, 4], [0, 1, 2]].map((row, r) => (
            <div key={r} className="flex justify-center gap-1.5">
              {row.map(brick)}
            </div>
          ))}
        </div>
      </VisualCard>
    );
  }

  if (visual.type === 'geometryVisual') {
    return (
      <VisualCard className="max-w-[380px] border-cyan-200 bg-cyan-50/50">
        {visual.variant === 'solid' && <SolidSvg solid={visual.solid} />}
        {visual.variant === 'symmetry' && (
          <SymmetrySvg shape={visual.shape} showAxes={!visual.showAxesOnHint || showSecondary} />
        )}
        {visual.variant === 'dice' && (
          <>
            <DiceSvg top={visual.top} front={visual.front} right={visual.right} frontLabel={lang === 'de' ? 'vorne' : 'front'} />
            {showSecondary && <p className="mt-1.5 text-center text-xs font-bold text-cyan-950">{t.diceRuleHint}</p>}
          </>
        )}
        {visual.variant === 'cubeBuilding' && <CubeBuildingSvg stacks={visual.stacks} />}
      </VisualCard>
    );
  }

  if (visual.type === 'barChart') {
    const ticks: number[] = [];
    for (let y = visual.maxY; y >= 0; y -= visual.stepY) ticks.push(y);
    return (
      <VisualCard
        className="max-w-[420px] border-indigo-200 bg-white"
        paddingClass="p-3.5"
        title={visual.title[lang]}
        titleClassName="text-xs font-extrabold text-indigo-900"
        uppercaseTitle={false}
      >
        <div className="relative flex h-36 gap-2 pl-7">
          <div className="pointer-events-none absolute inset-0 flex flex-col justify-between">
            {ticks.map((tick) => (
              <div key={tick} className="flex items-center gap-1.5">
                <span className="w-5 text-right text-[10px] font-bold text-slate-500">{tick}</span>
                <div className="flex-1 border-b border-dashed border-slate-200" />
              </div>
            ))}
          </div>
          <div className="relative z-10 grid flex-1 grid-cols-4 items-end gap-2 py-[6px]">
            {visual.bars.map((bar, idx) => (
              <div key={idx} className="flex h-full flex-col items-center justify-end">
                <div
                  className="w-full max-w-[42px] rounded-t-lg shadow-2xs transition-all"
                  style={{ height: `${Math.min(100, Math.max(0, (bar.value / visual.maxY) * 100))}%`, backgroundColor: bar.color }}
                />
              </div>
            ))}
          </div>
        </div>
        <div className="mt-1.5 grid grid-cols-4 gap-2 pl-7 text-center">
          {visual.bars.map((bar, idx) => (
            <span key={idx} className="truncate text-[11px] font-extrabold text-slate-700">
              {bar.label[lang]}
            </span>
          ))}
        </div>
      </VisualCard>
    );
  }

  return (
    <VisualCard className="max-w-[420px] border-sky-200 bg-sky-50/80" title={visual.title[lang]} titleClassName="font-extrabold text-sky-900">
      <div className="flex flex-col gap-1">
        {visual.steps.map((step, idx) => (
          <div key={idx} className="rounded-xl bg-white/90 px-3 py-1.5 text-center text-xs font-bold text-slate-800 sm:text-sm">
            {step[lang]}
          </div>
        ))}
      </div>
    </VisualCard>
  );
}
