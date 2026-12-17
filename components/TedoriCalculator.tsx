"use client";

import { useMemo, useState } from "react";
import { NumberField, Segmented, SelectField, Toggle } from "@/components/form";
import { man, num, percent, yen } from "@/lib/format";
import { calcTakeHome } from "@/lib/tax";

type InputMode = "total" | "monthly";
type AgeBand = "under40" | "40to64" | "over65";

const AGE_VALUES: Record<AgeBand, number> = { under40: 35, "40to64": 50, over65: 70 };

function Row({
  label,
  value,
  strong,
  tone,
}: {
  label: string;
  value: string;
  strong?: boolean;
  tone?: "minus" | "plus";
}) {
  return (
    <tr className="border-b border-line last:border-0">
      <th scope="row" className="py-2 pr-3 text-left align-top text-xs font-semibold text-muted">
        {label}
      </th>
      <td
        className={`py-2 text-right align-top tabular-nums ${
          strong ? "text-sm font-black text-navy" : "text-sm"
        } ${tone === "minus" ? "text-vermilion" : tone === "plus" ? "text-teal" : ""}`}
      >
        {value}
      </td>
    </tr>
  );
}

export default function TedoriCalculator() {
  const [mode, setMode] = useState<InputMode>("monthly");
  const [monthly, setMonthly] = useState(300_000);
  const [bonus, setBonus] = useState(600_000);
  const [annual, setAnnual] = useState(4_200_000);
  const [ageBand, setAgeBand] = useState<AgeBand>("under40");
  const [insured, setInsured] = useState(true);
  const [spouse, setSpouse] = useState(false);
  const [dependents, setDependents] = useState(0);

  const age = AGE_VALUES[ageBand];
  const computedAnnual = mode === "monthly" ? monthly * 12 + bonus : annual;

  const result = useMemo(
    () => calcTakeHome(computedAnnual, { age, insured, spouse, dependents }),
    [computedAnnual, age, insured, spouse, dependents],
  );

  const grossMonthly = computedAnnual / 12;

  const segments = [
    { label: "手取り", value: result.takeHome, color: "bg-teal" },
    { label: "社会保険料", value: result.socialDeduction, color: "bg-navy-soft" },
    { label: "税金", value: result.taxTotal, color: "bg-vermilion" },
  ].filter((s) => s.value > 0);

  return (
    <section className="card overflow-hidden" aria-labelledby="tedori-tool-heading">
      <div className="border-b border-line bg-navy px-5 py-4 text-white">
        <h2 id="tedori-tool-heading" className="text-lg font-black">
          2026年 給料・手取り計算機
        </h2>
        <p className="mt-1 text-xs text-white/80">
          額面の給料から社会保険料・所得税・住民税を差し引き、月々の手取りと年間の内訳を出します。
        </p>
      </div>

      <div className="p-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Segmented
              label="入力方法"
              value={mode}
              onChange={(value) => {
                setMode(value);
                if (value === "total") setAnnual(computedAnnual);
              }}
              options={[
                { value: "monthly", label: "月給 ＋ 賞与で入力" },
                { value: "total", label: "年収を直接入力" },
              ]}
            />
          </div>

          {mode === "monthly" ? (
            <>
              <NumberField label="月給（額面）" value={monthly} onChange={setMonthly} unit="円" min={0} step={10_000} />
              <NumberField
                label="賞与（年間合計・額面）"
                value={bonus}
                onChange={setBonus}
                unit="円"
                min={0}
                step={10_000}
                hint="賞与がない場合は0円で構いません。"
              />
            </>
          ) : (
            <div className="sm:col-span-2">
              <NumberField
                label="年収（額面・賞与込み）"
                value={annual}
                onChange={setAnnual}
                unit="円"
                min={0}
                max={50_000_000}
                step={10_000}
              />
            </div>
          )}

          <SelectField
            label="年齢（介護保険の判定）"
            value={ageBand}
            onChange={setAgeBand}
            options={[
              { value: "under40", label: "40歳未満" },
              { value: "40to64", label: "40〜64歳（介護保険あり）" },
              { value: "over65", label: "65歳以上" },
            ]}
          />
          <Toggle
            label="社会保険に加入している"
            checked={insured}
            onChange={setInsured}
            hint="パート・アルバイトで扶養内なら「なし」を選んでください。"
          />
          <Toggle label="配偶者控除の対象になる配偶者がいる" checked={spouse} onChange={setSpouse} />
          <NumberField label="扶養親族の人数（一般）" value={dependents} onChange={setDependents} unit="人" min={0} max={5} />
        </div>
      </div>

      <div className="border-t border-line bg-canvas px-5 py-5">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-line bg-white px-4 py-3">
            <p className="text-[11px] font-bold text-muted">年収（額面）</p>
            <p className="mt-0.5 text-xl font-black text-navy">{man(computedAnnual, 1)}</p>
            <p className="text-[11px] font-semibold text-muted">月平均 {yen(grossMonthly)}</p>
          </div>
          <div className="rounded-xl border border-line bg-white px-4 py-3">
            <p className="text-[11px] font-bold text-muted">手取り（年）</p>
            <p className="mt-0.5 text-xl font-black text-teal">{man(result.takeHome, 1)}</p>
            <p className="text-[11px] font-semibold text-muted">手取り率 {percent(result.takeHomeRate)}</p>
          </div>
          <div className="rounded-xl border border-line bg-white px-4 py-3">
            <p className="text-[11px] font-bold text-muted">手取り（月平均）</p>
            <p className="mt-0.5 text-xl font-black text-navy">{yen(result.takeHomeMonthly)}</p>
          </div>
          <div className="rounded-xl border border-line bg-white px-4 py-3">
            <p className="text-[11px] font-bold text-muted">天引き合計（年）</p>
            <p className="mt-0.5 text-xl font-black text-vermilion">{man(result.deductionTotal, 1)}</p>
            <p className="text-[11px] font-semibold text-muted">控除率 {percent(1 - result.takeHomeRate)}</p>
          </div>
        </div>

        <div className="mt-4 rounded-xl border border-line bg-white p-4">
          <h3 className="text-sm font-black text-navy">額面のゆくえ</h3>
          <div className="mt-3 flex h-6 w-full overflow-hidden rounded-full">
            {segments.map((segment) => (
              <div
                key={segment.label}
                className={`${segment.color} h-full`}
                style={{ width: `${(segment.value / computedAnnual) * 100}%` }}
                title={`${segment.label} ${yen(segment.value)}`}
              />
            ))}
          </div>
          <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] font-semibold text-muted">
            {segments.map((segment) => (
              <li key={segment.label} className="inline-flex items-center gap-1.5">
                <span className={`inline-block h-2.5 w-2.5 rounded-sm ${segment.color}`} />
                {segment.label} {percent(segment.value / computedAnnual)}（{man(segment.value, 1)}）
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <div className="rounded-xl border border-line bg-white p-4">
            <h3 className="text-sm font-black text-navy">控除の内訳</h3>
            <table className="mt-2 w-full">
              <tbody>
                <Row label="給与収入（額面）" value={yen(result.salary)} strong />
                <Row label="給与所得控除" value={`− ${yen(result.salaryIncomeDeduction)}`} tone="minus" />
                <Row label="給与所得" value={yen(result.salaryProfit)} strong />
                <Row
                  label={`社会保険料（健康保険 ${yen(result.social.health)}／子育て支援金 ${yen(result.social.childcare)}／介護 ${yen(result.social.nursing)}／厚生年金 ${yen(result.social.pension)}／雇用 ${yen(result.social.employment)}）`}
                  value={insured ? `− ${yen(result.socialDeduction)}` : "0円"}
                  tone="minus"
                />
                <Row label="基礎控除（所得税）" value={`− ${yen(result.basicDeduction)}`} tone="minus" />
                {result.spouseDeduction > 0 ? (
                  <Row label="配偶者控除" value={`− ${yen(result.spouseDeduction)}`} tone="minus" />
                ) : null}
                {result.dependentDeduction > 0 ? (
                  <Row label="扶養控除" value={`− ${yen(result.dependentDeduction)}`} tone="minus" />
                ) : null}
                <Row label="課税所得（所得税）" value={yen(result.taxableIncome)} strong />
              </tbody>
            </table>
          </div>

          <div className="rounded-xl border border-line bg-white p-4">
            <h3 className="text-sm font-black text-navy">税金の内訳</h3>
            <table className="mt-2 w-full">
              <tbody>
                <Row
                  label={`所得税（税率 ${percent(result.incomeTaxRate, 0)}）`}
                  value={`− ${yen(result.incomeTax)}`}
                  tone="minus"
                />
                <Row label="復興特別所得税（2.1%）" value={`− ${yen(result.reconstructionTax)}`} tone="minus" />
                <Row label="住民税 所得割（10%）" value={`− ${yen(result.residentIncomeRate)}`} tone="minus" />
                <Row label="住民税 均等割" value={`− ${yen(result.residentPerCapita)}`} tone="minus" />
                <Row label="住民税 調整控除" value={yen(result.residentAdjustment)} tone="plus" />
                <Row label="税金の合計" value={yen(result.taxTotal)} strong />
                <Row label="社会保険料の合計" value={yen(result.socialDeduction)} strong />
                <Row label="手取り（年）" value={yen(result.takeHome)} strong />
                <Row label="手取り（月平均）" value={yen(result.takeHomeMonthly)} strong />
              </tbody>
            </table>
          </div>
        </div>

        <p className="mt-4 text-[11px] leading-relaxed text-muted">
          ※ 社会保険料は協会けんぽ東京支部・令和8年度の料率（健康保険9.85%・子ども・子育て支援金0.23%・介護保険1.62%・厚生年金18.3%の労使折半、雇用保険0.5%）による概算です。標準報酬月額の上限（健康保険139万円・厚生年金65万円）を反映しています。住民税は所得割10%＋均等割5,000円（東京23区の例）で、自治体独自の非課税限度額や均等割額の違いは反映していません。
        </p>
      </div>
    </section>
  );
}
