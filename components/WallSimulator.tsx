"use client";

import { useMemo, useState } from "react";
import TakeHomeCurve from "@/components/TakeHomeCurve";
import { NumberField, Segmented, SelectField, Toggle } from "@/components/form";
import { man, percent, signedYen, yen } from "@/lib/format";
import { analyzeWalls, calcTakeHome, DEPENDENT_COVERAGE_LIMIT } from "@/lib/tax";

type InputMode = "hourly" | "annual";
type Coverage = "dependent" | "insured";
type AgeBand = "under40" | "40to64" | "over65";

const AGE_VALUES: Record<AgeBand, number> = { under40: 35, "40to64": 50, over65: 70 };

export default function WallSimulator() {
  const [inputMode, setInputMode] = useState<InputMode>("hourly");
  const [hourlyWage, setHourlyWage] = useState(1_200);
  const [weeklyHours, setWeeklyHours] = useState(20);
  const [weeks, setWeeks] = useState(52);
  const [annualIncome, setAnnualIncome] = useState(1_248_000);
  const [ageBand, setAgeBand] = useState<AgeBand>("under40");
  const [coverage, setCoverage] = useState<Coverage>("dependent");
  const [spouse, setSpouse] = useState(false);
  const [dependents, setDependents] = useState(0);

  const age = AGE_VALUES[ageBand];
  const hourlyIncome = hourlyWage * weeklyHours * weeks;
  const income = inputMode === "hourly" ? hourlyIncome : annualIncome;

  const options = useMemo(
    () => ({
      age,
      spouse,
      dependents,
      alwaysInsured: coverage === "insured",
    }),
    [age, spouse, dependents, coverage],
  );

  const analysis = useMemo(() => analyzeWalls(options), [options]);
  const insuredNow = coverage === "insured" || income > DEPENDENT_COVERAGE_LIMIT;
  const current = useMemo(
    () => calcTakeHome(income, { ...options, insured: insuredNow }),
    [income, options, insuredNow],
  );

  const dropAt130 = analysis.dropAt130;
  const breakEven = analysis.breakEvenIncome;

  const diagnosis = (() => {
    if (coverage === "insured") {
      return {
        tone: "info" as const,
        title: "勤務先の社会保険に加入している前提です",
        body: `年収${man(income)}で社会保険料は年${yen(current.socialDeduction)}、税金は年${yen(current.taxTotal)}。手取りは年${man(current.takeHome)}（${percent(current.takeHomeRate)}）です。`,
      };
    }
    if (income <= DEPENDENT_COVERAGE_LIMIT) {
      return {
        tone: "good" as const,
        title: "扶養内（130万円以下）に収まっています",
        body: `社会保険料の負担はありません。あと${man(DEPENDENT_COVERAGE_LIMIT - income)}で130万円の壁。超えると社会保険料が年${man(Math.abs(dropAt130) + 0)}前後発生し、手取りが一時的に減ります。`,
      };
    }
    if (breakEven && income < breakEven) {
      return {
        tone: "bad" as const,
        title: "いまは「働き損の帯」の中にいます",
        body: `社会保険料が発生するため、年収${man(income)}の手取り（${man(current.takeHome)}）は、扶養内130万円の手取り（${man(analysis.dependentTakeHome)}）をまだ下回っています。手取りが逆転するのは約${man(breakEven)}からです。`,
      };
    }
    return {
      tone: "good" as const,
      title: "働き損の帯を抜けています",
      body: `年収${man(income)}の手取りは${man(current.takeHome)}。扶養内130万円の手取り（${man(analysis.dependentTakeHome)}）を上回っています。`,
    };
  })();

  const toneClass =
    diagnosis.tone === "good"
      ? "border-teal/30 bg-teal-soft"
      : diagnosis.tone === "bad"
        ? "border-vermilion/30 bg-vermilion-soft"
        : "border-line bg-canvas";

  const hoursForBreakEven =
    breakEven && hourlyWage > 0 && weeks > 0 ? Math.ceil(breakEven / (hourlyWage * weeks)) : null;

  return (
    <section className="card overflow-hidden" aria-labelledby="wall-tool-heading">
      <div className="border-b border-line bg-navy px-5 py-4 text-white">
        <h2 id="wall-tool-heading" className="text-lg font-black">
          年収の壁 損益分岐シミュレーター
        </h2>
        <p className="mt-1 text-xs text-white/80">
          時給と勤務時間から年収を出し、社会保険料・所得税・住民税を引いた手取りを壁ごとに比較します。
        </p>
      </div>

      <div className="p-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Segmented
              label="入力方法"
              value={inputMode}
              onChange={(value) => {
                setInputMode(value);
                if (value === "annual") setAnnualIncome(hourlyIncome);
              }}
              options={[
                { value: "hourly", label: "時給 × 勤務時間で入力" },
                { value: "annual", label: "年収を直接入力" },
              ]}
            />
          </div>

          {inputMode === "hourly" ? (
            <>
              <NumberField
                label="時給"
                value={hourlyWage}
                onChange={setHourlyWage}
                unit="円"
                min={500}
                max={10_000}
                step={50}
              />
              <NumberField
                label="1週間の勤務時間"
                value={weeklyHours}
                onChange={setWeeklyHours}
                unit="時間"
                min={0}
                max={60}
                hint="社会保険の適用拡大では週20時間以上がひとつの境目です。"
              />
              <NumberField
                label="年間の勤務週数"
                value={weeks}
                onChange={setWeeks}
                unit="週"
                min={1}
                max={53}
                hint="長期休暇を除く場合は50週前後で入力してください。"
              />
              <div className="flex flex-col justify-end">
                <span className="label">この条件での年収</span>
                <p className="rounded-lg bg-canvas px-3 py-2 text-lg font-black text-navy">
                  {man(hourlyIncome, 1)}
                  <span className="ml-2 text-xs font-semibold text-muted">（{yen(hourlyIncome)}）</span>
                </p>
              </div>
            </>
          ) : (
            <div className="sm:col-span-2">
              <NumberField
                label="年収（額面）"
                value={annualIncome}
                onChange={setAnnualIncome}
                unit="円"
                min={0}
                max={30_000_000}
                step={10_000}
                hint="給与・賞与を合わせた額面の年収を入力してください。"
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

          <Segmented
            label="社会保険の加入"
            value={coverage}
            onChange={setCoverage}
            options={[
              { value: "dependent", label: "家族の扶養（被扶養者）" },
              { value: "insured", label: "勤務先で加入" },
            ]}
          />

          <Toggle
            label="配偶者控除の対象になる配偶者"
            checked={spouse}
            onChange={setSpouse}
            hint="配偶者の合計所得62万円（給与収入136万円）以下なら控除の対象です。"
          />

          <NumberField
            label="扶養親族の人数（一般）"
            value={dependents}
            onChange={setDependents}
            unit="人"
            min={0}
            max={5}
            hint="16歳以上19歳未満・23歳以上70歳未満の一般の扶養親族の人数です。"
          />
        </div>
      </div>

      <div className="border-t border-line bg-canvas px-5 py-5">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-line bg-white px-4 py-3">
            <p className="text-[11px] font-bold text-muted">年収（額面）</p>
            <p className="mt-0.5 text-xl font-black text-navy">{man(income, 1)}</p>
          </div>
          <div className="rounded-xl border border-line bg-white px-4 py-3">
            <p className="text-[11px] font-bold text-muted">手取り（年）</p>
            <p className="mt-0.5 text-xl font-black text-teal">{man(current.takeHome, 1)}</p>
            <p className="text-[11px] font-semibold text-muted">手取り率 {percent(current.takeHomeRate)}</p>
          </div>
          <div className="rounded-xl border border-line bg-white px-4 py-3">
            <p className="text-[11px] font-bold text-muted">手取り（月平均）</p>
            <p className="mt-0.5 text-xl font-black text-navy">{yen(current.takeHomeMonthly)}</p>
          </div>
          <div className="rounded-xl border border-line bg-white px-4 py-3">
            <p className="text-[11px] font-bold text-muted">社会保険料（本人負担）</p>
            <p className="mt-0.5 text-xl font-black text-navy">
              {insuredNow ? yen(current.socialDeduction) : "0円"}
            </p>
            <p className="text-[11px] font-semibold text-muted">{insuredNow ? "加入あり" : "被扶養者"}</p>
          </div>
        </div>

        <div className={`mt-4 rounded-xl border px-4 py-3 ${toneClass}`}>
          <p className="text-sm font-black text-navy">{diagnosis.title}</p>
          <p className="mt-1 text-xs leading-relaxed text-ink/80">{diagnosis.body}</p>
          {breakEven && hoursForBreakEven && inputMode === "hourly" && coverage === "dependent" ? (
            <p className="mt-2 text-xs font-semibold text-navy">
              時給{yen(hourlyWage)}・年{weeks}週なら、週{hoursForBreakEven}時間で年収約
              {man(hoursForBreakEven * hourlyWage * weeks, 0)}。ここまで働くと損益分岐点を超えます。
            </p>
          ) : null}
        </div>

        <div className="mt-5 rounded-xl border border-line bg-white p-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-sm font-black text-navy">年収と手取りの推移</h3>
            <p className="text-[11px] text-muted">縦軸: 手取り / 横軸: 年収</p>
          </div>
          <TakeHomeCurve
            curve={analysis.curve}
            breakEvenIncome={coverage === "insured" ? null : breakEven}
            highlightIncome={income}
          />
        </div>

        <div className="mt-5 overflow-x-auto rounded-xl border border-line bg-white">
          <table className="w-full min-w-[640px] text-left text-sm">
            <caption className="sr-only">年収の壁ごとの社会保険料・税金・手取りの比較</caption>
            <thead>
              <tr className="border-b border-line bg-canvas text-[11px] uppercase tracking-wide text-muted">
                <th scope="col" className="px-3 py-2 font-bold">年収</th>
                <th scope="col" className="px-3 py-2 font-bold">社会保険</th>
                <th scope="col" className="px-3 py-2 font-bold text-right">社会保険料</th>
                <th scope="col" className="px-3 py-2 font-bold text-right">税金（年）</th>
                <th scope="col" className="px-3 py-2 font-bold text-right">手取り（年）</th>
                <th scope="col" className="px-3 py-2 font-bold text-right">手取り（月）</th>
                <th scope="col" className="px-3 py-2 font-bold text-right">130万との差</th>
              </tr>
            </thead>
            <tbody>
              {analysis.rows.map((row) => {
                const same = Math.abs(row.income - income) < 5_000;
                return (
                  <tr
                    key={row.income}
                    className={`border-b border-line last:border-0 ${same ? "bg-teal-soft/60" : ""}`}
                  >
                    <th scope="row" className="px-3 py-2 font-black text-navy">
                      {man(row.income, 0)}
                      {same ? <span className="ml-1 chip bg-teal text-white">いま</span> : null}
                    </th>
                    <td className="px-3 py-2 text-xs font-semibold text-muted">{row.insured ? "加入" : "扶養内"}</td>
                    <td className="px-3 py-2 text-right tabular-nums">{yen(row.social)}</td>
                    <td className="px-3 py-2 text-right tabular-nums">{yen(row.tax)}</td>
                    <td className="px-3 py-2 text-right font-bold tabular-nums text-teal">{yen(row.takeHome)}</td>
                    <td className="px-3 py-2 text-right tabular-nums text-muted">{yen(row.takeHome / 12)}</td>
                    <td
                      className={`px-3 py-2 text-right font-bold tabular-nums ${
                        row.diffVs130 < 0 ? "text-vermilion" : "text-ink/70"
                      }`}
                    >
                      {signedYen(row.diffVs130)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-line bg-white px-4 py-3">
            <p className="text-[11px] font-bold text-muted">
              {coverage === "insured" ? "年収130万円の手取り" : "扶養内130万円の手取り"}
            </p>
            <p className="mt-0.5 text-lg font-black text-navy">{man(analysis.dependentTakeHome, 1)}</p>
          </div>
          <div className="rounded-xl border border-line bg-white px-4 py-3">
            <p className="text-[11px] font-bold text-muted">
              {coverage === "insured" ? "130万円前後の手取り変化" : "130万円を超えた瞬間の手取り変化"}
            </p>
            <p className={`mt-0.5 text-lg font-black ${dropAt130 < 0 ? "text-vermilion" : "text-teal"}`}>
              {signedYen(dropAt130)}
            </p>
          </div>
          <div className="rounded-xl border border-line bg-white px-4 py-3">
            <p className="text-[11px] font-bold text-muted">損益分岐点（扶養内を追い越す年収）</p>
            <p className="mt-0.5 text-lg font-black text-navy">{breakEven ? man(breakEven, 0) : "—"}</p>
          </div>
        </div>

        <p className="mt-4 text-[11px] leading-relaxed text-muted">
          ※ 扶養内（被扶養者）は社会保険料0円、130万円超は勤務先の健康保険・厚生年金・雇用保険に加入する前提で試算しています。家族の健康保険の被扶養者でいられるのは年収130万円（60歳以上・障害者は180万円）までです。住民税の均等割は東京23区の例（5,000円）で計算しています。
        </p>
      </div>
    </section>
  );
}
