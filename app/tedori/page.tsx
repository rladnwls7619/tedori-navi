import type { Metadata } from "next";
import Link from "next/link";
import AdSlot from "@/components/AdSlot";
import SourceList from "@/components/SourceList";
import TedoriCalculator from "@/components/TedoriCalculator";
import { man, percent, yen } from "@/lib/format";
import { calcTakeHome } from "@/lib/tax";

export const metadata: Metadata = {
  title: "給料・手取り計算機｜2026年 社会保険料と税金の内訳",
  description:
    "2026年（令和8年）の社会保険料・所得税・住民税から、月給・賞与の手取りを計算。年収300万〜1,000万円の手取り早見表、控除の内訳、40歳からの介護保険まで対応した無料の手取り計算機です。",
  alternates: { canonical: "/tedori" },
};

const EARLY_TABLE = [3_000_000, 4_000_000, 5_000_000, 6_000_000, 7_000_000, 8_000_000, 10_000_000].map(
  (income) => {
    const result = calcTakeHome(income, { age: 35, insured: true, spouse: false, dependents: 0 });
    return {
      income,
      social: result.socialDeduction,
      tax: result.taxTotal,
      takeHome: result.takeHome,
      monthly: result.takeHomeMonthly,
      rate: result.takeHomeRate,
    };
  },
);

const FAQS = [
  {
    question: "手取りは額面の何割くらいになりますか？",
    answer:
      "社会保険に加入している会社員の場合、年収300万円で約81%、500万円で約79%、1,000万円で約73%が目安です。年収が上がるほど所得税の税率が上がるため、手取り率は少しずつ下がります。扶養内のパート・アルバイトは社会保険料がないぶん、手取り率が95%を超えることもあります。",
  },
  {
    question: "住民税はいつから引かれますか？",
    answer:
      "住民税は前年の所得に対して、翌年6月から翌年5月にかけて納めます。会社員は6月〜翌年5月の給与から天引き（特別徴収）されるため、入社1年目や昇給の翌年は手取りが減ったように感じることがあります。当サイトの計算は、年間の税額を12か月で割った平均額です。",
  },
  {
    question: "40歳を超えると手取りはどのくらい変わりますか？",
    answer:
      "40〜64歳は介護保険料（労使合計1.62%・本人0.81%）の負担が加わります。年収500万円の場合、年間で約4万円、月に3,000円ほど手取りが減ります。65歳以上になると介護保険料は年金から天引きになり、給与の社会保険料からは外れます。",
  },
  {
    question: "賞与の社会保険料はどう計算されますか？",
    answer:
      "賞与（ボーナス）にも健康保険料・厚生年金保険料・雇用保険料がかかり、標準賞与額（1,000円未満切捨て）に対して同率で計算されます。健康保険は年度累計573万円、厚生年金は1回あたり150万円が上限です。当サイトは年収ベースの概算で計算しています。",
  },
  {
    question: "扶養に入っている場合、手取りはどうなりますか？",
    answer:
      "健康保険の被扶養者でいられる年収130万円未満（60歳以上・障害者は180万円未満）であれば、健康保険料・厚生年金保険料の負担はありません。ただし所得税（178万円超）と住民税（117万円超）はかかります。130万円を超えると社会保険料が発生し、手取りが大きく減ります。",
  },
  {
    question: "計算結果と給与明細が合いません。なぜですか？",
    answer:
      "次のような理由が考えられます。①標準報酬月額は4〜6月の報酬で決まり、残業代や通勤手当の扱いが実態と異なる ②住民税は前年所得に基づくため、当年の所得税とタイミングがずれる ③生命保険料控除・住宅ローン控除・ふるさと納税などの控除が未入力 ④勤務先独自の組合健保・企業年金がある。明細の控除額と照らしてご確認ください。",
  },
];

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map((faq) => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: { "@type": "Answer", text: faq.answer },
  })),
};

export default function TedoriPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />

      <section className="border-b border-line bg-navy text-white">
        <div className="container-page py-8 sm:py-10">
          <nav aria-label="パンくず" className="text-[11px] text-white/60">
            <Link href="/" className="hover:underline">
              ホーム
            </Link>
            <span className="mx-1">/</span>
            <span>給料・手取り計算機</span>
          </nav>
          <h1 className="mt-2 text-2xl font-black leading-tight sm:text-3xl">
            給料・手取り計算機
            <span className="mt-1 block text-sm font-bold text-white/80 sm:text-base">
              2026年（令和8年）の社会保険料・所得税・住民税に対応
            </span>
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/85">
            月給と賞与（または年収）を入れるだけで、額面から引かれる社会保険料・所得税・住民税の内訳と、月々の手取り額を計算します。40歳からの介護保険、扶養の人数、配偶者控除にも対応しています。
          </p>
        </div>
      </section>

      <div className="container-page py-6 sm:py-8">
        <TedoriCalculator />

        <AdSlot className="my-8" />

        <section className="card p-5 sm:p-6" aria-labelledby="hayami-heading">
          <h2 id="hayami-heading" className="text-xl font-black text-navy">
            年収別 手取り早見表（単身・40歳未満・社会保険加入）
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-ink/80">
            2026年（令和8年）の制度で計算した概算です。扶養家族がいる場合は控除が増えて手取りが少し増えます。
          </p>
          <div className="mt-4 overflow-x-auto rounded-xl border border-line">
            <table className="w-full min-w-[560px] text-sm">
              <thead>
                <tr className="border-b border-line bg-canvas text-[11px] text-muted">
                  <th scope="col" className="px-3 py-2 text-left font-bold">年収（額面）</th>
                  <th scope="col" className="px-3 py-2 text-right font-bold">社会保険料</th>
                  <th scope="col" className="px-3 py-2 text-right font-bold">税金</th>
                  <th scope="col" className="px-3 py-2 text-right font-bold">手取り（年）</th>
                  <th scope="col" className="px-3 py-2 text-right font-bold">手取り（月）</th>
                  <th scope="col" className="px-3 py-2 text-right font-bold">手取り率</th>
                </tr>
              </thead>
              <tbody>
                {EARLY_TABLE.map((row) => (
                  <tr key={row.income} className="border-b border-line last:border-0">
                    <th scope="row" className="px-3 py-2 text-left font-black text-navy">
                      {man(row.income, 0)}
                    </th>
                    <td className="px-3 py-2 text-right tabular-nums text-ink/80">{yen(row.social)}</td>
                    <td className="px-3 py-2 text-right tabular-nums text-ink/80">{yen(row.tax)}</td>
                    <td className="px-3 py-2 text-right font-bold tabular-nums text-teal">{yen(row.takeHome)}</td>
                    <td className="px-3 py-2 text-right tabular-nums">{yen(row.monthly)}</td>
                    <td className="px-3 py-2 text-right tabular-nums text-muted">{percent(row.rate)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="prose-jp mt-10" aria-labelledby="tedori-how">
          <h2 id="tedori-how">手取りの計算方法</h2>
          <p>
            手取り ＝ 額面の給与 −（社会保険料 ＋ 所得税 ＋ 住民税）。それぞれの金額は次の順序で決まります。
          </p>

          <h3>1. 社会保険料は「標準報酬月額」で決まる</h3>
          <p>
            健康保険料と厚生年金保険料は、実際の月給ではなく<strong>標準報酬月額</strong>（報酬の月平均を一定の幅で区切ったもの）に保険料率をかけます。標準報酬月額は4〜6月の報酬で決まり、毎年9月に改定されます。そのため、残業が多い月が続くと翌年の社会保険料が上がり、手取りが減ることがあります。
          </p>
          <p>
            健康保険料率は都道府県ごとに違い（協会けんぽの場合）、介護保険料率は全国一律です。当サイトは東京支部の令和8年度料率（健康保険9.85%・子ども・子育て支援金0.23%・介護保険1.62%・厚生年金18.3%・雇用保険0.5%）の労使折半で計算しています。
          </p>

          <h3>2. 所得税は累進課税</h3>
          <p>
            給与所得（収入 − 給与所得控除）から、基礎控除・配偶者控除・扶養控除・社会保険料控除などを引いた
            <strong>課税所得</strong>に、5%〜45%の税率をかけ、速算控除を引きます。さらに復興特別所得税が2.1%上乗せされます。
          </p>
          <table>
            <thead>
              <tr>
                <th>課税所得</th>
                <th>税率</th>
                <th>速算控除</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>〜195万円</td>
                <td>5%</td>
                <td>0円</td>
              </tr>
              <tr>
                <td>195万円超〜330万円</td>
                <td>10%</td>
                <td>97,500円</td>
              </tr>
              <tr>
                <td>330万円超〜695万円</td>
                <td>20%</td>
                <td>427,500円</td>
              </tr>
              <tr>
                <td>695万円超〜900万円</td>
                <td>23%</td>
                <td>636,000円</td>
              </tr>
              <tr>
                <td>900万円超〜1,800万円</td>
                <td>33%</td>
                <td>1,536,000円</td>
              </tr>
              <tr>
                <td>1,800万円超〜4,000万円</td>
                <td>40%</td>
                <td>2,796,000円</td>
              </tr>
              <tr>
                <td>4,000万円超</td>
                <td>45%</td>
                <td>4,796,000円</td>
              </tr>
            </tbody>
          </table>

          <h3>3. 住民税は前年の所得にかかる</h3>
          <p>
            住民税は所得割10%（道府県4%＋市町村6%）と均等割（東京23区で5,000円）です。前年の所得に対して翌年6月から課税され、会社員は翌年5月まで給与から天引きされます。所得税と控除額が少し違い（基礎控除43万円、扶養控除33万円）、その差を埋めるために調整控除があります。
          </p>

          <h2>2026年（令和8年）改正で手取りはどう変わる？</h2>
          <ul>
            <li>
              基礎控除が最大104万円（合計所得489万円以下）になり、<strong>所得税の課税最低限が178万円</strong>に上がりました。
            </li>
            <li>給与所得控除の最低保障額が74万円になり、年収190万円以下の人は控除が9万円増えました。</li>
            <li>所得税が減る一方、<strong>住民税の基礎控除は43万円のまま</strong>なので、住民税の負担はそれほど変わりません。</li>
            <li>給与の源泉徴収は令和8年分の年末調整から新しい控除額で精算され、令和9年1月からは新しい源泉徴収税額表になります。</li>
          </ul>

          <h2>よくある質問</h2>
          {FAQS.map((faq) => (
            <details key={faq.question}>
              <summary>{faq.question}</summary>
              <p className="mt-2 text-sm leading-relaxed text-ink/80">{faq.answer}</p>
            </details>
          ))}
        </section>

        <div className="mt-8">
          <SourceList />
        </div>
      </div>
    </>
  );
}
