import type { Metadata } from "next";
import Link from "next/link";
import AdSlot from "@/components/AdSlot";
import SourceList from "@/components/SourceList";
import WallSimulator from "@/components/WallSimulator";
import { WALLS } from "@/lib/tax";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "年収の壁シミュレーター｜2026年 178万円・130万円の損益分岐を計算",
  description:
    "2026年（令和8年）税制改正に対応した年収の壁シミュレーター。時給と勤務時間から年収を出し、103万・130万・136万・160万・178万円の壁ごとに社会保険料・所得税・住民税・手取りを比較。働き損の帯と損益分岐点がわかります。",
  alternates: { canonical: "/" },
  openGraph: {
    title: "年収の壁シミュレーター｜2026年 178万円・130万円の損益分岐",
    description:
      "時給と勤務時間から、社会保険料・税金を引いた手取りを壁ごとに比較。2026年の178万円の壁と130万円の壁に対応。",
    url: SITE_URL,
  },
};

const FAQS = [
  {
    question: "130万円を超えると、本当に手取りが減るのですか？",
    answer:
      "多くの場合、減ります。年収130万円を超えると家族の健康保険の被扶養者から外れ、健康保険・厚生年金・雇用保険の本人負担（年収の約14〜15%）が発生するためです。たとえば年収130万円から131万円に増えても、社会保険料が年19万円前後かかり、手取りは18万円ほど減ることがあります。ただし勤務先の条件や加入する保険によって金額は変わります。",
  },
  {
    question: "2026年の「178万円の壁」とは何ですか？",
    answer:
      "所得税がかかり始める年収（課税最低限）が178万円になったことを指します。令和8年度税制改正で、給与所得控除の最低保障額が65万円から74万円に、基礎控除が最大95万円から104万円に引き上げられた結果、74万円＋104万円＝178万円となりました。ここは段差ではなく、超えた分に5%から少しずつ課税されるなだらかな坂です。",
  },
  {
    question: "103万円の壁はなくなったのですか？",
    answer:
      "所得税の壁としては、2026年（令和8年）分から178万円に上がりました。扶養する側の税金（配偶者控除・扶養控除）についても、扶養親族等の所得要件が58万円から62万円に上がり、給与収入ベースでは123万円から136万円に移っています。103万円という金額は、税の壁としてはもう働きません（社会保険の壁は別に残っています）。",
  },
  {
    question: "106万円の壁と130万円の壁はどう違うのですか？",
    answer:
      "106万円の壁は「勤務先の社会保険に加入するかどうか」の線、130万円の壁は「家族の健康保険の被扶養者でいられるかどうか」の線です。2026年10月からは短時間労働者の「月額賃金8.8万円以上」の要件が撤廃され、従業員51人以上の勤務先で週20時間以上働く場合は、年収106万円前後から社会保険に加入する可能性があります。加入するかどうかは勤務先の規模・労働時間・雇用期間で決まり、自分で選べるものではありません。",
  },
  {
    question: "扶養内で働いても住民税はかかりますか？",
    answer:
      "かかります。住民税の基礎控除は43万円のまま（所得税は104万円）なので、給与所得控除74万円＋基礎控除43万円＝117万円を超えると住民税（所得割10%・均等割）がかかり始めます。130万円以内でも、117万円を超えた分には住民税が発生します。",
  },
  {
    question: "「働き損」になる年収の帯はどのくらいですか？",
    answer:
      "この計算機では、扶養内130万円の手取りを、社会保険に加入した場合の手取りが追い越す年収を損益分岐点として自動計算します。時給や年齢、扶養の状況によって変わりますが、おおむね150万〜160万円前後になることが多いです。130万円を少し超えたところが最も損になりやすいので、勤務時間を調整するか、損益分岐点を超えるまで働くかを比べてみてください。",
  },
  {
    question: "社会保険に入るかどうかは自分で選べますか？",
    answer:
      "選べません。加入要件（週の所定労働時間が20時間以上、雇用期間が2か月超、月額賃金8.8万円以上（2026年10月に撤廃）、学生でない、従業員51人以上の事業所など）を満たすと加入が義務づけられます。一方、家族の健康保険の被扶養者は年収130万円未満（60歳以上・障害者は180万円未満）という収入要件で判定されます。",
  },
  {
    question: "計算結果はそのまま信用してよいですか？",
    answer:
      "参考値としてご利用ください。当サイトは公開されている公的資料に基づく概算で、実際の税額・社会保険料は、勤務先の健康保険組合や標準報酬月額、自治体の均等割額や非課税限度額、各種控除の適用状況によって異なります。制度改正の内容は必ず国税庁・厚生労働省・自治体の公式情報をご確認ください。",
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

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <section className="border-b border-line bg-navy text-white">
        <div className="container-page py-8 sm:py-12">
          <p className="text-xs font-bold tracking-widest text-white/60">2026年（令和8年）税制改正 対応</p>
          <h1 className="mt-2 text-2xl font-black leading-tight sm:text-4xl">
            年収の壁シミュレーター
            <span className="mt-1 block text-base font-bold text-white/80 sm:text-lg">
              178万円・130万円の壁を、手取りで比べる
            </span>
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/85">
            時給と勤務時間を入れるだけで、年収の壁ごとの社会保険料・所得税・住民税・手取りを並べて表示します。
            「130万円を少し超えると、いくら損するのか」「どこまで働けば損を取り返せるのか」が一目でわかります。
          </p>
          <ul className="mt-5 flex flex-wrap gap-2 text-[11px] font-bold">
            <li className="rounded-full bg-white/10 px-3 py-1">所得税の課税最低限 178万円</li>
            <li className="rounded-full bg-white/10 px-3 py-1">基礎控除 最大104万円</li>
            <li className="rounded-full bg-white/10 px-3 py-1">給与所得控除 最低74万円</li>
            <li className="rounded-full bg-white/10 px-3 py-1">住民税の非課税ライン 117万円</li>
          </ul>
        </div>
      </section>

      <div className="container-page py-6 sm:py-8">
        <WallSimulator />

        <AdSlot className="my-8" />

        <section className="card p-5 sm:p-6" aria-labelledby="walls-heading">
          <h2 id="walls-heading" className="text-xl font-black text-navy">
            2026年の「年収の壁」一覧
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-ink/80">
            年収の壁は、税金の壁と社会保険の壁に分かれます。税率が段階的に上がる所得税と違い、社会保険は「加入する / しない」の段差があるため、手取りがいったん大きく下がります。
          </p>
          <div className="mt-5 grid gap-3 md:grid-cols-2">
            {WALLS.map((wall) => (
              <article key={wall.key} className="rounded-xl border border-line bg-white p-4">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="text-base font-black text-navy">{wall.title}</h3>
                  <span className="chip bg-canvas text-muted">{wall.short}</span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-ink/75">{wall.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="prose-jp mt-10" aria-labelledby="how-heading">
          <h2 id="how-heading">計算の仕組み</h2>
          <p>
            このページの手取りは、<strong>額面の年収 −（社会保険料 ＋ 所得税 ＋ 住民税）</strong>
            で計算しています。それぞれの金額は、次の公的なルールに沿って計算しています。
          </p>

          <h3>1. 給与所得控除（令和8・9年分）</h3>
          <p>
            給与収入から差し引ける控除で、収入が多いほど控除額も大きくなります。令和8年度税制改正で、最低保障額が
            65万円から<strong>74万円</strong>に引き上げられました。
          </p>
          <table>
            <thead>
              <tr>
                <th>給与収入</th>
                <th>給与所得控除額</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>69万1,000円〜74万1,000円未満</td>
                <td>給与所得なし（0円）</td>
              </tr>
              <tr>
                <td>74万1,000円〜190万円</td>
                <td>74万円</td>
              </tr>
              <tr>
                <td>190万円超〜220万円</td>
                <td>特例により 給与所得＝収入 − 74万円</td>
              </tr>
              <tr>
                <td>220万円超〜360万円</td>
                <td>収入 × 30% ＋ 8万円</td>
              </tr>
              <tr>
                <td>360万円超〜660万円</td>
                <td>収入 × 20% ＋ 44万円</td>
              </tr>
              <tr>
                <td>660万円超〜850万円</td>
                <td>収入 × 10% ＋ 110万円</td>
              </tr>
              <tr>
                <td>850万円超</td>
                <td>195万円（上限）</td>
              </tr>
            </tbody>
          </table>

          <h3>2. 基礎控除（所得税・令和8年分）</h3>
          <p>
            合計所得金額に応じて控除額が変わります。489万円以下では、本則62万円に特例42万円を加えた
            <strong>104万円</strong>です。
          </p>
          <table>
            <thead>
              <tr>
                <th>合計所得金額</th>
                <th>基礎控除額</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>489万円以下</td>
                <td>104万円（62万円＋特例42万円）</td>
              </tr>
              <tr>
                <td>489万円超〜655万円以下</td>
                <td>67万円（62万円＋特例5万円）</td>
              </tr>
              <tr>
                <td>655万円超〜2,350万円以下</td>
                <td>62万円</td>
              </tr>
            </tbody>
          </table>
          <p>
            個人住民税の基礎控除は<strong>43万円のまま</strong>です。そのため、住民税の非課税ライン（単身・給与のみ）は
            74万円＋43万円＝117万円になります。
          </p>

          <h3>3. 社会保険料（協会けんぽ 東京支部・令和8年度の例）</h3>
          <table>
            <thead>
              <tr>
                <th>保険</th>
                <th>労使合計</th>
                <th>本人負担</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>健康保険</td>
                <td>9.85%</td>
                <td>4.925%</td>
              </tr>
              <tr>
                <td>子ども・子育て支援金</td>
                <td>0.23%</td>
                <td>0.115%</td>
              </tr>
              <tr>
                <td>介護保険（40〜64歳）</td>
                <td>1.62%</td>
                <td>0.81%</td>
              </tr>
              <tr>
                <td>厚生年金</td>
                <td>18.3%</td>
                <td>9.15%</td>
              </tr>
              <tr>
                <td>雇用保険（一般の事業）</td>
                <td>−</td>
                <td>0.5%</td>
              </tr>
            </tbody>
          </table>
          <p>
            本人負担は合計で約14.7%（40〜64歳は約15.5%）です。子ども・子育て支援金は令和8年4月分（5月納付分）から健康保険料とあわせて徴収されます。標準報酬月額には上限があり、健康保険は139万円、厚生年金は65万円
            （いずれも月額）で頭打ちになります。扶養内（被扶養者）の場合は社会保険料の負担はありません。
          </p>

          <h3>4. 所得税・住民税</h3>
          <p>
            所得税は、課税所得（給与所得 − 所得控除）に5%〜45%の累進税率をかけ、速算控除を引いて求めます。さらに
            <strong>復興特別所得税2.1%</strong>が上乗せされます。住民税は、所得割10%（道府県4%＋市町村6%）と均等割5,000円（東京23区の例）です。
          </p>

          <h2>2026年（令和8年）改正のポイント</h2>
          <ul>
            <li>
              <strong>基礎控除の引上げ</strong>：合計所得489万円以下は104万円（本則62万円＋特例42万円）。物価上昇に連動して控除を見直す仕組みも新設されました。
            </li>
            <li>
              <strong>給与所得控除の最低保障額</strong>：65万円 → 74万円。190万円超220万円は特例で「給与所得＝収入−74万円」。
            </li>
            <li>
              <strong>課税最低限178万円</strong>：74万円＋104万円。所得税の「178万円の壁」が実現しました。
            </li>
            <li>
              <strong>扶養親族等の所得要件</strong>：58万円 → 62万円（給与収入ベースで123万円 → 136万円）。配偶者控除・扶養控除の壁が動きました。
            </li>
            <li>
              <strong>短時間労働者の社会保険</strong>：2026年10月から「月額賃金8.8万円以上」の要件が撤廃され、週20時間以上なら加入対象になりやすくなりました。
            </li>
            <li>
              <strong>適用時期</strong>：令和8年12月1日施行。給与の源泉徴収は令和8年分の年末調整から、源泉徴収税額表は令和9年1月から新しい表になります。
            </li>
          </ul>

          <h2>よくある質問</h2>
          {FAQS.map((faq) => (
            <details key={faq.question}>
              <summary>{faq.question}</summary>
              <p className="mt-2 text-sm leading-relaxed text-ink/80">{faq.answer}</p>
            </details>
          ))}
        </section>

        <section className="mt-10" aria-labelledby="tools-heading">
          <h2 id="tools-heading" className="text-xl font-black text-navy">
            ほかのシミュレーター
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {[
              {
                href: "/tedori",
                title: "給料・手取り計算",
                body: "月給と賞与から、社会保険料・所得税・住民税の内訳と月々の手取りを計算します。",
              },
              {
                href: "/fukugyo",
                title: "副業の税金",
                body: "副業の所得が20万円を超えるか、確定申告と住民税の申告が必要かを判定します。",
              },
              {
                href: "/setsuzei",
                title: "節税シミュレーター",
                body: "ふるさと納税の上限額と、医療費控除・セルフメディケーション税制の得な選び方を比べます。",
              },
            ].map((tool) => (
              <Link
                key={tool.href}
                href={tool.href}
                className="card block p-4 transition hover:border-teal hover:shadow-md"
              >
                <p className="text-sm font-black text-navy">{tool.title}</p>
                <p className="mt-1 text-xs leading-relaxed text-ink/70">{tool.body}</p>
                <p className="mt-2 text-xs font-bold text-teal">計算する →</p>
              </Link>
            ))}
          </div>
        </section>

        <div className="mt-8">
          <SourceList />
        </div>
      </div>
    </>
  );
}
