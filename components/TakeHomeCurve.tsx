"use client";

import { man } from "@/lib/format";

export type CurvePoint = { income: number; dependent: number | null; insured: number };

type Props = {
  curve: CurvePoint[];
  breakEvenIncome: number | null;
  highlightIncome?: number;
};

const WIDTH = 720;
const HEIGHT = 330;
const PAD = { top: 18, right: 18, bottom: 40, left: 56 };

function niceStep(range: number, targetTicks: number): number {
  const raw = range / targetTicks;
  const magnitude = Math.pow(10, Math.floor(Math.log10(raw)));
  const candidates = [1, 2, 2.5, 5, 10].map((m) => m * magnitude);
  return candidates.find((c) => c >= raw) ?? candidates[candidates.length - 1];
}

export default function TakeHomeCurve({ curve, breakEvenIncome, highlightIncome }: Props) {
  if (curve.length === 0) return null;

  const incomes = curve.map((p) => p.income);
  const xMin = Math.min(...incomes);
  const xMax = Math.max(...incomes);
  const values = curve.flatMap((p) => [p.insured, p.dependent ?? p.insured]);
  const yMin = Math.floor(Math.min(...values) * 0.92 / 100_000) * 100_000;
  const yMax = Math.ceil(Math.max(...values) * 1.03 / 100_000) * 100_000;

  const innerW = WIDTH - PAD.left - PAD.right;
  const innerH = HEIGHT - PAD.top - PAD.bottom;

  const x = (income: number) => PAD.left + ((income - xMin) / (xMax - xMin)) * innerW;
  const y = (value: number) => PAD.top + innerH - ((value - yMin) / (yMax - yMin)) * innerH;

  const line = (points: { income: number; value: number }[]) =>
    points.map((p, i) => `${i === 0 ? "M" : "L"} ${x(p.income).toFixed(1)} ${y(p.value).toFixed(1)}`).join(" ");

  const dependentPoints = curve
    .filter((p) => p.dependent !== null)
    .map((p) => ({ income: p.income, value: p.dependent as number }));
  const insuredPoints = curve.map((p) => ({ income: p.income, value: p.insured }));

  const yTicks: number[] = [];
  const yStep = niceStep(yMax - yMin, 5);
  for (let v = Math.ceil(yMin / yStep) * yStep; v <= yMax; v += yStep) yTicks.push(v);

  const xTicks: number[] = [];
  const xStep = niceStep(xMax - xMin, 6);
  for (let v = Math.ceil(xMin / xStep) * xStep; v <= xMax; v += xStep) xTicks.push(v);

  const highlight = highlightIncome && highlightIncome >= xMin && highlightIncome <= xMax ? highlightIncome : null;

  return (
    <figure className="mt-2">
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label="年収ごとの手取り額の推移（扶養内と社会保険加入の比較）"
        className="h-auto w-full"
      >
        {/* 働き損の帯 */}
        {breakEvenIncome ? (
          <rect
            x={x(1_300_000)}
            y={PAD.top}
            width={Math.max(0, x(breakEvenIncome) - x(1_300_000))}
            height={innerH}
            fill="#d94f34"
            opacity="0.07"
          />
        ) : null}

        {/* グリッド */}
        {yTicks.map((tick) => (
          <g key={`y-${tick}`}>
            <line
              x1={PAD.left}
              x2={WIDTH - PAD.right}
              y1={y(tick)}
              y2={y(tick)}
              stroke="#e5e8ee"
              strokeWidth="1"
            />
            <text x={PAD.left - 8} y={y(tick) + 4} textAnchor="end" fontSize="11" fill="#5b6472">
              {Math.round(tick / 10_000)}万
            </text>
          </g>
        ))}
        {xTicks.map((tick) => (
          <g key={`x-${tick}`}>
            <line
              x1={x(tick)}
              x2={x(tick)}
              y1={PAD.top}
              y2={PAD.top + innerH}
              stroke="#eef0f4"
              strokeWidth="1"
            />
            <text x={x(tick)} y={PAD.top + innerH + 18} textAnchor="middle" fontSize="11" fill="#5b6472">
              {Math.round(tick / 10_000)}万
            </text>
          </g>
        ))}

        {/* 壁のライン */}
        {[
          { income: 1_300_000, label: "130万", color: "#d94f34" },
          { income: 1_780_000, label: "178万", color: "#0f766e" },
        ]
          .filter((m) => m.income >= xMin && m.income <= xMax)
          .map((marker) => (
            <g key={marker.label}>
              <line
                x1={x(marker.income)}
                x2={x(marker.income)}
                y1={PAD.top}
                y2={PAD.top + innerH}
                stroke={marker.color}
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />
              <text x={x(marker.income)} y={PAD.top - 4} textAnchor="middle" fontSize="11" fontWeight="700" fill={marker.color}>
                {marker.label}
              </text>
            </g>
          ))}

        {/* 系列 */}
        <path d={line(insuredPoints)} fill="none" stroke="#0b1f3a" strokeWidth="2.5" strokeLinejoin="round" />
        <path
          d={line(dependentPoints)}
          fill="none"
          stroke="#d94f34"
          strokeWidth="2.5"
          strokeDasharray="6 5"
          strokeLinejoin="round"
        />

        {highlight ? (
          <circle cx={x(highlight)} cy={PAD.top + innerH} r="5" fill="#0f766e" stroke="#fff" strokeWidth="2" />
        ) : null}

        <text x={WIDTH - PAD.right} y={HEIGHT - 6} textAnchor="end" fontSize="10" fill="#5b6472">
          年収（万円）
        </text>
        <text x={PAD.left - 44} y={PAD.top + 4} fontSize="10" fill="#5b6472">
          手取り
        </text>
      </svg>
      <figcaption className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-semibold text-muted">
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-0.5 w-6 bg-navy" />
          社会保険に加入する場合
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-0.5 w-6 border-t-2 border-dashed border-vermilion" />
          扶養内（被扶養者）の場合
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-3 w-6 bg-vermilion/10" />
          働き損の帯
        </span>
      </figcaption>
      <p className="sr-only">
        130万円の前後で社会保険料の負担が発生し、手取りが一時的に落ち込みます。損益分岐点は
        {breakEvenIncome ? man(breakEvenIncome) : "計算範囲外"}です。
      </p>
    </figure>
  );
}
