/**
 * tedori-navi 計算エンジン
 * ------------------------------------------------------------
 * 2026年（令和8年）分の所得税・個人住民税・社会保険料の「概算」ロジック。
 * 令和8年度税制改正（令和8年12月1日施行）に対応。
 *
 * 出典（実装時に確認した一次資料）
 *  - 国税庁「令和8年4月 源泉所得税の改正のあらまし」
 *    https://www.nta.go.jp/publication/pamph/gensen/2026kaisei.pdf
 *  - 国税庁「令和8年度税制改正（所得税の基礎控除の引上げ等関係）Q&A」
 *    https://www.nta.go.jp/users/gensen/2026kiso/pdf/0026005-024.pdf
 *  - 財務省「令和8年度税制改正について」
 *    https://www.mof.go.jp/tax_policy/tax_reform/outline/fy2026/explanation/PDF/p0003-0010.pdf
 *  - 総務省「個人住民税の基礎控除等について」（令和8年5月29日）
 *    https://www.soumu.go.jp/main_content/001075462.pdf
 *
 * 令和8年分の要点
 *  - 基礎控除（所得税）: 合計所得489万円以下 104万円（本則62万円＋特例42万円）
 *                        489万円超655万円以下 67万円 / 655万円超2,350万円以下 62万円
 *  - 給与所得控除の最低保障額: 74万円（〜収入190万円）
 *    収入190万円超220万円以下は特例で「給与所得＝収入－74万円」
 *  - したがって所得税の課税最低限（いわゆる「178万円の壁」）= 74万円 + 104万円 = 178万円
 *  - 扶養親族等の所得要件: 58万円 → 62万円（給与収入ベース 123万円 → 136万円）
 *  - 個人住民税の基礎控除は改正なし（最高43万円）、給与所得控除のみ所得税と同様（74万円）
 *    → 住民税の非課税ライン（単身）は 117万円
 */

/** 社会保険料率（協会けんぽ 東京支部・令和8年度の概算。労使合計と本人負担） */
export const SOCIAL_INSURANCE_RATES = {
  /** 健康保険料率（協会けんぽ東京支部・令和8年度 労使合計 9.85% → 本人 4.925%） */
  health: 0.0985,
  /** 子ども・子育て支援金率（全国一律・令和8年4月分から 0.23% → 本人 0.115%） */
  childcare: 0.0023,
  /** 介護保険料率（40〜64歳・全国一律 労使合計 1.62% → 本人 0.81%） */
  nursing: 0.0162,
  /** 厚生年金保険料率（18.3% → 本人 9.15%） */
  pension: 0.183,
  /** 雇用保険料率（一般の事業・令和8年度 本人負担 0.5%） */
  employment: 0.005,
} as const;

/** 標準報酬月額の上限（健康保険 139万円・厚生年金 65万円） */
export const SOCIAL_INSURANCE_CAPS = {
  healthMonthly: 1_390_000,
  pensionMonthly: 650_000,
} as const;

/** 住民税の均等割（東京23区の例: 都1,500円＋区3,500円） */
export const RESIDENT_TAX_PER_CAPITA = 5_000;

/** 給与収入（額面）→ 給与所得控除額（令和8・9年分） */
export function salaryIncomeDeduction(income: number): number {
  if (income <= 0) return 0;
  // 収入74万1,000円未満は給与所得なし（控除額＝収入額として扱う）
  if (income < 741_000) return income;
  // 最低保障額 74万円（〜190万円）。190万円超220万円以下も特例で実質74万円控除
  if (income < 2_200_000) return 740_000;
  if (income <= 3_600_000) return income * 0.3 + 80_000;
  if (income <= 6_600_000) return income * 0.2 + 440_000;
  if (income <= 8_500_000) return income * 0.1 + 1_100_000;
  return 1_950_000;
}

/** 給与収入 → 給与所得 */
export function salaryIncome(income: number): number {
  return Math.max(0, income - salaryIncomeDeduction(income));
}

/** 基礎控除（所得税・令和8年分） */
export function basicDeductionIncomeTax(totalIncome: number): number {
  if (totalIncome <= 4_890_000) return 1_040_000;
  if (totalIncome <= 6_550_000) return 670_000;
  if (totalIncome <= 23_500_000) return 620_000;
  if (totalIncome <= 24_000_000) return 480_000;
  if (totalIncome <= 24_500_000) return 320_000;
  if (totalIncome <= 25_000_000) return 160_000;
  return 0;
}

/** 基礎控除（個人住民税・令和9年度分＝令和8年分所得） */
export function basicDeductionResidentTax(totalIncome: number): number {
  if (totalIncome <= 24_000_000) return 430_000;
  if (totalIncome <= 24_500_000) return 290_000;
  if (totalIncome <= 25_000_000) return 150_000;
  return 0;
}

/** 配偶者控除（所得税38万円・住民税33万円。配偶者の合計所得62万円以下） */
export const SPOUSE_DEDUCTION = { incomeTax: 380_000, residentTax: 330_000 } as const;
/** 扶養控除（一般・所得税38万円・住民税33万円） */
export const DEPENDENT_DEDUCTION = { incomeTax: 380_000, residentTax: 330_000 } as const;

/** 所得税の速算表（令和8年分） */
export const INCOME_TAX_BRACKETS = [
  { upTo: 1_950_000, rate: 0.05, deduction: 0 },
  { upTo: 3_300_000, rate: 0.1, deduction: 97_500 },
  { upTo: 6_950_000, rate: 0.2, deduction: 427_500 },
  { upTo: 9_000_000, rate: 0.23, deduction: 636_000 },
  { upTo: 18_000_000, rate: 0.33, deduction: 1_536_000 },
  { upTo: 40_000_000, rate: 0.4, deduction: 2_796_000 },
  { upTo: Number.POSITIVE_INFINITY, rate: 0.45, deduction: 4_796_000 },
] as const;

export function incomeTaxBracket(taxableIncome: number) {
  return (
    INCOME_TAX_BRACKETS.find((b) => taxableIncome <= b.upTo) ??
    INCOME_TAX_BRACKETS[INCOME_TAX_BRACKETS.length - 1]
  );
}

/** 課税所得から所得税の限界税率を返す（ふるさと納税の上限計算などに使用） */
export function marginalIncomeTaxRate(taxableIncome: number): number {
  return incomeTaxBracket(taxableIncome).rate;
}

export type SocialInsurance = {
  health: number;
  childcare: number;
  nursing: number;
  pension: number;
  employment: number;
  total: number;
  /** 本人負担率の合計（概算） */
  rate: number;
};

/** 社会保険料（本人負担分）の概算 */
export function socialInsurance(annualIncome: number, age: number): SocialInsurance {
  if (annualIncome <= 0) {
    return { health: 0, childcare: 0, nursing: 0, pension: 0, employment: 0, total: 0, rate: 0 };
  }
  const healthBase = Math.min(annualIncome, SOCIAL_INSURANCE_CAPS.healthMonthly * 12);
  const pensionBase = Math.min(annualIncome, SOCIAL_INSURANCE_CAPS.pensionMonthly * 12);
  const withNursing = age >= 40 && age < 65;

  const health = Math.floor((healthBase * SOCIAL_INSURANCE_RATES.health) / 2);
  const childcare = Math.floor((healthBase * SOCIAL_INSURANCE_RATES.childcare) / 2);
  const nursing = withNursing ? Math.floor((healthBase * SOCIAL_INSURANCE_RATES.nursing) / 2) : 0;
  const pension = Math.floor((pensionBase * SOCIAL_INSURANCE_RATES.pension) / 2);
  const employment = Math.floor(annualIncome * SOCIAL_INSURANCE_RATES.employment);

  return {
    health,
    childcare,
    nursing,
    pension,
    employment,
    total: health + childcare + nursing + pension + employment,
    rate:
      (health + childcare + nursing) / healthBase +
      pension / pensionBase +
      SOCIAL_INSURANCE_RATES.employment,
  };
}

export type CalcOptions = {
  /** 年齢（介護保険の判定に使用） */
  age: number;
  /** 扶養親族（一般）の人数 */
  dependents?: number;
  /** 配偶者控除の対象となる配偶者がいるか */
  spouse?: boolean;
  /** 社会保険に加入しているか（被扶養者なら false） */
  insured?: boolean;
  /** 給与以外の所得（副業の所得など） */
  otherIncome?: number;
};

export type TakeHomeResult = {
  /** 額面（給与収入＋その他所得） */
  grossIncome: number;
  salary: number;
  otherIncome: number;
  salaryIncomeDeduction: number;
  salaryProfit: number;
  totalIncome: number;
  basicDeduction: number;
  spouseDeduction: number;
  dependentDeduction: number;
  social: SocialInsurance;
  socialDeduction: number;
  incomeTaxBase: number;
  taxableIncome: number;
  incomeTaxRate: number;
  incomeTax: number;
  reconstructionTax: number;
  incomeTaxTotal: number;
  residentBasicDeduction: number;
  residentTaxableIncome: number;
  residentIncomeRate: number;
  residentAdjustment: number;
  residentTax: number;
  residentPerCapita: number;
  residentTaxTotal: number;
  taxTotal: number;
  deductionTotal: number;
  takeHome: number;
  takeHomeMonthly: number;
  takeHomeRate: number;
};

/** 年収（給与収入）と条件から手取りの内訳を計算する */
export function calcTakeHome(salary: number, options: CalcOptions): TakeHomeResult {
  const dependents = Math.max(0, options.dependents ?? 0);
  const otherIncome = Math.max(0, options.otherIncome ?? 0);
  const grossIncome = salary + otherIncome;

  const deduction = salaryIncomeDeduction(salary);
  const salaryProfit = Math.max(0, salary - deduction);
  const totalIncome = salaryProfit + otherIncome;

  const social = options.insured === false ? socialInsurance(0, options.age) : socialInsurance(grossIncome, options.age);
  const socialDeduction = social.total;

  const basicDeduction = basicDeductionIncomeTax(totalIncome);
  const spouseDeduction = options.spouse ? SPOUSE_DEDUCTION.incomeTax : 0;
  const dependentDeduction = dependents * DEPENDENT_DEDUCTION.incomeTax;

  const incomeTaxBase = Math.max(
    0,
    totalIncome - basicDeduction - spouseDeduction - dependentDeduction - socialDeduction,
  );
  // 課税所得は1,000円未満切捨て
  const taxableIncome = Math.floor(incomeTaxBase / 1_000) * 1_000;

  const bracket = incomeTaxBracket(taxableIncome);
  const baseTax = Math.max(0, taxableIncome * bracket.rate - bracket.deduction);
  // 所得税は100円未満切捨て、復興特別所得税は基準所得税額の2.1%
  const incomeTax = Math.floor(baseTax / 100) * 100;
  const reconstructionTax = Math.floor(baseTax * 0.021);
  const incomeTaxTotal = incomeTax + reconstructionTax;

  const residentBasicDeduction = basicDeductionResidentTax(totalIncome);
  const residentSpouse = options.spouse ? SPOUSE_DEDUCTION.residentTax : 0;
  const residentDependents = dependents * DEPENDENT_DEDUCTION.residentTax;
  const residentTaxableIncome =
    Math.floor(
      Math.max(0, totalIncome - residentBasicDeduction - residentSpouse - residentDependents - socialDeduction) /
        1_000,
    ) * 1_000;

  const residentIncomeRateGross = residentTaxableIncome * 0.1;

  // 調整控除（所得税と住民税の人的控除差 5%）
  const humanDeductionGap =
    basicDeduction -
    residentBasicDeduction +
    (options.spouse ? SPOUSE_DEDUCTION.incomeTax - SPOUSE_DEDUCTION.residentTax : 0) +
    dependents * (DEPENDENT_DEDUCTION.incomeTax - DEPENDENT_DEDUCTION.residentTax);
  const residentAdjustment =
    residentTaxableIncome <= 2_000_000
      ? Math.floor(Math.min(humanDeductionGap, residentTaxableIncome) * 0.05)
      : Math.floor(Math.max(0, humanDeductionGap - (residentTaxableIncome - 2_000_000)) * 0.05);

  const residentIncomeRate = Math.max(0, Math.floor(residentIncomeRateGross) - residentAdjustment);
  const residentPerCapita = residentTaxableIncome > 0 ? RESIDENT_TAX_PER_CAPITA : 0;
  const residentTaxTotal = residentIncomeRate + residentPerCapita;

  const taxTotal = incomeTaxTotal + residentTaxTotal;
  const deductionTotal = socialDeduction + taxTotal;
  const takeHome = Math.max(0, grossIncome - deductionTotal);

  return {
    grossIncome,
    salary,
    otherIncome,
    salaryIncomeDeduction: deduction,
    salaryProfit,
    totalIncome,
    basicDeduction,
    spouseDeduction,
    dependentDeduction,
    social,
    socialDeduction,
    incomeTaxBase,
    taxableIncome,
    incomeTaxRate: bracket.rate,
    incomeTax,
    reconstructionTax,
    incomeTaxTotal,
    residentBasicDeduction,
    residentTaxableIncome,
    residentIncomeRate,
    residentAdjustment,
    residentTax: residentIncomeRate,
    residentPerCapita,
    residentTaxTotal,
    taxTotal,
    deductionTotal,
    takeHome,
    takeHomeMonthly: takeHome / 12,
    takeHomeRate: grossIncome > 0 ? takeHome / grossIncome : 0,
  };
}

/* ------------------------------------------------------------------
 * 年収の壁
 * ------------------------------------------------------------------ */

/** 健康保険の被扶養者でいられる年収の上限（130万円の壁） */
export const DEPENDENT_COVERAGE_LIMIT = 1_300_000;

/** 令和8年分 扶養親族等の所得要件62万円を給与収入に換算した額（136万円の壁） */
export const DEPENDENCY_INCOME_LIMIT = 1_360_000;

/** 所得税の課税最低限（178万円の壁）＝ 給与所得控除74万円 ＋ 基礎控除104万円 */
export const TAXABLE_FLOOR = 1_780_000;

/** 社会保険の適用拡大で意識される年収（106万円の壁） */
export const INSURANCE_EXPANSION_LIMIT = 1_060_000;

/** 住民税の非課税ライン（単身・給与のみ）＝ 給与所得控除74万円 ＋ 基礎控除43万円 */
export const RESIDENT_TAX_FREE_LINE = 1_170_000;

export const WALLS = [
  {
    key: "103",
    income: 1_030_000,
    title: "103万円の壁",
    short: "旧・所得税の壁",
    description:
      "2026年（令和8年）分から、扶養親族等の所得要件が58万円から62万円に上がり、給与収入ベースでは136万円に移動しました。103万円という金額自体は、もう税の壁としては働きません。",
  },
  {
    key: "106",
    income: 1_060_000,
    title: "106万円の壁",
    short: "社会保険の適用拡大",
    description:
      "従業員51人以上の勤務先で週20時間以上働く場合、年収106万円前後から社会保険に加入します。2026年10月からは「月額賃金8.8万円以上」の要件が撤廃され、週20時間以上なら加入対象になりやすくなりました。",
  },
  {
    key: "117",
    income: 1_170_000,
    title: "117万円の壁",
    short: "住民税の非課税ライン",
    description:
      "給与所得控除74万円＋住民税の基礎控除43万円。ここを超えると住民税（所得割・均等割）がかかり始めます。自治体独自の非課税限度額があるため地域差があります。",
  },
  {
    key: "130",
    income: 1_300_000,
    title: "130万円の壁",
    short: "健康保険の被扶養者",
    description:
      "年収130万円（60歳以上・障害者は180万円）を超えると、家族の健康保険の被扶養者から外れ、自分で社会保険料を払います。手取りが一度大きく下がる、いちばん痛い壁です。",
  },
  {
    key: "136",
    income: 1_360_000,
    title: "136万円の壁",
    short: "税の扶養（令和8年分〜）",
    description:
      "配偶者控除・扶養控除の所得要件62万円を給与収入に換算した金額。ここを超えると扶養している側の控除が減り、世帯の税負担が増えます。旧「103万円の壁」の後継です。",
  },
  {
    key: "160",
    income: 1_600_000,
    title: "160万円の壁",
    short: "働き損の出口",
    description:
      "130万円を超えて社会保険料を払い始めると、しばらくは「働くほど手取りが減る」帯に入ります。その帯を抜けて扶養内の手取りを追い越すのがおよそ160万円前後。時給や条件で変わります。",
  },
  {
    key: "178",
    income: 1_780_000,
    title: "178万円の壁",
    short: "所得税の課税最低限",
    description:
      "給与所得控除74万円と基礎控除104万円の合計。2026年分から所得税がかかり始める水準が178万円になりました。ここは段差ではなく、超えた分に少しずつ課税されるなだらかな坂です。",
  },
] as const;

export type WallRow = {
  income: number;
  insured: boolean;
  social: number;
  tax: number;
  takeHome: number;
  /** 扶養内（130万円）の手取りとの差 */
  diffVs130: number;
  monthly: number;
};

export type WallOptions = CalcOptions & {
  /** 年収に関係なく勤務先の社会保険に加入している前提にする */
  alwaysInsured?: boolean;
};

/** 指定年収の手取りを「130万円超なら社会保険加入」モデルで計算する */
export function calcWall(income: number, options: WallOptions): WallRow {
  const insured = options.alwaysInsured ? true : income > DEPENDENT_COVERAGE_LIMIT;
  const result = calcTakeHome(income, { ...options, insured });
  return {
    income,
    insured,
    social: result.socialDeduction,
    tax: result.taxTotal,
    takeHome: result.takeHome,
    diffVs130: 0,
    monthly: result.takeHome / 12,
  };
}

export type WallAnalysis = {
  rows: WallRow[];
  /** 扶養内130万円の手取り */
  dependentTakeHome: number;
  /** 130万円の直前と直後の手取り差（マイナスなら損） */
  dropAt130: number;
  /** 扶養内130万円の手取りを追い越す年収（損益分岐点） */
  breakEvenIncome: number | null;
  /** 損益分岐点での手取り */
  breakEvenTakeHome: number | null;
  curve: { income: number; dependent: number | null; insured: number }[];
};

/** 壁の比較と損益分岐点をまとめて計算する */
export function analyzeWalls(options: WallOptions): WallAnalysis {
  const dependentResult = calcTakeHome(DEPENDENT_COVERAGE_LIMIT, {
    ...options,
    insured: options.alwaysInsured ? true : false,
  });
  const dependentTakeHome = dependentResult.takeHome;

  const insuredAt130 = calcTakeHome(DEPENDENT_COVERAGE_LIMIT + 1_000, { ...options, insured: true });
  const dropAt130 = insuredAt130.takeHome - dependentTakeHome;

  const wallIncomes = [...new Set([1_030_000, 1_300_000, 1_360_000, 1_600_000, 1_780_000, 2_000_000])];
  const rows: WallRow[] = wallIncomes
    .map((income) => {
      const row = calcWall(income, options);
      return { ...row, diffVs130: row.takeHome - dependentTakeHome };
    })
    .sort((a, b) => a.income - b.income);

  // 損益分岐点: 130万円超〜300万円を1,000円刻みで探す
  let breakEvenIncome: number | null = null;
  let breakEvenTakeHome: number | null = null;
  for (let income = DEPENDENT_COVERAGE_LIMIT + 10_000; income <= 4_000_000; income += 10_000) {
    const result = calcTakeHome(income, { ...options, insured: true });
    if (result.takeHome >= dependentTakeHome) {
      breakEvenIncome = income;
      breakEvenTakeHome = result.takeHome;
      break;
    }
  }

  const curve: { income: number; dependent: number | null; insured: number }[] = [];
  for (let income = 800_000; income <= 2_600_000; income += 20_000) {
    const insured = calcTakeHome(income, { ...options, insured: true });
    const dependent =
      !options.alwaysInsured && income <= DEPENDENT_COVERAGE_LIMIT
        ? calcTakeHome(income, { ...options, insured: false }).takeHome
        : null;
    curve.push({ income, dependent, insured: insured.takeHome });
  }

  return {
    rows,
    dependentTakeHome,
    dropAt130,
    breakEvenIncome,
    breakEvenTakeHome,
    curve,
  };
}

/* ------------------------------------------------------------------
 * ふるさと納税
 * ------------------------------------------------------------------ */

/**
 * ふるさと納税の自己負担2,000円で済む寄附上限額（概算）
 * 上限 ＝ 住民税所得割額 × 20% ÷ (90% − 所得税の限界税率 × 1.021) + 2,000円
 */
export function furusatoLimit(result: TakeHomeResult, residentTaxCredit = 0): number {
  const incomeRate = Math.max(0, result.residentIncomeRate - Math.min(residentTaxCredit, 136_500));
  if (incomeRate <= 0) return 0;
  const rate = marginalIncomeTaxRate(result.taxableIncome) * 1.021;
  const denominator = 0.9 - rate;
  if (denominator <= 0) return 0;
  const limit = (incomeRate * 0.2) / denominator + 2_000;
  return Math.floor(limit / 1_000) * 1_000;
}

/* ------------------------------------------------------------------
 * 医療費控除・セルフメディケーション税制
 * ------------------------------------------------------------------ */

export type MedicalDeduction = {
  /** 医療費控除の控除額 */
  medicalDeduction: number;
  /** セルフメディケーション税制の控除額 */
  selfMedicationDeduction: number;
  /** 医療費控除の節税額（所得税＋住民税） */
  medicalTaxSaving: number;
  selfMedicationTaxSaving: number;
  better: "medical" | "self" | "none";
  /** セルフメディケーションの対象購入額の上限（88,000円）に達しているか */
  selfMedicationCapped: boolean;
};

export function calcMedicalDeduction(params: {
  medicalExpenses: number;
  reimbursement: number;
  selfMedicationExpenses: number;
  taxableIncome: number;
}): MedicalDeduction {
  const rate = marginalIncomeTaxRate(params.taxableIncome) * 1.021 + 0.1;

  const netMedical = Math.max(0, params.medicalExpenses - params.reimbursement);
  const threshold = Math.max(100_000, params.taxableIncome * 0.05);
  const medicalDeduction = Math.max(0, netMedical - threshold);

  const selfMedicationBase = Math.max(0, params.selfMedicationExpenses - 12_000);
  const selfMedicationDeduction = Math.min(selfMedicationBase, 88_000);

  const medicalTaxSaving = Math.floor(medicalDeduction * rate);
  const selfMedicationTaxSaving = Math.floor(selfMedicationDeduction * rate);

  let better: MedicalDeduction["better"] = "none";
  if (medicalTaxSaving > 0 || selfMedicationTaxSaving > 0) {
    better = selfMedicationTaxSaving > medicalTaxSaving ? "self" : "medical";
  }

  return {
    medicalDeduction,
    selfMedicationDeduction,
    medicalTaxSaving,
    selfMedicationTaxSaving,
    better,
    selfMedicationCapped: selfMedicationBase >= 88_000,
  };
}

/* ------------------------------------------------------------------
 * 副業（20万円ルール）
 * ------------------------------------------------------------------ */

/** 副業所得が確定申告を要する水準か（20万円ルール） */
export const SIDE_JOB_REPORTING_THRESHOLD = 200_000;

export type SideJobResult = {
  sideIncome: number;
  sideProfit: number;
  needsTaxReturn: boolean;
  needsResidentTaxReport: boolean;
  additionalIncomeTax: number;
  additionalResidentTax: number;
  additionalTax: number;
  netGain: number;
  effectiveRate: number;
  withSideJob: TakeHomeResult;
  withoutSideJob: TakeHomeResult;
};

export function calcSideJob(params: {
  salary: number;
  revenue: number;
  expenses: number;
  age: number;
  insured: boolean;
  dependents: number;
  spouse: boolean;
  blueReturn?: boolean;
}): SideJobResult {
  const sideIncome = Math.max(0, params.revenue - params.expenses);
  const blueDeduction = params.blueReturn ? Math.min(650_000, Math.max(0, sideIncome)) : 0;
  const sideProfit = Math.max(0, sideIncome - blueDeduction);

  const base: CalcOptions = {
    age: params.age,
    insured: params.insured,
    dependents: params.dependents,
    spouse: params.spouse,
  };

  const without = calcTakeHome(params.salary, base);
  const withSide = calcTakeHome(params.salary, { ...base, otherIncome: sideProfit });

  const additionalIncomeTax = withSide.incomeTaxTotal - without.incomeTaxTotal;
  const additionalResidentTax = withSide.residentTaxTotal - without.residentTaxTotal;
  const additionalTax = additionalIncomeTax + additionalResidentTax;

  return {
    sideIncome,
    sideProfit,
    needsTaxReturn: sideProfit > SIDE_JOB_REPORTING_THRESHOLD,
    needsResidentTaxReport: sideProfit > 0,
    additionalIncomeTax,
    additionalResidentTax,
    additionalTax,
    netGain: sideProfit - additionalTax,
    effectiveRate: sideProfit > 0 ? additionalTax / sideProfit : 0,
    withSideJob: withSide,
    withoutSideJob: without,
  };
}
