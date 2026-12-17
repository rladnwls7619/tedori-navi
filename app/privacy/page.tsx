import type { Metadata } from "next";
import Link from "next/link";
import { ADSENSE_CLIENT, CONTACT_EMAIL, SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "プライバシーポリシー",
  description:
    "テドリナビのプライバシーポリシー。計算に入力した金額はブラウザ内でのみ処理し、サーバーに送信・保存しません。Google AdSense の Cookie とパーソナライズ広告の無効化方法も掲載しています。",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <div className="container-page py-8">
      <nav aria-label="パンくず" className="text-[11px] text-muted">
        <Link href="/" className="hover:underline">
          ホーム
        </Link>
        <span className="mx-1">/</span>
        <span>プライバシーポリシー</span>
      </nav>
      <h1 className="mt-2 text-2xl font-black text-navy sm:text-3xl">プライバシーポリシー</h1>
      <p className="mt-2 text-xs text-muted">制定日：2026年12月17日／最終改定日：2026年12月17日</p>

      <div className="prose-jp mt-6 max-w-3xl">
        <p>
          {SITE_NAME}（以下「当サイト」）は、利用者の個人情報の保護を重要なものと考え、次のとおりプライバシーポリシーを定めます。
        </p>

        <h2>1. 計算に入力された金額について</h2>
        <p>
          当サイトのシミュレーターに入力された年収・時給・勤務時間・年齢・家族構成などの情報は、
          <strong>すべて利用者のブラウザ内（JavaScript）で計算され、当サイトのサーバーには送信されず、保存もされません</strong>
          。入力内容が外部に蓄積されることはなく、ページを閉じれば消えます。会員登録も不要です。
        </p>

        <h2>2. 収集する情報</h2>
        <p>当サイトは、利用者を個人として識別する情報（氏名・住所・電話番号など）を収集しません。ただし、次の情報が自動的に記録されることがあります。</p>
        <ul>
          <li>アクセス日時、閲覧したページ、参照元、ブラウザやOSの種類、IPアドレス（サーバーのアクセスログとして、ホスティング事業者が取得）</li>
          <li>広告配信事業者が Cookie などを通じて取得する情報（後記4）</li>
        </ul>

        <h2>3. 利用目的</h2>
        <ul>
          <li>サイトの提供・維持、不具合の調査、利用状況の把握による改善</li>
          <li>広告の配信および広告効果の測定</li>
          <li>お問い合わせへの回答</li>
        </ul>

        <h2>4. 広告の配信について（Google AdSense）</h2>
        <p>
          当サイトは、Google LLC が提供する広告配信サービス「Google AdSense」を利用しています。Google
          を含む第三者配信事業者は、Cookie（および類似の技術）を使用して、利用者が当サイトや他のサイトに過去にアクセスした際の情報に基づいて広告を配信します。
        </p>
        <ul>
          <li>
            Google が広告配信に Cookie を使用することにより、当サイトや他のサイトへのアクセス情報に基づいた広告が表示されます。
          </li>
          <li>
            Google による広告の Cookie の使用については、
            <a href="https://policies.google.com/technologies/ads?hl=ja" target="_blank" rel="noopener noreferrer">
              Google の広告に関するポリシーと規約
            </a>
            をご確認ください。
          </li>
          <li>
            パーソナライズ広告を無効にしたい場合は、
            <a href="https://adssettings.google.com/" target="_blank" rel="noopener noreferrer">
              Google 広告の設定（adssettings.google.com）
            </a>
            でオフにできます。また、
            <a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener noreferrer">
              aboutads.info
            </a>
            で第三者配信事業者の Cookie を無効にできます。
          </li>
          <li>
            当サイトの広告配信事業者：Google LLC（広告配信クライアントID：{ADSENSE_CLIENT}）。当サイトの ads.txt は{" "}
            <a href="/ads.txt">/ads.txt</a> で公開しています。
          </li>
        </ul>

        <h2>5. Cookie（クッキー）について</h2>
        <p>
          Cookie は、Webサイトがブラウザに保存する小さなテキストファイルです。当サイト自体は、計算結果や入力内容を Cookie
          に保存しません。広告配信やアクセス解析のために、第三者（Google）が Cookie を設定する場合があります。ブラウザの設定で Cookie
          を拒否することも可能ですが、その場合、一部の広告が利用者の興味に合わない内容になります。
        </p>

        <h2>6. 第三者提供</h2>
        <p>
          当サイトは、法令に基づく場合を除き、取得した情報を第三者に提供しません。広告配信事業者への情報の提供は、前記4および5に記載した範囲で行われます。
        </p>

        <h2>7. お問い合わせ</h2>
        <p>
          個人情報の取扱いに関するお問い合わせは、
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          までご連絡ください。<Link href="/contact">お問い合わせページ</Link>もご利用いただけます。
        </p>

        <h2>8. 本ポリシーの変更</h2>
        <p>
          当サイトは、法令の改正やサービス内容の変更に応じて、本ポリシーを変更することがあります。変更後の内容は当ページに掲載した時点から適用されます。
        </p>

        <h2>9. 運営者</h2>
        <p>
          {SITE_NAME}（{SITE_URL}）個人運営。詳しくは<Link href="/about">運営者情報</Link>をご覧ください。
        </p>
      </div>
    </div>
  );
}
