import { analyzeWalls, calcMedicalDeduction, calcSideJob, calcTakeHome, furusatoLimit } from "../lib/tax.ts";

const incomes = [0, 1, 690_000, 740_000, 1_000_000, 1_300_001, 2_200_000, 2_200_001, 8_500_000, 20_000_000, 60_000_000];
for (const income of incomes) {
  for (const insured of [true, false]) {
    const r = calcTakeHome(income, { age: 50, insured, dependents: 3, spouse: true });
    if (!Number.isFinite(r.takeHome) || r.takeHome < 0 || Number.isNaN(r.takeHomeRate)) {
      console.log("BAD", income, insured, r);
    }
  }
}

const walls = analyzeWalls({ age: 35, insured: false, dependents: 0, spouse: false });
const bad = walls.curve.filter((p) => !Number.isFinite(p.insured) || (p.dependent !== null && !Number.isFinite(p.dependent)));
console.log("curve points", walls.curve.length, "bad", bad.length);

const side = calcSideJob({ salary: 0, revenue: 0, expenses: 0, age: 35, insured: false, dependents: 0, spouse: false });
console.log("side zero:", side.sideProfit, side.additionalTax, side.netGain, side.needsTaxReturn);

const med = calcMedicalDeduction({ medicalExpenses: 0, reimbursement: 0, selfMedicationExpenses: 0, taxableIncome: 0 });
console.log("medical zero:", med.medicalDeduction, med.selfMedicationDeduction, med.better);

const zero = calcTakeHome(0, { age: 35, insured: true });
console.log("furusato on zero income:", furusatoLimit(zero));

// 高所得者の妥当性
const high = calcTakeHome(20_000_000, { age: 35, insured: true });
console.log(
  "2000万: 給与所得",
  Math.round(high.salaryProfit),
  "社保",
  Math.round(high.socialDeduction),
  "税",
  Math.round(high.taxTotal),
  "手取り",
  Math.round(high.takeHome),
  (high.takeHomeRate * 100).toFixed(1) + "%",
);

// 扶養内の境界の連続性（129万9千 vs 130万）
for (const income of [1_299_000, 1_300_000, 1_301_000]) {
  const r = calcTakeHome(income, { age: 35, insured: income > 1_300_000 });
  console.log(income, "手取り", Math.round(r.takeHome), "社保", Math.round(r.socialDeduction), "税", Math.round(r.taxTotal));
}
