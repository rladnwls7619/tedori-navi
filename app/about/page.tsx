import type { Metadata } from "next";
import Link from "next/link";
import { CONTACT_EMAIL, SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "運営者情報",
  description:
    "テドリナビ（tedori-navi）の運営者情報。サイトの目的、計算の根拠となる公的資料、運営体制、お問い合わせ先を掲載しています。",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <div className="container-page py-8">
      <nav aria-label="パンくず" className="text-[11px] text-muted">
        <Link href="/" className="hover:underline">
          ホーム
        </Link>
        <span className="mx-1">/</span>
        <span>運営者情報</span>
      </nav>
      <h1 className="mt-2 text-2xl font-black text-navy sm:text-3xl">運営者情報</h1>

      <div className="prose-jp mt-6 max-w-3xl">
        <h2>サイトについて</h2>
        <p>
          {SITE_NAME}（{SITE_URL.replace(/^https?:\/\//, "")}
          ）は、日本の税金・社会保険料・手取りを誰でも無料で試算できるシミュレーターサイトです。2026年（令和8年）12月1日に施行された令和8年度税制改正（基礎控除の引上げ、給与所得控除の最低保障額の引上げなど）に対応しています。
        </p>
        <p>
          「年収の壁を超えると、手取りがいくら減るのか」「副業がいくらなら確定申告が必要か」「ふるさと納税はいくらまで損をしないのか」——制度が複雑で判断しづらいところを、入力するだけで数字で確認できるようにすることを目的にしています。
        </p>

        <h2>計算の根拠</h2>
        <p>当サイトの計算は、次の公的資料に基づいています。</p>
        <ul>
          <li>国税庁「令和8年4月 源泉所得税の改正のあらまし」</li>
          <li>国税庁「令和8年度税制改正（所得税の基礎控除の引上げ等関係）Q&amp;A」</li>
          <li>財務省「令和8年度税制改正について」</li>
          <li>総務省「個人住民税の基礎控除等について」</li>
          <li>国税庁「所得税の税率」「確定申告等に関する情報」</li>
          <li>厚生労働省「社会保険の適用拡大」</li>
          <li>全国健康保険協会（協会けんぽ）保険料率</li>
          <li>総務省「ふるさと納税ポータルサイト」</li>
        </ul>
        <p>
          各ページの下部に、該当する出典へのリンクを掲載しています。制度は毎年のように改正されるため、必ず公式情報もあわせてご確認ください。
        </p>

        <h2>運営体制</h2>
        <table>
          <tbody>
            <tr>
              <th>サイト名</th>
              <td>{SITE_NAME}（tedori-navi）</td>
            </tr>
            <tr>
              <th>URL</th>
              <td>{SITE_URL}</td>
            </tr>
            <tr>
              <th>運営</th>
              <td>個人運営（エンジニア）</td>
            </tr>
            <tr>
              <th>開設</th>
              <td>2026年12月</td>
            </tr>
            <tr>
              <th>お問い合わせ</th>
              <td>
                <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
              </td>
            </tr>
            <tr>
              <th>収益</th>
              <td>Google AdSense による広告収入</td>
            </tr>
          </tbody>
        </table>

        <h2>広告について</h2>
        <p>
          当サイトは、Google AdSense を利用して広告を表示しています。広告の配信には Cookie が使われることがあり、過去のアクセスに基づいた広告が表示される場合があります。詳しくは
          <Link href="/privacy">プライバシーポリシー</Link>
          をご確認ください。
        </p>

        <h2>免責事項</h2>
        <p>
          当サイトの計算結果は、公開されている公的資料に基づく<strong>参考用のシミュレーション</strong>
          です。実際の税額・社会保険料は、国税庁・地方自治体・勤務先の判断や手続き、各種控除の適用状況によって異なります。当サイトの情報を利用して行った判断・行為によって生じた損害について、運営者は責任を負いません。正式な税額は税務署・自治体・勤務先にご確認ください。
        </p>
      </div>
    </div>
  );
}
