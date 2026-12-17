import type { Metadata } from "next";
import Link from "next/link";
import AdSlot from "@/components/AdSlot";
import SourceList from "@/components/SourceList";
import FukugyoChecker from "@/components/FukugyoChecker";
import { yen } from "@/lib/format";

export const metadata: Metadata = {
  title: "副業の税金と確定申告 判定機｜20万円ルールを計算",
  description:
    "本業の年収と副業の売上・経費から、副業の所得が20万円を超えるか（確定申告が必要か）、住民税の申告は必要かを判定。追加でかかる所得税・住民税と手残りを2026年の制度で計算します。",
  alternates: { canonical: "/fukugyo" },
};

const FAQS = [
  {
    question: "副業の所得が20万円以下なら、何もしなくてよいですか？",
    answer:
      "確定申告は不要ですが、住民税の申告は原則必要です。20万円ルールは「所得（収入 − 経費）」で判定し、給与を1か所から受け取り年末調整を済ませている人が対象です。住民税は所得を把握するために申告が必要で、申告しないと住民税が正しく計算されず、後から督促が来ることがあります。勤務先に知られたくない場合は、自治体によって「給与所得者に係る住民税の申告不要制度」が使える場合があります。",
  },
  {
    question: "20万円ルールの「20万円」は収入ですか、所得ですか？",
    answer:
      "所得です。副業の売上から、その副業のために使った経費を引いた金額で判定します。売上が30万円でも経費が15万円なら所得は15万円で、確定申告は不要です。ただし経費として認められるのは、その収入を得るために直接必要な支出に限られます。",
  },
  {
    question: "副業が「給与」の場合はどうなりますか？",
    answer:
      "2か所目以降の給与は「給与所得」として扱われ、20万円ルールの対象外です。副業の給与が20万円以下でも、本業と合算した所得で確定申告が必要になります（本業先で年末調整されていないため）。また、扶養に入っている人は、副業の給与も含めた年収で130万円の壁を判定します。",
  },
  {
    question: "事業所得と雑所得のどちらになりますか？",
    answer:
      "事業として継続的に行い、社会通念上事業と認められる規模なら事業所得、それ以外は雑所得です。事業所得は青色申告特別控除（最大65万円）が使え、赤字を他の所得と相殺できます。雑所得は赤字を繰り越せず、他の所得とも相殺できません。開業届の提出と青色申告承認申請（事業開始から2か月以内）をしておくと、節税の幅が広がります。",
  },
  {
    question: "副業をすると社会保険料は上がりますか？",
    answer:
      "副業の所得そのものでは社会保険料は増えません。社会保険料は勤務先の標準報酬月額で決まるためです。ただし、副業先で社会保険の加入要件を満たす場合や、副業の収入で年収130万円を超えて扶養から外れる場合は、負担が増えます。",
  },
  {
    question: "2026年の税制改正で副業の税金は変わりますか？",
    answer:
      "基礎控除が合計所得489万円以下で104万円に上がったため、副業の所得が少ない人は所得税がかかりにくくなりました。一方、住民税の基礎控除は43万円のままなので、住民税は例年どおりかかります。扶養親族等の所得要件は62万円（給与収入136万円）に上がっています。",
  },
  {
    question: "経費にできるものは何ですか？",
    answer:
      "パソコン・スマートフォン・通信費・書籍・取材費・交通費・外注費・会場費など、副業の収入を得るために使ったものです。家賃や電気代は、副業に使った割合だけ按分して計上できます。私的な買い物は経費にできません。領収書は7年保存が原則です。",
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

export default function FukugyoPage() {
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
            <span>副業の税金</span>
          </nav>
          <h1 className="mt-2 text-2xl font-black leading-tight sm:text-3xl">
            副業の税金 ＆ 確定申告 判定機
            <span className="mt-1 block text-sm font-bold text-white/80 sm:text-base">
              20万円ルール・住民税の申告・追加の税負担をまとめて判定
            </span>
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/85">
            本業の年収に副業の所得を上乗せして、確定申告が必要かどうか、追加でいくら税金がかかるのか、手元にいくら残るのかを計算します。
          </p>
        </div>
      </section>

      <div className="container-page py-6 sm:py-8">
        <FukugyoChecker />

        <AdSlot className="my-8" />

        <section className="card p-5 sm:p-6" aria-labelledby="rule-heading">
          <h2 id="rule-heading" className="text-xl font-black text-navy">
            20万円ルール早見表
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-ink/80">
            「所得（収入 − 経費）」が20万円を超えるかどうかで、必要な手続きが変わります。給与を1か所から受け取り、年末調整を済ませている会社員が対象です。
          </p>
          <div className="mt-4 overflow-x-auto rounded-xl border border-line">
            <table className="w-full min-w-[520px] text-sm">
              <thead>
                <tr className="border-b border-line bg-canvas text-[11px] text-muted">
                  <th scope="col" className="px-3 py-2 text-left font-bold">副業の所得</th>
                  <th scope="col" className="px-3 py-2 text-left font-bold">確定申告</th>
                  <th scope="col" className="px-3 py-2 text-left font-bold">住民税の申告</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-line">
                  <th scope="row" className="px-3 py-2 text-left font-black text-navy">
                    20万円以下
                  </th>
                  <td className="px-3 py-2">不要（原則）</td>
                  <td className="px-3 py-2 font-semibold text-vermilion">必要（原則）</td>
                </tr>
                <tr>
                  <th scope="row" className="px-3 py-2 text-left font-black text-navy">
                    20万円超
                  </th>
                  <td className="px-3 py-2 font-semibold text-vermilion">必要</td>
                  <td className="px-3 py-2">確定申告により申告したとみなされる</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-[11px] leading-relaxed text-muted">
            ※ 本業の給与収入が2,000万円を超える人、給与を2か所以上から受け取っている人、医療費控除やふるさと納税（ワンストップ特例を使わない場合）などで確定申告をする人は、副業の所得が20万円以下でも確定申告が必要です。20万円以下でも住民税の申告が必要な理由は、住民税が前年の所得に基づいて計算されるためです。
          </p>
        </section>

        <section className="prose-jp mt-10" aria-labelledby="fukugyo-how">
          <h2 id="fukugyo-how">副業の税金の計算方法</h2>

          <h3>1. 所得を出す</h3>
          <p>
            副業の所得 ＝ 収入（売上） − 経費。事業所得なら青色申告特別控除（最大65万円）も差し引けます。この所得が、所得税・住民税の計算のもとになります。
          </p>

          <h3>2. 本業の所得と合算する</h3>
          <p>
            会社員の場合は「給与所得 ＋ 副業の所得」が合計所得になります。ここから基礎控除（最大104万円）・社会保険料控除・配偶者控除・扶養控除などを引いた課税所得に、所得税の累進税率（5%〜45%）をかけます。
          </p>

          <h3>3. 税率の段をまたぐと負担が増える</h3>
          <p>
            副業で所得が増えると、課税所得が195万円・330万円・695万円といった境目を超えたところで所得税率が一段上がります。同じ副業収入でも、本業の年収によって追加の税負担は変わります。この計算機は、副業ありとなしの税額をそれぞれ計算して、その差を表示しています。
          </p>

          <h3>4. 住民税と国民健康保険</h3>
          <p>
            住民税は所得割10%が増えます。また、会社の社会保険ではなく国民健康保険に加入している人（個人事業主・フリーランス）は、所得が増えると国民健康保険料も上がります。会社員の副業では社会保険料は変わりません。
          </p>

          <h2>副業を始めるときの手続き</h2>
          <ul>
            <li>
              <strong>開業届</strong>：事業を始めてから1か月以内に、住所地の税務署へ「個人事業の開業・廃業等届出書」を提出します（罰則はありませんが、提出しておくと確定申告で事業所得として扱いやすくなります）。
            </li>
            <li>
              <strong>青色申告承認申請</strong>：事業開始から2か月以内に提出すると、最大65万円の特別控除や赤字の繰越が使えます。複式簿記・電子申告が条件です。
            </li>
            <li>
              <strong>消費税</strong>：前々年（個人）の課税売上高が1,000万円を超えると課税事業者になります。開業初年度は免税事業者のことが多いです。
            </li>
            <li>
              <strong>確定申告</strong>：翌年2月16日〜3月15日に申告・納付します。所得税が20万円超の場合は納付が必要です。
            </li>
          </ul>

          <h2>2026年（令和8年）改正の影響</h2>
          <ul>
            <li>基礎控除が最大104万円に上がり、副業所得が少ない人は所得税がかかりにくくなりました。</li>
            <li>給与所得控除の最低保障額が74万円に上がったため、本業が低収入の人ほど課税所得が下がります。</li>
            <li>住民税の基礎控除は43万円のままなので、住民税の負担はあまり変わりません。</li>
            <li>扶養親族等の所得要件が62万円（給与収入136万円）に上がり、扶養の判定が変わる可能性があります。</li>
          </ul>

          <h2>よくある質問</h2>
          {FAQS.map((faq) => (
            <details key={faq.question}>
              <summary>{faq.question}</summary>
              <p className="mt-2 text-sm leading-relaxed text-ink/80">{faq.answer}</p>
            </details>
          ))}
          <p className="mt-4 text-xs text-muted">
            20万円を超えた場合の追加税額の目安は、本業年収500万円・副業所得{yen(300_000)}で約5万円前後です（所得税と住民税の合計）。実際の額は、他の控除や自治体によって変わります。
          </p>
        </section>

        <div className="mt-8">
          <SourceList />
        </div>
      </div>
    </>
  );
}
