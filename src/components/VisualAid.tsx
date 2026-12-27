import { useState } from 'react';
import type { TranslationPack } from '../i18n';
import type {
  Language,
  SolidKind,
  SymmetryShapeKind,
  VisualAid as VisualAidType,
} from '../types';

interface VisualAidProps {
  problemId: string;
  visual: VisualAidType;
  showSecondary: boolean;
  lang: Language;
  t: TranslationPack;
}

function ClockFace({ hours, minutes, label }: { hours: number; minutes: number; label?: string }) {
  const minuteAngle = minutes * 6;
  const hourAngle = ((hours % 12) + minutes / 60) * 30;
  return (
    <div className="flex flex-col items-center gap-1">
      {label && (
        <span className="rounded-full bg-slate-200/80 px-2 py-0 text-[9px] font-extrabold text-slate-700 uppercase">
          {label}
        </span>
      )}
      <svg viewBox="0 0 120 120" className="h-20 w-20 sm:h-24 sm:w-24" aria-hidden="true">
        <circle cx="60" cy="60" r="55" fill="#ffffff" stroke="#334155" strokeWidth="4" />
        {Array.from({ length: 60 }, (_, i) => {
          const isHour = i % 5 === 0;
          const angle = (i * 6 * Math.PI) / 180;
          const rOuter = 50;
          const rInner = isHour ? 43 : 47;
          const x1 = 60 + rInner * Math.sin(angle);
          const y1 = 60 - rInner * Math.cos(angle);
          const x2 = 60 + rOuter * Math.sin(angle);
          const y2 = 60 - rOuter * Math.cos(angle);
          return (
            <line
              key={i}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={isHour ? '#1e293b' : '#94a3b8'}
              strokeWidth={isHour ? '2.2' : '1'}
              strokeLinecap="round"
            />
          );
        })}
        {Array.from({ length: 12 }, (_, idx) => {
          const num = idx + 1;
          const angle = (num * 30 * Math.PI) / 180;
          const r = 34;
          const x = 60 + r * Math.sin(angle);
          const y = 60 - r * Math.cos(angle);
          return (
            <text
              key={num}
              x={x}
              y={y}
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
        {/* Hour hand */}
        <line
          x1="60"
          y1="60"
          x2={60 + 24 * Math.sin((hourAngle * Math.PI) / 180)}
          y2={60 - 24 * Math.cos((hourAngle * Math.PI) / 180)}
          stroke="#0f172a"
          strokeWidth="4.2"
          strokeLinecap="round"
        />
        {/* Minute hand */}
        <line
          x1="60"
          y1="60"
          x2={60 + 38 * Math.sin((minuteAngle * Math.PI) / 180)}
          y2={60 - 38 * Math.cos((minuteAngle * Math.PI) / 180)}
          stroke="#0284c7"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <circle cx="60" cy="60" r="3.6" fill="#dc2626" />
      </svg>
    </div>
  );
}

function SolidSvg({ solid }: { solid: SolidKind }) {
  return (
    <svg viewBox="0 0 160 130" className="mx-auto h-24 w-32 sm:h-28 sm:w-36" aria-hidden="true">
      {solid === 'cube' && (
        <g stroke="#0f172a" strokeWidth="2.2" strokeLinejoin="round">
          <polygon points="36,46 86,46 86,96 36,96" fill="#bae6fd" />
          <polygon points="36,46 62,24 112,24 86,46" fill="#e0f2fe" />
          <polygon points="86,46 112,24 112,74 86,96" fill="#7dd3fc" />
          <line x1="36" y1="96" x2="62" y2="74" strokeDasharray="4 3" stroke="#475569" />
          <line x1="62" y1="24" x2="62" y2="74" strokeDasharray="4 3" stroke="#475569" />
          <line x1="62" y1="74" x2="112" y2="74" strokeDasharray="4 3" stroke="#475569" />
        </g>
      )}
      {solid === 'cuboid' && (
        <g stroke="#0f172a" strokeWidth="2.2" strokeLinejoin="round">
          <polygon points="22,52 104,52 104,96 22,96" fill="#c7d2fe" />
          <polygon points="22,52 50,30 132,30 104,52" fill="#e0e7ff" />
          <polygon points="104,52 132,30 132,74 104,96" fill="#a5b4fc" />
          <line x1="22" y1="96" x2="50" y2="74" strokeDasharray="4 3" stroke="#475569" />
          <line x1="50" y1="30" x2="50" y2="74" strokeDasharray="4 3" stroke="#475569" />
          <line x1="50" y1="74" x2="132" y2="74" strokeDasharray="4 3" stroke="#475569" />
        </g>
      )}
      {solid === 'pyramid' && (
        <g stroke="#0f172a" strokeWidth="2.2" strokeLinejoin="round">
          <polygon points="80,18 30,96 94,96" fill="#fde68a" />
          <polygon points="80,18 94,96 126,74" fill="#fcd34d" />
          <line x1="30" y1="96" x2="62" y2="74" strokeDasharray="4 3" stroke="#475569" />
          <line x1="62" y1="74" x2="126" y2="74" strokeDasharray="4 3" stroke="#475569" />
          <line x1="80" y1="18" x2="62" y2="74" strokeDasharray="4 3" stroke="#475569" />
        </g>
      )}
      {solid === 'cylinder' && (
        <g stroke="#0f172a" strokeWidth="2.2">
          <path d="M44,34 L44,92 A36,13 0 0,0 116,92 L116,34 Z" fill="#a7f3d0" />
          <ellipse cx="80" cy="34" rx="36" ry="13" fill="#d1fae5" />
          <path
            d="M44,92 A36,13 0 0,1 116,92"
            fill="none"
            strokeDasharray="4 3"
            stroke="#475569"
          />
        </g>
      )}
      {solid === 'cone' && (
        <g stroke="#0f172a" strokeWidth="2.2" strokeLinejoin="round">
          <path d="M80,18 L40,94 A40,13 0 0,0 120,94 Z" fill="#fbcfe8" />
          <path
            d="M40,94 A40,13 0 0,1 120,94"
            fill="none"
            strokeDasharray="4 3"
            stroke="#475569"
          />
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
          <circle
            cx="80"
            cy="64"
            r="44"
            fill="url(#sphereGrad)"
            stroke="#0f172a"
            strokeWidth="2.2"
          />
          <ellipse
            cx="80"
            cy="64"
            rx="44"
            ry="14"
            fill="none"
            stroke="#7c2d12"
            strokeWidth="1.4"
            strokeDasharray="4 3"
          />
        </g>
      )}
    </svg>
  );
}

function SymmetrySvg({
  shape,
  showAxes,
}: {
  shape: SymmetryShapeKind;
  showAxes: boolean;
}) {
  const axisStyle = {
    stroke: '#dc2626',
    strokeWidth: 2.2,
    strokeDasharray: '5 4',
  };
  return (
    <svg viewBox="0 0 160 130" className="mx-auto h-24 w-32 sm:h-28 sm:w-36" aria-hidden="true">
      {shape === 'square' && (
        <>
          <rect
            x="40"
            y="25"
            width="80"
            height="80"
            fill="#dbeafe"
            stroke="#1e40af"
            strokeWidth="2.5"
          />
          {showAxes && (
            <g {...axisStyle}>
              <line x1="80" y1="13" x2="80" y2="117" />
              <line x1="28" y1="65" x2="132" y2="65" />
              <line x1="30" y1="15" x2="130" y2="115" />
              <line x1="130" y1="15" x2="30" y2="115" />
            </g>
          )}
        </>
      )}
      {shape === 'rectangle' && (
        <>
          <rect
            x="26"
            y="35"
            width="108"
            height="60"
            fill="#dcfce7"
            stroke="#166534"
            strokeWidth="2.5"
          />
          {showAxes && (
            <g {...axisStyle}>
              <line x1="80" y1="20" x2="80" y2="110" />
              <line x1="14" y1="65" x2="146" y2="65" />
            </g>
          )}
        </>
      )}
      {shape === 'equilateralTriangle' && (
        <>
          <polygon
            points="80,20 32,103 128,103"
            fill="#fef3c7"
            stroke="#b45309"
            strokeWidth="2.5"
          />
          {showAxes && (
            <g {...axisStyle}>
              <line x1="80" y1="10" x2="80" y2="112" />
              <line x1="24" y1="108" x2="112" y2="57" />
              <line x1="136" y1="108" x2="48" y2="57" />
            </g>
          )}
        </>
      )}
      {shape === 'isoscelesTriangle' && (
        <>
          <polygon
            points="80,16 48,108 112,108"
            fill="#ede9fe"
            stroke="#6d28d9"
            strokeWidth="2.5"
          />
          {showAxes && <line x1="80" y1="8" x2="80" y2="118" {...axisStyle} />}
        </>
      )}
      {shape === 'parallelogram' && (
        <polygon
          points="46,35 132,35 114,95 28,95"
          fill="#fee2e2"
          stroke="#991b1b"
          strokeWidth="2.5"
        />
      )}
      {shape === 'heart' && (
        <>
          <path
            d="M80,106 C45,82 28,58 28,42 C28,28 40,20 54,20 C65,20 74,26 80,35 C86,26 95,20 106,20 C120,20 132,28 132,42 C132,58 115,82 80,106 Z"
            fill="#fce7f3"
            stroke="#be185d"
            strokeWidth="2.5"
          />
          {showAxes && <line x1="80" y1="10" x2="80" y2="118" {...axisStyle} />}
        </>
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
          {showAxes && <line x1="80" y1="10" x2="80" y2="118" {...axisStyle} />}
        </>
      )}
      {shape === 'arrow' && (
        <>
          <polygon
            points="24,50 92,50 92,28 136,65 92,102 92,80 24,80"
            fill="#cffafe"
            stroke="#0e7490"
            strokeWidth="2.5"
          />
          {showAxes && <line x1="12" y1="65" x2="148" y2="65" {...axisStyle} />}
        </>
      )}
    </svg>
  );
}

function getPipCoords(n: number): [number, number][] {
  const map: Record<number, [number, number][]> = {
    1: [[0.5, 0.5]],
    2: [
      [0.26, 0.26],
      [0.74, 0.74],
    ],
    3: [
      [0.25, 0.25],
      [0.5, 0.5],
      [0.75, 0.75],
    ],
    4: [
      [0.26, 0.26],
      [0.74, 0.26],
      [0.26, 0.74],
      [0.74, 0.74],
    ],
    5: [
      [0.25, 0.25],
      [0.75, 0.25],
      [0.5, 0.5],
      [0.25, 0.75],
      [0.75, 0.75],
    ],
    6: [
      [0.26, 0.22],
      [0.74, 0.22],
      [0.26, 0.5],
      [0.74, 0.5],
      [0.26, 0.78],
      [0.74, 0.78],
    ],
  };
  return map[n] ?? [[0.5, 0.5]];
}

function projectQuad(
  p00: [number, number],
  p10: [number, number],
  p01: [number, number],
  u: number,
  v: number
): [number, number] {
  return [
    p00[0] + u * (p10[0] - p00[0]) + v * (p01[0] - p00[0]),
    p00[1] + u * (p10[1] - p00[1]) + v * (p01[1] - p00[1]),
  ];
}

function DiceSvg({
  top,
  front,
  right,
  frontLabel,
}: {
  top: number;
  front: number;
  right: number;
  frontLabel?: string;
}) {
  // Isometric vertices
  const pTopBack: [number, number] = [80, 16];
  const pTopLeft: [number, number] = [34, 39];
  const pTopCenter: [number, number] = [80, 62];
  const pTopRight: [number, number] = [126, 39];
  const pBotLeft: [number, number] = [34, 92];
  const pBotCenter: [number, number] = [80, 115];
  const pBotRight: [number, number] = [126, 92];

  return (
    <svg viewBox="0 0 160 132" className="mx-auto h-24 w-32 sm:h-28 sm:w-36" aria-hidden="true">
      {/* Top face */}
      <polygon
        points={`${pTopBack.join(',')} ${pTopRight.join(',')} ${pTopCenter.join(',')} ${pTopLeft.join(',')}`}
        fill="#ffffff"
        stroke="#0f172a"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      {/* Front-left face */}
      <polygon
        points={`${pTopLeft.join(',')} ${pTopCenter.join(',')} ${pBotCenter.join(',')} ${pBotLeft.join(',')}`}
        fill="#f8fafc"
        stroke="#0f172a"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      {/* Right face */}
      <polygon
        points={`${pTopCenter.join(',')} ${pTopRight.join(',')} ${pBotRight.join(',')} ${pBotCenter.join(',')}`}
        fill="#e2e8f0"
        stroke="#0f172a"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      {/* Top pips */}
      {getPipCoords(top).map(([u, v], idx) => {
        const [x, y] = projectQuad(pTopBack, pTopRight, pTopLeft, u, v);
        return <circle key={`t-${idx}`} cx={x} cy={y} r="3.8" fill="#0f172a" />;
      })}
      {/* Front pips */}
      {getPipCoords(front).map(([u, v], idx) => {
        const [x, y] = projectQuad(pTopLeft, pTopCenter, pBotLeft, u, v);
        return <circle key={`f-${idx}`} cx={x} cy={y} r="3.8" fill="#0f172a" />;
      })}
      {/* Right pips */}
      {getPipCoords(right).map(([u, v], idx) => {
        const [x, y] = projectQuad(pTopCenter, pTopRight, pBotCenter, u, v);
        return <circle key={`r-${idx}`} cx={x} cy={y} r="3.8" fill="#0f172a" />;
      })}
      {frontLabel && (
        <text
          x="52"
          y="122"
          textAnchor="middle"
          fontSize="9.5"
          fontWeight="800"
          fill="#475569"
        >
          {frontLabel}
        </text>
      )}
    </svg>
  );
}

function CubeBuildingSvg({ stacks }: { stacks: number[][] }) {
  const dx = 22;
  const dy = 11;
  const dz = 20;
  const originX = 80;
  const originY = 76;

  const cubes: { r: number; c: number; z: number; cx: number; cy: number }[] = [];
  for (let r = 0; r < stacks.length; r++) {
    for (let c = 0; c < stacks[r].length; c++) {
      const h = stacks[r][c];
      for (let z = 0; z < h; z++) {
        const cx = originX + (c - r) * dx;
        const cy = originY + (c + r) * dy - z * dz;
        cubes.push({ r, c, z, cx, cy });
      }
    }
  }
  // Painter's algorithm: back-to-front (r + c ascending), bottom-to-top (z ascending)
  cubes.sort((a, b) => a.r + a.c - (b.r + b.c) || a.z - b.z);

  return (
    <svg viewBox="0 0 180 152" className="mx-auto h-24 w-36 sm:h-28 sm:w-40" aria-hidden="true">
      {cubes.map(({ r, c, z, cx, cy }) => (
        <g
          key={`${r}-${c}-${z}`}
          stroke="#78350f"
          strokeWidth="1.6"
          strokeLinejoin="round"
        >
          {/* Top */}
          <polygon
            points={`${cx},${cy - dy} ${cx + dx},${cy} ${cx},${cy + dy} ${cx - dx},${cy}`}
            fill="#fde68a"
          />
          {/* Left */}
          <polygon
            points={`${cx - dx},${cy} ${cx},${cy + dy} ${cx},${cy + dy + dz} ${cx - dx},${cy + dz}`}
            fill="#fbbf24"
          />
          {/* Right */}
          <polygon
            points={`${cx},${cy + dy} ${cx + dx},${cy} ${cx + dx},${cy + dz} ${cx},${cy + dy + dz}`}
            fill="#f59e0b"
          />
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

export function VisualAid({ problemId, visual, showSecondary, lang, t }: VisualAidProps) {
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
      <div className="mx-auto w-full max-w-[340px] rounded-xl border-2 border-amber-200 bg-white/95 p-2 shadow-sm sm:max-w-[400px] sm:rounded-2xl sm:p-2.5 md:w-[320px]">
        <div className="mb-1.5 flex items-center justify-between gap-2">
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
        <p className="mt-1.5 text-center text-[11px] text-slate-500">{t.twentyFrameTapHint}</p>
      </div>
    );
  }

  if (visual.type === 'doubleRows') {
    return (
      <div className="mx-auto w-full max-w-[360px] rounded-xl border-2 border-purple-200 bg-purple-50 p-2 shadow-sm sm:max-w-[420px] sm:rounded-2xl sm:p-2.5 md:w-[320px]">
        <div className="mb-1.5 text-center text-[11px] font-bold tracking-wide text-purple-700 uppercase">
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
      <div className="mx-auto w-full max-w-[360px] rounded-xl border-2 border-purple-200 bg-purple-50 p-2 shadow-sm sm:max-w-[420px] sm:rounded-2xl sm:p-2.5 md:w-[320px]">
        <div className="mb-1.5 text-center text-[11px] font-bold tracking-wide text-purple-700 uppercase">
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
      <div className="mx-auto w-full max-w-[360px] rounded-xl border-2 border-emerald-200 bg-emerald-50/80 p-2 shadow-sm sm:max-w-[420px] sm:rounded-2xl sm:p-2.5 md:w-[320px]">
        <div className="mb-1.5 text-center text-[11px] font-bold tracking-wide text-emerald-800 uppercase">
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

  if (visual.type === 'swissCoins') {
    return (
      <div className="mx-auto w-full max-w-[380px] rounded-xl border-2 border-emerald-200 bg-emerald-50/80 p-2 shadow-sm sm:max-w-[440px] sm:rounded-2xl sm:p-2.5 md:w-[320px]">
        <div className="mb-1.5 text-center text-[11px] font-bold tracking-wide text-emerald-800 uppercase">
          {t.coinsLabel(visual.unit)}
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5">
          {visual.coins.map((value, idx) => {
            const isSilver = visual.unit === 'Fr.' || value === 50;
            const sizeClass =
              visual.unit === 'Fr.' && value === 5
                ? 'h-14 w-14 text-xs sm:h-16 sm:w-16 sm:text-sm'
                : (visual.unit === 'Fr.' && value === 2) || (visual.unit === 'Rp.' && value === 50)
                  ? 'h-12 w-12 text-xs sm:h-14 sm:w-14 sm:text-sm'
                  : 'h-11 w-11 text-[11px] sm:h-12 sm:w-12 sm:text-xs';
            const colorClass = isSilver
              ? 'bg-gradient-to-br from-slate-100 via-white to-slate-300 border-slate-400 text-slate-800'
              : 'bg-gradient-to-br from-amber-100 via-yellow-50 to-amber-200 border-amber-400 text-amber-900';
            return (
              <div
                key={`${value}-${idx}`}
                className={`flex flex-col items-center justify-center rounded-full border-[3px] font-black shadow-md select-none ${sizeClass} ${colorClass}`}
              >
                <span className="leading-none">{value}</span>
                <span className="mt-0.5 text-[9px] font-bold opacity-80">{visual.unit}</span>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (visual.type === 'placeValue') {
    const showDigits = !visual.hideDigits || showSecondary;
    return (
      <div className="mx-auto w-full max-w-[400px] rounded-xl border-2 border-orange-200 bg-orange-50/70 p-2 shadow-sm sm:rounded-2xl sm:p-2.5 md:w-[310px]">
        <div className="mb-1.5 text-center text-[10px] font-bold tracking-wide text-orange-800 uppercase">
          {t.placeValueLabel}
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          {/* Hundreds */}
          <div className="flex flex-col items-center justify-between rounded-xl border border-emerald-200 bg-white p-1.5">
            <span className="text-[10px] font-extrabold text-emerald-800">{t.hundredsShort}</span>
            <div className="my-1 flex min-h-[38px] flex-wrap items-center justify-center gap-1">
              {visual.hundreds === 0 ? (
                <span className="text-xs font-bold text-slate-300">–</span>
              ) : (
                Array.from({ length: visual.hundreds }, (_, i) => (
                  <span
                    key={i}
                    className="flex h-5 min-w-[22px] items-center justify-center rounded border-2 border-emerald-600 bg-emerald-400/85 px-0.5 text-[8px] font-black text-emerald-950 shadow-2xs"
                  >
                    100
                  </span>
                ))
              )}
            </div>
            <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-black text-emerald-900">
              {showDigits ? visual.hundreds : '?'}
            </span>
          </div>

          {/* Tens */}
          <div className="flex flex-col items-center justify-between rounded-xl border border-sky-200 bg-white p-1.5">
            <span className="text-[10px] font-extrabold text-sky-800">{t.tensShort}</span>
            <div className="my-1 flex min-h-[38px] flex-wrap items-center justify-center gap-1">
              {visual.tens === 0 ? (
                <span className="text-xs font-bold text-slate-300">–</span>
              ) : (
                Array.from({ length: visual.tens }, (_, i) => (
                  <span
                    key={i}
                    className="h-5 w-1.5 rounded-xs border border-sky-700 bg-sky-500 shadow-2xs"
                  />
                ))
              )}
            </div>
            <span className="rounded-md bg-sky-50 px-2 py-0.5 text-xs font-black text-sky-900">
              {showDigits ? visual.tens : '?'}
            </span>
          </div>

          {/* Ones */}
          <div className="flex flex-col items-center justify-between rounded-xl border border-amber-200 bg-white p-1.5">
            <span className="text-[10px] font-extrabold text-amber-800">{t.onesShort}</span>
            <div className="my-1 flex min-h-[38px] flex-wrap items-center justify-center gap-1">
              {visual.ones === 0 ? (
                <span className="text-xs font-bold text-slate-300">–</span>
              ) : (
                Array.from({ length: visual.ones }, (_, i) => (
                  <span
                    key={i}
                    className="h-2.5 w-2.5 rounded-xs border border-amber-600 bg-amber-400 shadow-2xs"
                  />
                ))
              )}
            </div>
            <span className="rounded-md bg-amber-50 px-2 py-0.5 text-xs font-black text-amber-900">
              {showDigits ? visual.ones : '?'}
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (visual.type === 'numberLine') {
    const span = Math.max(1, visual.max - visual.min);
    const xOf = (val: number) => 24 + ((val - visual.min) / span) * 332;
    const majorCount = Math.round(span / visual.step);
    const showTargetText = !visual.hideTargetLabel || showSecondary;

    return (
      <div className="mx-auto w-full max-w-[400px] rounded-xl border-2 border-sky-200 bg-white p-2 shadow-sm sm:rounded-2xl sm:p-2.5">
        <div className="mb-0.5 text-center text-[10px] font-bold tracking-wide text-sky-800 uppercase">
          {t.numberLineLabel} ({visual.min} – {visual.max})
        </div>
        <svg viewBox="0 0 380 96" className="max-h-[82px] w-full" aria-hidden="true">
          {/* Jump arcs */}
          {visual.jumps &&
            visual.jumps.map((jmp, idx) => {
              const x1 = xOf(jmp.from);
              const x2 = xOf(jmp.to);
              const mid = (x1 + x2) / 2;
              return (
                <g key={idx}>
                  <path
                    d={`M ${x1} 54 Q ${mid} 20 ${x2} 54`}
                    fill="none"
                    stroke="#0284c7"
                    strokeWidth="2"
                  />
                  <text
                    x={mid}
                    y={24}
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="800"
                    fill="#0369a1"
                  >
                    {jmp.label}
                  </text>
                </g>
              );
            })}

          {/* Main axis */}
          <line x1="20" y1="58" x2="360" y2="58" stroke="#334155" strokeWidth="2.5" />

          {/* Major and half ticks */}
          {Array.from({ length: majorCount + 1 }, (_, i) => {
            const val = visual.min + i * visual.step;
            const x = xOf(val);
            const showLabel = majorCount <= 5 || i === 0 || i === majorCount || i % 2 === 0;
            return (
              <g key={val}>
                <line x1={x} y1="50" x2={x} y2="66" stroke="#1e293b" strokeWidth="2" />
                {i < majorCount && (
                  <line
                    x1={xOf(val + visual.step / 2)}
                    y1="54"
                    x2={xOf(val + visual.step / 2)}
                    y2="62"
                    stroke="#94a3b8"
                    strokeWidth="1.4"
                  />
                )}
                {showLabel && (
                  <text
                    x={x}
                    y="82"
                    textAnchor="middle"
                    fontSize="10.5"
                    fontWeight="800"
                    fill="#334155"
                  >
                    {val}
                  </text>
                )}
              </g>
            );
          })}

          {/* Target marker */}
          <circle
            cx={xOf(visual.target)}
            cy="58"
            r="5.5"
            fill="#e11d48"
            stroke="#ffffff"
            strokeWidth="2"
          />
          {!visual.jumps && (
            <g>
              <polygon
                points={`${xOf(visual.target)},48 ${xOf(visual.target) - 5},38 ${xOf(visual.target) + 5},38`}
                fill="#e11d48"
              />
              <text
                x={xOf(visual.target)}
                y="32"
                textAnchor="middle"
                fontSize="12"
                fontWeight="900"
                fill="#be123c"
              >
                {showTargetText ? visual.target : '?'}
              </text>
            </g>
          )}
        </svg>
      </div>
    );
  }

  if (visual.type === 'hundredArray') {
    const rem = visual.remainder ?? 0;
    const cells: React.ReactNode[] = [];
    for (let r = 0; r < 10; r++) {
      if (r === 5) {
        cells.push(
          <div key="row-gap" className="col-span-11 h-1 sm:h-1.5" aria-hidden="true" />
        );
      }
      for (let c = 0; c < 10; c++) {
        if (c === 5) {
          cells.push(<div key={`gap-${r}`} aria-hidden="true" />);
        }
        const inRect = r < visual.rows && c < visual.cols;
        const inRem = rem > 0 && r === visual.rows && c < rem;
        const cls = inRect
          ? 'bg-violet-600 border border-violet-700'
          : inRem
            ? 'bg-amber-400 border border-amber-600'
            : 'bg-slate-100 border border-slate-200/80';
        cells.push(
          <span
            key={`${r}-${c}`}
            className={`aspect-square w-full rounded-full ${cls}`}
          />
        );
      }
    }

    return (
      <div className="mx-auto w-[162px] rounded-xl border-2 border-violet-200 bg-white p-1.5 shadow-sm sm:w-[195px] sm:rounded-2xl sm:p-2">
        <div className="mb-1 flex items-center justify-between gap-1 text-[9px] font-bold text-violet-800 uppercase sm:text-[10px]">
          <span className="truncate" title={t.hundredArrayLabel}>
            {t.hundredArrayLabel}
          </span>
          {showSecondary && (
            <span className="shrink-0 whitespace-nowrap rounded bg-violet-100 px-1 py-0.5 text-[9px] font-black text-violet-900 sm:px-1.5 sm:text-[10px]">
              {visual.rows} · {visual.cols}
              {rem > 0 ? ` + ${rem}` : ''}
            </span>
          )}
        </div>
        <div className="hundred-field-grid" aria-hidden="true">
          {cells}
        </div>
      </div>
    );
  }

  if (visual.type === 'swissMoneyMixed') {
    return (
      <div className="mx-auto w-full max-w-[480px] rounded-xl border-2 border-amber-200 bg-amber-50/60 p-2 shadow-sm sm:rounded-2xl sm:p-2.5">
        <div className="mb-1 text-center text-[10px] font-bold tracking-wide text-amber-800 uppercase">
          {t.swissMoneyMixedLabel}
        </div>
        {visual.priceTag && (
          <div className="mb-1.5 rounded-xl border border-amber-300 bg-white px-3 py-1 text-center text-xs font-extrabold text-slate-800">
            {visual.priceTag[lang]}
          </div>
        )}
        <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
          {visual.items.map((item, idx) => {
            if (item.kind === 'note') {
              const style =
                NOTE_STYLES[item.value] ??
                'from-slate-200 to-slate-300 border-slate-500 text-slate-900';
              return (
                <div
                  key={`note-${item.value}-${idx}`}
                  className={`relative flex h-10 w-20 flex-col items-center justify-center rounded-lg border-2 bg-gradient-to-br font-black shadow-sm select-none sm:h-11 sm:w-24 ${style}`}
                >
                  <span className="absolute top-1 left-1 flex h-3 w-3 items-center justify-center rounded-xs bg-red-600 text-[8px] leading-none font-black text-white">
                    +
                  </span>
                  <span className="text-sm leading-none sm:text-base">{item.value}</span>
                  <span className="text-[9px] font-extrabold opacity-80">CHF / Fr.</span>
                </div>
              );
            }

            const isSilver = item.unit === 'Fr.' || item.value === 50;
            const colorClass = isSilver
              ? 'bg-gradient-to-br from-slate-100 via-white to-slate-300 border-slate-400 text-slate-800'
              : 'bg-gradient-to-br from-amber-100 via-yellow-50 to-amber-200 border-amber-400 text-amber-900';
            return (
              <div
                key={`coin-${item.value}-${idx}`}
                className={`flex h-10 w-10 flex-col items-center justify-center rounded-full border-2 text-[11px] font-black shadow-sm select-none sm:h-11 sm:w-11 sm:text-xs ${colorClass}`}
              >
                <span className="leading-none">{item.value}</span>
                <span className="mt-0.5 text-[9px] font-bold opacity-80">{item.unit}</span>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (visual.type === 'analogClock') {
    const hasEnd = visual.endHours !== undefined && visual.endMinutes !== undefined;
    return (
      <div className="mx-auto w-full max-w-[380px] rounded-xl border-2 border-emerald-200 bg-emerald-50/60 p-2 shadow-sm sm:rounded-2xl sm:p-2.5 md:w-auto md:max-w-[300px]">
        <div className="flex flex-nowrap items-center justify-center gap-2 sm:gap-4">
          <ClockFace
            hours={visual.hours}
            minutes={visual.minutes}
            label={hasEnd ? t.clockStartLabel : undefined}
          />
          {hasEnd && (
            <>
              <span className="text-xl font-black text-emerald-700" aria-hidden="true">
                →
              </span>
              <ClockFace
                hours={visual.endHours!}
                minutes={visual.endMinutes!}
                label={t.clockEndLabel}
              />
            </>
          )}
        </div>
        {visual.caption && showSecondary && (
          <p className="mt-1 text-center text-[11px] leading-tight font-bold text-emerald-900">
            {visual.caption[lang]}
          </p>
        )}
      </div>
    );
  }

  if (visual.type === 'numberPyramid') {
    const renderBrick = (idx: number) => {
      const val = visual.cells[idx];
      const isTarget = idx === visual.missingIndex;
      return (
        <div
          key={idx}
          className={`flex h-8 w-16 shrink-0 items-center justify-center rounded-lg border-2 text-sm font-black shadow-2xs sm:h-9 sm:w-20 sm:text-base ${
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
      <div className="mx-auto w-full max-w-[340px] rounded-xl border-2 border-rose-200 bg-white p-2 shadow-sm sm:rounded-2xl sm:p-2.5 md:w-[276px]">
        <div className="mb-1 text-center text-[10px] font-bold tracking-wide text-rose-700 uppercase">
          {t.pyramidLabel}
        </div>
        <div className="flex flex-col items-center gap-1">
          <div className="flex justify-center">{renderBrick(5)}</div>
          <div className="flex justify-center gap-1">
            {renderBrick(3)}
            {renderBrick(4)}
          </div>
          <div className="flex justify-center gap-1">
            {renderBrick(0)}
            {renderBrick(1)}
            {renderBrick(2)}
          </div>
        </div>
      </div>
    );
  }

  if (visual.type === 'geometryVisual') {
    return (
      <div className="mx-auto w-full max-w-[340px] rounded-xl border-2 border-cyan-200 bg-cyan-50/50 p-2 shadow-sm sm:rounded-2xl sm:p-2.5 md:w-[220px]">
        {visual.variant === 'solid' && <SolidSvg solid={visual.solid} />}
        {visual.variant === 'symmetry' && (
          <SymmetrySvg
            shape={visual.shape}
            showAxes={!visual.showAxesOnHint || showSecondary}
          />
        )}
        {visual.variant === 'dice' && (
          <>
            <DiceSvg
              top={visual.top}
              front={visual.front}
              right={visual.right}
              frontLabel={lang === 'de' ? 'vorne' : 'front'}
            />
            {showSecondary && (
              <p className="mt-1 text-center text-[11px] font-bold text-cyan-950">
                {t.diceRuleHint}
              </p>
            )}
          </>
        )}
        {visual.variant === 'cubeBuilding' && <CubeBuildingSvg stacks={visual.stacks} />}
      </div>
    );
  }

  if (visual.type === 'barChart') {
    const ticks: number[] = [];
    for (let y = visual.maxY; y >= 0; y -= visual.stepY) {
      ticks.push(y);
    }
    return (
      <div className="mx-auto w-full max-w-[400px] rounded-xl border-2 border-indigo-200 bg-white p-2.5 shadow-sm sm:rounded-2xl sm:p-3 md:w-[320px]">
        <div className="mb-1.5 text-center text-xs font-extrabold text-indigo-900">
          {visual.title[lang]}
        </div>
        <div className="relative flex h-[104px] gap-2 pl-7 sm:h-28">
          {/* Horizontal grid lines & Y-axis labels */}
          <div className="pointer-events-none absolute inset-0 flex flex-col justify-between">
            {ticks.map((tick) => (
              <div key={tick} className="flex items-center gap-1.5">
                <span className="w-5 text-right text-[10px] leading-none font-bold text-slate-500">
                  {tick}
                </span>
                <div className="flex-1 border-b border-dashed border-slate-200" />
              </div>
            ))}
          </div>

          {/* Bars */}
          <div className="relative z-10 grid flex-1 grid-cols-4 items-end gap-2 pt-[5px] pb-[5px]">
            {visual.bars.map((bar, idx) => {
              const pct = Math.min(100, Math.max(0, (bar.value / visual.maxY) * 100));
              return (
                <div key={idx} className="flex h-full flex-col items-center justify-end">
                  <div
                    className="w-full max-w-[42px] rounded-t-lg shadow-2xs transition-all"
                    style={{ height: `${pct}%`, backgroundColor: bar.color }}
                  />
                </div>
              );
            })}
          </div>
        </div>
        <div className="mt-1 grid grid-cols-4 gap-2 pl-7 text-center">
          {visual.bars.map((bar, idx) => (
            <span key={idx} className="truncate text-[11px] font-extrabold text-slate-700">
              {bar.label[lang]}
            </span>
          ))}
        </div>
      </div>
    );
  }

  // strategySteps
  return (
    <div className="mx-auto w-full max-w-[420px] rounded-xl border-2 border-sky-200 bg-sky-50/80 p-2 shadow-sm sm:rounded-2xl sm:p-2.5 md:w-[300px]">
      <div className="mb-1 text-center text-[10px] font-extrabold tracking-wide text-sky-900 uppercase">
        {visual.title[lang]}
      </div>
      <div className="flex flex-col gap-1">
        {visual.steps.map((step, idx) => (
          <div
            key={idx}
            className="rounded-lg bg-white/90 px-2.5 py-1 text-center text-xs font-bold text-slate-800 sm:text-sm"
          >
            {step[lang]}
          </div>
        ))}
      </div>
    </div>
  );
}
