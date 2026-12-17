export const SITE_NAME = "テドリナビ";
export const SITE_NAME_EN = "tedori-navi";
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://tedori-navi-brown.vercel.app").replace(
  /\/$/,
  "",
);
export const SITE_TITLE = "テドリナビ｜2026年 手取り・年収の壁・副業税金シミュレーター";
export const SITE_DESCRIPTION =
  "2026年（令和8年）税制改正に対応。年収の壁（178万円・130万円）の損益分岐、給料の手取り、副業の確定申告（20万円ルール）、ふるさと納税の上限まで、日本の税金と社会保険料をまとめて試算できる無料シミュレーターです。";
export const CONTACT_EMAIL = "rladnwls7619@gmail.com";
export const ADSENSE_CLIENT = "ca-pub-4403933447678778";

export const NAV_ITEMS = [
  { href: "/", label: "年収の壁", description: "損益分岐シミュレーター" },
  { href: "/tedori", label: "手取り計算", description: "給料・賞与の手取り" },
  { href: "/fukugyo", label: "副業の税金", description: "20万円ルール判定" },
  { href: "/setsuzei", label: "節税", description: "ふるさと納税・医療費控除" },
] as const;

/** 一次資料リンク（各ページの出典表示に使用） */
export const SOURCES = [
  {
    label: "国税庁「令和8年4月 源泉所得税の改正のあらまし」",
    href: "https://www.nta.go.jp/publication/pamph/gensen/2026kaisei.pdf",
  },
  {
    label: "国税庁「令和8年度税制改正（所得税の基礎控除の引上げ等関係）Q&A」",
    href: "https://www.nta.go.jp/users/gensen/2026kiso/pdf/0026005-024.pdf",
  },
  {
    label: "財務省「令和8年度税制改正について」",
    href: "https://www.mof.go.jp/tax_policy/tax_reform/outline/fy2026/explanation/PDF/p0003-0010.pdf",
  },
  {
    label: "総務省「個人住民税の基礎控除等について」（令和8年5月29日）",
    href: "https://www.soumu.go.jp/main_content/001075462.pdf",
  },
  {
    label: "国税庁「所得税の税率」",
    href: "https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/2260.htm",
  },
  {
    label: "厚生労働省「社会保険の適用拡大」",
    href: "https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000159370.html",
  },
  {
    label: "全国健康保険協会「令和8年度の協会けんぽの保険料率」（東京支部 9.85%・介護1.62%）",
    href: "https://www.kyoukaikenpo.or.jp/about/business/insurance_rate/rate_prefectures/r08/index.html",
  },
  {
    label: "厚生労働省「令和8年度 雇用保険料率のご案内」（一般の事業・労働者負担0.5%）",
    href: "https://www.mhlw.go.jp/content/001692566.pdf",
  },
  {
    label: "こども家庭庁「子ども・子育て支援金制度」",
    href: "https://www.cfa.go.jp/policies/kodomokosodateshienkin",
  },
  {
    label: "総務省「ふるさと納税ポータルサイト」",
    href: "https://www.soumu.go.jp/main_sosiki/jichi_zeisei/czaisei/czaisei_seido/furusato/",
  },
] as const;
