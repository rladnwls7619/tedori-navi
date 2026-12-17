import type { Metadata } from "next";
import Link from "next/link";
import AdSlot from "@/components/AdSlot";
import SourceList from "@/components/SourceList";
import SetsuzeiSimulator from "@/components/SetsuzeiSimulator";
import { man, yen } from "@/lib/format";
import { calcTakeHome, furusatoLimit } from "@/lib/tax";

export const metadata: Metadata = {
  title: "節税シミュレーター｜ふるさと納税の上限と医療費控除の比較",
  description:
    "年収と家族構成からふるさと納税の寄附上限額（自己負担2,000円）を計算し、医療費控除とセルフメディケーション税制のどちらが得かを比較。2026年（令和8年）の所得税・住民税に対応した節税シミュレーターです。",
  alternates: { canonical: "/setsuzei" },
};

const FURUSATO_TABLE = [3_000_000, 4_000_000, 5_000_000, 6_000_000, 7_000_000, 8_000_000, 10_000_000].map(
  (income) => {
    const result = calcTakeHome(income, { age: 35, insured: true, spouse: false, dependents: 0 });
    return { income, limit: furusatoLimit(result) };
  },
);

const FAQS = [
  {
    question: "ふるさと納税はいくらまでなら損をしませんか？",
    answer:
      "自己負担が2,000円で済む寄附の上限は、年収と家族構成、ほかの控除で決まります。単身・年収500万円なら約6万円、年収600万円なら約7万8,000円が目安です。この上限を超えると、超えた部分は全額自己負担になります。住宅ローン控除を受けている人は住民税の所得割が減るため、上限も下がります。",
  },
  {
    question: "ワンストップ特例と確定申告はどちらが得ですか？",
    answer:
      "控除額はどちらも同じです。寄附先が5自治体以内で、ほかに確定申告をしない人はワンストップ特例が便利です。6自治体以上に寄附した場合や、医療費控除・住宅ローン控除（1年目）などで確定申告をする場合は、確定申告でまとめて申告します。ワンストップ特例を使った年でも、確定申告をすると特例は無効になります。",
  },
  {
    question: "医療費控除とセルフメディケーション税制は併用できますか？",
    answer:
      "できません。どちらか一方を選んで使います。医療費控除は、支払った医療費が10万円（所得が200万円未満なら所得の5%）を超えた場合に、超えた分を控除します。セルフメディケーション税制は、対象の市販薬の購入額が12,000円を超えた場合に、12,000円を超えた分（上限88,000円）を控除します。医療費全体が大きいなら医療費控除、市販薬だけが多いならセルフメディケーションが有利です。",
  },
  {
    question: "セルフメディケーション税制の対象医薬品はどう見分けますか？",
    answer:
      "レシートや包装に「セルフメディケーション税制対象」の表示があるものが対象です。対象品目は厚生労働省の公表リストで確認できます。対象外の商品（化粧品・健康食品など）は含められません。購入した年の翌年分の確定申告で、レシートを添付して申告します。",
  },
  {
    question: "ふるさと納税の上限額がサイトによって違うのはなぜですか？",
    answer:
      "住民税の所得割額の見積もり方、社会保険料の計算、各種控除（生命保険料控除・住宅ローン控除・iDeCoなど）をどこまで反映するかがサイトごとに違うためです。当サイトは基礎控除・配偶者控除・扶養控除・社会保険料控除のみを反映した概算です。生命保険料控除などがある場合は、実際の上限はもう少し高くなります。",
  },
  {
    question: "iDeCoやNISAも節税になりますか？",
    answer:
      "iDeCoは掛金が全額所得控除になるため、所得税・住民税が減ります（受け取り時は課税されます）。NISAは運用益が非課税になりますが、所得控除ではないため当年の税金は減りません。当サイトでは、所得控除で当年の税負担が下がるもの（ふるさと納税・医療費控除・iDeCo）を中心に扱っています。",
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

export default function SetsuzeiPage() {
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
            <span>節税シミュレーター</span>
          </nav>
          <h1 className="mt-2 text-2xl font-black leading-tight sm:text-3xl">
            節税シミュレーター
            <span className="mt-1 block text-sm font-bold text-white/80 sm:text-base">
              ふるさと納税の上限額と、医療費控除の使い分け
            </span>
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/85">
            年収からふるさと納税の寄附上限（自己負担2,000円で済む金額）を計算し、医療費控除とセルフメディケーション税制のどちらが得かを並べて比べられます。
          </p>
        </div>
      </section>

      <div className="container-page py-6 sm:py-8">
        <SetsuzeiSimulator />

        <AdSlot className="my-8" />

        <section className="card p-5 sm:p-6" aria-labelledby="furusato-table-heading">
          <h2 id="furusato-table-heading" className="text-xl font-black text-navy">
            年収別 ふるさと納税の上限額の目安（単身・40歳未満）
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-ink/80">
            2026年（令和8年）の制度での概算です。生命保険料控除やiDeCoがある場合は上限が高くなります。
          </p>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {FURUSATO_TABLE.map((row) => (
              <div
                key={row.income}
                className="flex items-baseline justify-between rounded-lg border border-line px-3 py-2"
              >
                <span className="text-sm font-bold text-ink/75">年収 {man(row.income, 0)}</span>
                <span className="text-base font-black text-teal">{yen(row.limit)}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="prose-jp mt-10" aria-labelledby="setsuzei-how">
          <h2 id="setsuzei-how">ふるさと納税の仕組み</h2>
          <p>
            ふるさと納税で寄附すると、寄附額から2,000円を引いた金額が、所得税の寄附金控除と住民税の寄附金税額控除（基本分10%＋特例分）で戻ります。自己負担2,000円で済む上限は、次の式で求めます。
          </p>
          <p className="rounded-lg bg-canvas px-4 py-3 text-sm">
            <strong>上限額 ＝ 住民税所得割額 × 20% ÷（90% − 所得税の限界税率 × 1.021）＋ 2,000円</strong>
          </p>
          <p>
            住民税所得割額は「所得割10%の税額 − 調整控除」、所得税の限界税率は課税所得の区分（5%〜45%）で決まります。年収が上がるほど上限額は増えますが、所得税率が20%を超えると伸びが鈍くなります。
          </p>
          <h3>ワンストップ特例</h3>
          <p>
            寄附先が5自治体以内で、ほかに確定申告をしない人は、寄附ごとに申請書を出せば確定申告なしで控除を受けられます（ワンストップ特例）。ただし、医療費控除などで確定申告をするとワンストップ特例は無効になり、ふるさと納税も確定申告で申告し直す必要があります。
          </p>

          <h2>医療費控除とセルフメディケーション税制</h2>
          <table>
            <thead>
              <tr>
                <th>項目</th>
                <th>医療費控除</th>
                <th>セルフメディケーション税制</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>対象</td>
                <td>病院・薬局・歯科・出産・通院交通費など</td>
                <td>対象の市販薬（スイッチOTC医薬品）</td>
              </tr>
              <tr>
                <td>控除の計算</td>
                <td>支払額 − 保険金などの補填 − 10万円（所得200万円未満は所得の5%）</td>
                <td>購入額 − 12,000円（上限88,000円）</td>
              </tr>
              <tr>
                <td>併用</td>
                <td colSpan={2}>どちらか一方のみ（選択制）</td>
              </tr>
              <tr>
                <td>申告</td>
                <td>翌年2月16日〜3月15日の確定申告</td>
                <td>同じく確定申告（レシート添付）</td>
              </tr>
            </tbody>
          </table>
          <p>
            医療費控除は、生計を一にする家族の医療費をまとめて申告できます。出産・入院・歯科矯正・通院の交通費（公共交通機関）も対象です。一方、健康診断や予防接種、美容目的の治療は対象外です。
          </p>

          <h2>2026年（令和8年）改正と節税</h2>
          <ul>
            <li>基礎控除が最大104万円に上がり、所得税の課税最低限が178万円になりました。所得が低い人は所得税がかかりにくくなり、そのぶん「所得税率×控除額」の節税効果も小さくなります。</li>
            <li>住民税の基礎控除は43万円のままなので、ふるさと納税の上限を決める住民税所得割額は大きく変わりません。</li>
            <li>所得控除は、所得税（5%〜45%＋復興税）と住民税（10%）の両方に効きます。税率が高い人ほど、同じ控除でも節税額が大きくなります。</li>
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
