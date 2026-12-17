import {
  analyzeWalls,
  calcMedicalDeduction,
  calcSideJob,
  calcTakeHome,
  furusatoLimit,
  salaryIncomeDeduction,
} from "../lib/tax.ts";

const cases: Array<[string, number, { age: number; insured: boolean; dependents: number; spouse: boolean }]> = [
  ["178万・非加入", 1_780_000, { age: 35, insured: false, dependents: 0, spouse: false }],
  ["178万・加入", 1_780_000, { age: 35, insured: true, dependents: 0, spouse: false }],
  ["130万・被扶養", 1_300_000, { age: 35, insured: false, dependents: 0, spouse: false }],
  ["131万・加入", 1_310_000, { age: 35, insured: true, dependents: 0, spouse: false }],
  ["300万・加入", 3_000_000, { age: 35, insured: true, dependents: 0, spouse: false }],
  ["500万・加入", 5_000_000, { age: 35, insured: true, dependents: 0, spouse: false }],
  ["500万・加入・45歳", 5_000_000, { age: 45, insured: true, dependents: 0, spouse: false }],
  ["700万・加入", 7_000_000, { age: 35, insured: true, dependents: 0, spouse: false }],
  ["1,000万・加入", 10_000_000, { age: 35, insured: true, dependents: 0, spouse: false }],
];

for (const [label, income, options] of cases) {
  const r = calcTakeHome(income, options);
  console.log(
    `${label.padEnd(16)} 給与所得=${Math.round(r.salaryProfit / 10000)}万 (控除${Math.round(
      r.salaryIncomeDeduction / 10000,
    )}万) 社保=${Math.round(r.socialDeduction / 10000)}万 税=${Math.round(
      r.taxTotal / 10000,
    )}万(率${(r.incomeTaxRate * 100).toFixed(0)}%) 手取り=${Math.round(r.takeHome / 10000)}万 (${
      (r.takeHomeRate * 100).toFixed(1)
    }%) 月${Math.round(r.takeHomeMonthly / 1000) / 10}万`,
  );
}

console.log("\n=== 178万円の壁の確認（所得税） ===");
for (const income of [1_770_000, 1_780_000, 1_790_000]) {
  const r = calcTakeHome(income, { age: 35, insured: false });
  console.log(income, "課税所得", r.taxableIncome, "所得税", r.incomeTaxTotal, "住民税", r.residentTaxTotal);
}

console.log("\n=== 130万円の壁 ===");
const walls = analyzeWalls({ age: 35, insured: false, dependents: 0, spouse: false });
console.log("扶養内130万の手取り", Math.round(walls.dependentTakeHome));
console.log("130万直後の差", Math.round(walls.dropAt130));
console.log("損益分岐", walls.breakEvenIncome, walls.breakEvenTakeHome && Math.round(walls.breakEvenTakeHome));
for (const row of walls.rows) {
  console.log(
    row.income,
    row.insured ? "加入" : "扶養内",
    "社保", Math.round(row.social),
    "税", Math.round(row.tax),
    "手取り", Math.round(row.takeHome),
    "差", Math.round(row.diffVs130),
  );
}

console.log("\n=== 給与所得控除の境界 ===");
for (const income of [740_000, 741_000, 1_000_000, 1_900_000, 2_199_999, 2_200_000, 3_600_000, 6_600_000, 8_500_000]) {
  console.log(income, salaryIncomeDeduction(income), income - salaryIncomeDeduction(income));
}

console.log("\n=== 副業（本業500万・副業売上60万・経費10万） ===");
const side = calcSideJob({
  salary: 5_000_000,
  revenue: 600_000,
  expenses: 100_000,
  age: 35,
  insured: true,
  dependents: 0,
  spouse: false,
});
console.log(side);

console.log("\n=== ふるさと納税（年収600万） ===");
const r600 = calcTakeHome(6_000_000, { age: 35, insured: true });
console.log("住民税所得割", r600.residentIncomeRate, "上限", furusatoLimit(r600));

console.log("\n=== 医療費 ===");
console.log(calcMedicalDeduction({ medicalExpenses: 300_000, reimbursement: 0, selfMedicationExpenses: 60_000, taxableIncome: 2_000_000 }));
