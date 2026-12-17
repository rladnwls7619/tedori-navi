"use client";

import { useMemo, useState } from "react";
import { NumberField, SelectField, Toggle } from "@/components/form";
import { man, percent, yen } from "@/lib/format";
import { calcSideJob, SIDE_JOB_REPORTING_THRESHOLD } from "@/lib/tax";

type AgeBand = "under40" | "40to64" | "over65";
const AGE_VALUES: Record<AgeBand, number> = { under40: 35, "40to64": 50, over65: 70 };

export default function FukugyoChecker() {
  const [salary, setSalary] = useState(5_000_000);
  const [revenue, setRevenue] = useState(600_000);
  const [expenses, setExpenses] = useState(100_000);
  const [ageBand, setAgeBand] = useState<AgeBand>("under40");
  const [insured, setInsured] = useState(true);
  const [spouse, setSpouse] = useState(false);
  const [dependents, setDependents] = useState(0);
  const [blue, setBlue] = useState(false);

  const result = useMemo(
    () =>
      calcSideJob({
        salary,
        revenue,
        expenses: Math.min(expenses, revenue),
        age: AGE_VALUES[ageBand],
        insured,
        spouse,
        dependents,
        blueReturn: blue,
      }),
    [salary, revenue, expenses, ageBand, insured, spouse, dependents, blue],
  );

  const needsReturn = result.needsTaxReturn;

  return (
    <section className="card overflow-hidden" aria-labelledby="fukugyo-tool-heading">
      <div className="border-b border-line bg-navy px-5 py-4 text-white">
        <h2 id="fukugyo-tool-heading" className="text-lg font-black">
          副業の税金 ＆ 確定申告 判定機
        </h2>
        <p className="mt-1 text-xs text-white/80">
          本業の給与に副業の所得を上乗せし、20万円ルールの判定と、増える税金・手残りを計算します。
        </p>
      </div>

      <div className="p-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <NumberField
            label="本業の年収（額面）"
            value={salary}
            onChange={setSalary}
            unit="円"
            min={0}
            max={50_000_000}
            step={100_000}
          />
          <NumberField
            label="副業の収入（売上）"
            value={revenue}
            onChange={setRevenue}
            unit="円"
            min={0}
            step={10_000}
            hint="クラウドソーシング・原稿料・販売代金などの入金額です。"
          />
          <NumberField
            label="副業の経費"
            value={expenses}
            onChange={setExpenses}
            unit="円"
            min={0}
            step={10_000}
            hint="通信費・機材・書籍・交通費など、副業のために使った金額です。"
          />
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
            label="本業で社会保険に加入している"
            checked={insured}
            onChange={setInsured}
            hint="副業だけでは社会保険料は増えません（加入要件を満たす場合を除く）。"
          />
          <Toggle label="配偶者控除の対象になる配偶者がいる" checked={spouse} onChange={setSpouse} />
          <NumberField label="扶養親族の人数（一般）" value={dependents} onChange={setDependents} unit="人" min={0} max={5} />
          <Toggle
            label="開業届を出して青色申告をする"
            checked={blue}
            onChange={setBlue}
            hint="青色申告特別控除（最大65万円）を差し引いて所得を計算します。"
          />
        </div>
      </div>

      <div className="border-t border-line bg-canvas px-5 py-5">
        <div className="rounded-xl border border-line bg-white p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-bold text-muted">副業の所得（収入 − 経費）</p>
              <p className="text-2xl font-black text-navy">{yen(result.sideProfit)}</p>
            </div>
            <span
              className={`chip ${needsReturn ? "bg-vermilion text-white" : "bg-teal-soft text-teal"} text-xs`}
            >
              {needsReturn ? "確定申告が必要" : "確定申告は不要（原則）"}
            </span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-ink/80">
            {needsReturn
              ? `副業の所得が${yen(SIDE_JOB_REPORTING_THRESHOLD)}を超えています。所得が20万円を超える年は、本業の年末調整とは別に確定申告（翌年2月16日〜3月15日）が必要です。`
              : `副業の所得が${yen(SIDE_JOB_REPORTING_THRESHOLD)}以下なので、給与を1か所から受け取り年末調整を済ませている場合は確定申告が不要です。ただし、20万円以下でも住民税の申告は原則必要です。`}
          </p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <div className="rounded-lg bg-canvas px-3 py-2">
              <p className="text-[11px] font-bold text-muted">住民税の申告</p>
              <p className="text-sm font-black text-navy">
                {result.needsResidentTaxReport ? "必要（原則）" : "不要"}
              </p>
            </div>
            <div className="rounded-lg bg-canvas px-3 py-2">
              <p className="text-[11px] font-bold text-muted">追加でかかる税金</p>
              <p className="text-sm font-black text-vermilion">{yen(result.additionalTax)}</p>
            </div>
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-line bg-white px-4 py-3">
            <p className="text-[11px] font-bold text-muted">追加の所得税（復興税込）</p>
            <p className="mt-0.5 text-lg font-black text-navy">{yen(result.additionalIncomeTax)}</p>
          </div>
          <div className="rounded-xl border border-line bg-white px-4 py-3">
            <p className="text-[11px] font-bold text-muted">追加の住民税</p>
            <p className="mt-0.5 text-lg font-black text-navy">{yen(result.additionalResidentTax)}</p>
          </div>
          <div className="rounded-xl border border-line bg-white px-4 py-3">
            <p className="text-[11px] font-bold text-muted">副業の手残り</p>
            <p className="mt-0.5 text-lg font-black text-teal">{yen(result.netGain)}</p>
          </div>
          <div className="rounded-xl border border-line bg-white px-4 py-3">
            <p className="text-[11px] font-bold text-muted">実効税率（所得ベース）</p>
            <p className="mt-0.5 text-lg font-black text-navy">{percent(result.effectiveRate)}</p>
          </div>
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <div className="rounded-xl border border-line bg-white p-4">
            <h3 className="text-sm font-black text-navy">副業所得の使い道</h3>
            <div className="mt-3 flex h-6 w-full overflow-hidden rounded-full">
              <div
                className="h-full bg-teal"
                style={{ width: `${result.sideProfit > 0 ? (result.netGain / result.sideProfit) * 100 : 0}%` }}
                title={`手残り ${yen(result.netGain)}`}
              />
              <div
                className="h-full bg-vermilion"
                style={{ width: `${result.sideProfit > 0 ? (result.additionalTax / result.sideProfit) * 100 : 0}%` }}
                title={`税金 ${yen(result.additionalTax)}`}
              />
            </div>
            <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] font-semibold text-muted">
              <li className="inline-flex items-center gap-1.5">
                <span className="inline-block h-2.5 w-2.5 rounded-sm bg-teal" />
                手残り {yen(result.netGain)}
              </li>
              <li className="inline-flex items-center gap-1.5">
                <span className="inline-block h-2.5 w-2.5 rounded-sm bg-vermilion" />
                税金 {yen(result.additionalTax)}
              </li>
            </ul>
            <p className="mt-3 text-[11px] leading-relaxed text-muted">
              所得が増えると、所得税の税率がひとつ上がるタイミング（課税所得195万円・330万円など）で、追加の税負担率が急に高くなることがあります。
            </p>
          </div>

          <div className="rounded-xl border border-line bg-white p-4">
            <h3 className="text-sm font-black text-navy">本業＋副業の比較</h3>
            <table className="mt-2 w-full text-sm">
              <thead>
                <tr className="border-b border-line text-[11px] text-muted">
                  <th scope="col" className="py-1 text-left font-bold">項目</th>
                  <th scope="col" className="py-1 text-right font-bold">本業のみ</th>
                  <th scope="col" className="py-1 text-right font-bold">副業あり</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-line">
                  <th scope="row" className="py-2 text-left text-xs font-semibold text-muted">合計所得</th>
                  <td className="py-2 text-right tabular-nums">{man(result.withoutSideJob.totalIncome, 0)}</td>
                  <td className="py-2 text-right font-bold tabular-nums">{man(result.withSideJob.totalIncome, 0)}</td>
                </tr>
                <tr className="border-b border-line">
                  <th scope="row" className="py-2 text-left text-xs font-semibold text-muted">税金の合計</th>
                  <td className="py-2 text-right tabular-nums">{yen(result.withoutSideJob.taxTotal)}</td>
                  <td className="py-2 text-right font-bold tabular-nums text-vermilion">
                    {yen(result.withSideJob.taxTotal)}
                  </td>
                </tr>
                <tr>
                  <th scope="row" className="py-2 text-left text-xs font-semibold text-muted">手取り</th>
                  <td className="py-2 text-right tabular-nums">{man(result.withoutSideJob.takeHome, 0)}</td>
                  <td className="py-2 text-right font-black tabular-nums text-teal">
                    {man(result.withSideJob.takeHome, 0)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <p className="mt-4 text-[11px] leading-relaxed text-muted">
          ※ 副業の所得は「事業所得」または「雑所得」として計算しています（青色申告の場合は最大65万円の特別控除を差し引く前の金額から計算）。副業が給与（2か所目の給与）の場合は所得の計算方法が異なります。住民税は所得割10%＋均等割で、副業所得が増えると翌年度の住民税が上がります。
        </p>
      </div>
    </section>
  );
}
