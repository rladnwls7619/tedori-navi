"use client";

import { useMemo, useState } from "react";
import { NumberField, Toggle } from "@/components/form";
import { man, percent, yen } from "@/lib/format";
import { calcMedicalDeduction, calcTakeHome, furusatoLimit } from "@/lib/tax";

export default function SetsuzeiSimulator() {
  const [income, setIncome] = useState(6_000_000);
  const [spouse, setSpouse] = useState(false);
  const [dependents, setDependents] = useState(0);
  const [loanCredit, setLoanCredit] = useState(0);

  const [medicalExpenses, setMedicalExpenses] = useState(300_000);
  const [reimbursement, setReimbursement] = useState(0);
  const [selfMedication, setSelfMedication] = useState(60_000);

  const base = useMemo(
    () => calcTakeHome(income, { age: 35, insured: true, spouse, dependents }),
    [income, spouse, dependents],
  );

  const limit = useMemo(() => furusatoLimit(base, loanCredit), [base, loanCredit]);
  const medical = useMemo(
    () =>
      calcMedicalDeduction({
        medicalExpenses,
        reimbursement,
        selfMedicationExpenses: selfMedication,
        taxableIncome: base.taxableIncome,
      }),
    [medicalExpenses, reimbursement, selfMedication, base.taxableIncome],
  );

  const referenceRows = useMemo(
    () =>
      [3_000_000, 4_000_000, 5_000_000, 6_000_000, 7_000_000, 8_000_000, 10_000_000].map((annual) => {
        const result = calcTakeHome(annual, { age: 35, insured: true, spouse, dependents });
        return {
          annual,
          incomeRate: result.residentIncomeRate,
          limit: furusatoLimit(result),
        };
      }),
    [spouse, dependents],
  );

  const deductionRateText = percent(base.incomeTaxRate * 1.021 + 0.1);

  return (
    <div className="space-y-6">
      <section className="card overflow-hidden" aria-labelledby="furusato-heading">
        <div className="border-b border-line bg-navy px-5 py-4 text-white">
          <h2 id="furusato-heading" className="text-lg font-black">
            ふるさと納税 上限額シミュレーター
          </h2>
          <p className="mt-1 text-xs text-white/80">
            自己負担2,000円で済む寄附の上限を、住民税所得割額と所得税の税率から計算します。
          </p>
        </div>

        <div className="p-5">
          <div className="grid gap-5 sm:grid-cols-3">
            <NumberField
              label="年収（額面）"
              value={income}
              onChange={setIncome}
              unit="円"
              min={0}
              max={50_000_000}
              step={100_000}
            />
            <Toggle label="配偶者控除の対象になる配偶者がいる" checked={spouse} onChange={setSpouse} />
            <NumberField label="扶養親族の人数（一般）" value={dependents} onChange={setDependents} unit="人" min={0} max={5} />
            <div className="sm:col-span-3">
              <NumberField
                label="住宅ローン控除で住民税から引かれる額（任意）"
                value={loanCredit}
                onChange={setLoanCredit}
                unit="円"
                min={0}
                max={136_500}
                step={1_000}
                hint="住民税の所得割から引かれるローン控除額（上限13万6,500円）。あるとふるさと納税の上限は下がります。"
              />
            </div>
          </div>
        </div>

        <div className="border-t border-line bg-canvas px-5 py-5">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-line bg-white px-4 py-3">
              <p className="text-[11px] font-bold text-muted">住民税の所得割額</p>
              <p className="mt-0.5 text-lg font-black text-navy">{yen(base.residentIncomeRate)}</p>
            </div>
            <div className="rounded-xl border-2 border-teal bg-white px-4 py-3">
              <p className="text-[11px] font-bold text-teal">寄附の上限額（自己負担2,000円）</p>
              <p className="mt-0.5 text-2xl font-black text-teal">{yen(limit)}</p>
            </div>
            <div className="rounded-xl border border-line bg-white px-4 py-3">
              <p className="text-[11px] font-bold text-muted">実質的な自己負担</p>
              <p className="mt-0.5 text-lg font-black text-navy">{limit > 0 ? yen(2_000) : "—"}</p>
              <p className="text-[11px] font-semibold text-muted">返礼品の目安 {man(Math.max(0, limit - 2_000), 1)}</p>
            </div>
          </div>

          <div className="mt-4 overflow-x-auto rounded-xl border border-line bg-white">
            <table className="w-full min-w-[420px] text-sm">
              <caption className="px-3 pt-3 text-left text-[11px] font-bold text-muted">
                年収別の上限額の目安（扶養の条件は上の設定と同じ・住宅ローン控除なし）
              </caption>
              <thead>
                <tr className="border-b border-line bg-canvas text-[11px] text-muted">
                  <th scope="col" className="px-3 py-2 text-left font-bold">年収</th>
                  <th scope="col" className="px-3 py-2 text-right font-bold">住民税 所得割</th>
                  <th scope="col" className="px-3 py-2 text-right font-bold">寄附の上限</th>
                </tr>
              </thead>
              <tbody>
                {referenceRows.map((row) => (
                  <tr
                    key={row.annual}
                    className={`border-b border-line last:border-0 ${Math.abs(row.annual - income) < 50_000 ? "bg-teal-soft/60" : ""}`}
                  >
                    <th scope="row" className="px-3 py-2 text-left font-black text-navy">
                      {man(row.annual, 0)}
                    </th>
                    <td className="px-3 py-2 text-right tabular-nums">{yen(row.incomeRate)}</td>
                    <td className="px-3 py-2 text-right font-bold tabular-nums text-teal">{yen(row.limit)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="mt-3 text-[11px] leading-relaxed text-muted">
            ※ 上限額 ＝ 住民税所得割額 × 20% ÷（90% − 所得税の限界税率 × 1.021）＋ 2,000円。所得税の限界税率は{percent(base.incomeTaxRate, 0)}
            、控除による節税効果は約{deductionRateText}（所得税＋復興特別所得税＋住民税10%）で計算しています。ワンストップ特例を使う場合も上限額は同じです。
          </p>
        </div>
      </section>

      <section className="card overflow-hidden" aria-labelledby="medical-heading">
        <div className="border-b border-line bg-navy px-5 py-4 text-white">
          <h2 id="medical-heading" className="text-lg font-black">
            医療費控除 vs セルフメディケーション税制
          </h2>
          <p className="mt-1 text-xs text-white/80">
            どちらが得かを、控除額と節税額で比べます。年収は上のふるさと納税の設定を使います。
          </p>
        </div>

        <div className="p-5">
          <div className="grid gap-5 sm:grid-cols-3">
            <NumberField
              label="1年間に支払った医療費"
              value={medicalExpenses}
              onChange={setMedicalExpenses}
              unit="円"
              min={0}
              step={10_000}
              hint="病院・薬局・歯科・出産・通院交通費など。"
            />
            <NumberField
              label="保険金などで補填された額"
              value={reimbursement}
              onChange={setReimbursement}
              unit="円"
              min={0}
              step={10_000}
              hint="高額療養費・生命保険の給付金など。"
            />
            <NumberField
              label="対象の市販薬の購入額"
              value={selfMedication}
              onChange={setSelfMedication}
              unit="円"
              min={0}
              step={1_000}
              hint="セルフメディケーション税制の対象医薬品（レシートに印のあるもの）。"
            />
          </div>
        </div>

        <div className="border-t border-line bg-canvas px-5 py-5">
          <div className="grid gap-3 sm:grid-cols-2">
            <div
              className={`rounded-xl border bg-white px-4 py-3 ${
                medical.better === "medical" ? "border-2 border-teal" : "border-line"
              }`}
            >
              <p className="text-[11px] font-bold text-muted">医療費控除</p>
              <p className="mt-0.5 text-xl font-black text-navy">{yen(medical.medicalDeduction)}</p>
              <p className="text-xs font-semibold text-muted">
                控除額（{yen(100_000)}または所得の5%を超えた分）
              </p>
              <p className="mt-1 text-sm font-black text-teal">節税額 約{yen(medical.medicalTaxSaving)}</p>
              {medical.better === "medical" ? (
                <span className="mt-2 inline-block chip bg-teal text-white">こちらの方が有利</span>
              ) : null}
            </div>
            <div
              className={`rounded-xl border bg-white px-4 py-3 ${
                medical.better === "self" ? "border-2 border-teal" : "border-line"
              }`}
            >
              <p className="text-[11px] font-bold text-muted">セルフメディケーション税制</p>
              <p className="mt-0.5 text-xl font-black text-navy">{yen(medical.selfMedicationDeduction)}</p>
              <p className="text-xs font-semibold text-muted">
                控除額（12,000円を超えた分・上限88,000円）
              </p>
              <p className="mt-1 text-sm font-black text-teal">節税額 約{yen(medical.selfMedicationTaxSaving)}</p>
              {medical.better === "self" ? (
                <span className="mt-2 inline-block chip bg-teal text-white">こちらの方が有利</span>
              ) : null}
            </div>
          </div>

          <p className="mt-3 rounded-lg bg-white px-3 py-2 text-xs leading-relaxed text-ink/80">
            {medical.better === "none"
              ? "どちらの控除も対象になっていません。医療費が10万円（所得が200万円未満の場合は所得の5%）を超えるか、対象の市販薬の購入が12,000円を超えると控除を受けられます。"
              : medical.better === "medical"
                ? `医療費控除のほうが約${yen(medical.medicalTaxSaving - medical.selfMedicationTaxSaving)}得です。医療費控除とセルフメディケーション税制は選んで使うもので、両方は使えません。`
                : `セルフメディケーション税制のほうが約${yen(medical.selfMedicationTaxSaving - medical.medicalTaxSaving)}得です。どちらか一方だけを選んで使えます。`}
          </p>
          <p className="mt-2 text-[11px] leading-relaxed text-muted">
            ※ 節税額は「控除額 ×（所得税の限界税率×1.021 ＋ 住民税10%）」の概算です。実際は課税所得や他の控除との関係で変わります。医療費控除は5年、セルフメディケーション税制は5年分までさかのぼって申告できます（令和8年分は令和9年2月16日〜3月15日に申告）。
          </p>
        </div>
      </section>
    </div>
  );
}
