import type { Metadata } from "next";
import Link from "next/link";
import { CONTACT_EMAIL, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "お問い合わせ",
  description:
    "テドリナビへのお問い合わせ窓口。計算結果の誤り、掲載内容の訂正、広告・取材に関するご連絡はメールで受け付けています。",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <div className="container-page py-8">
      <nav aria-label="パンくず" className="text-[11px] text-muted">
        <Link href="/" className="hover:underline">
          ホーム
        </Link>
        <span className="mx-1">/</span>
        <span>お問い合わせ</span>
      </nav>
      <h1 className="mt-2 text-2xl font-black text-navy sm:text-3xl">お問い合わせ</h1>

      <div className="prose-jp mt-6 max-w-3xl">
        <p>{SITE_NAME}へのご意見・ご質問は、下記のメールアドレスで受け付けています。</p>

        <div className="not-prose my-6 rounded-2xl border border-teal/30 bg-teal-soft p-5">
          <p className="text-xs font-bold text-muted">メールアドレス</p>
          <p className="mt-1 text-xl font-black text-navy">
            <a href={`mailto:${CONTACT_EMAIL}`} className="break-all underline underline-offset-4">
              {CONTACT_EMAIL}
            </a>
          </p>
          <p className="mt-2 text-xs leading-relaxed text-ink/70">
            通常3営業日以内に返信します。土日祝・年末年始は返信が遅れることがあります。
          </p>
        </div>

        <h2>お問い合わせの前に</h2>
        <p>
          計算結果の内容についてのご質問は、次の点をあわせてお知らせいただくと回答が早くなります。
        </p>
        <ul>
          <li>利用したページ（年収の壁／手取り計算／副業の税金／節税）</li>
          <li>入力した条件（年収・年齢・扶養の人数・社会保険の加入状況など）</li>
          <li>表示された結果と、ご自身の認識・給与明細との違い</li>
        </ul>

        <h2>よくある質問</h2>
        <p>
          多くのご質問は、各ページの「よくある質問」で解決できます。
        </p>
        <ul>
          <li>
            <Link href="/">年収の壁シミュレーター</Link>
          </li>
          <li>
            <Link href="/tedori">給料・手取り計算機</Link>
          </li>
          <li>
            <Link href="/fukugyo">副業の税金と確定申告</Link>
          </li>
          <li>
            <Link href="/setsuzei">節税シミュレーター</Link>
          </li>
        </ul>

        <h2>個別の税務相談について</h2>
        <p>
          当サイトは試算ツールであり、個別の税務相談・申告代行は行えません。実際の申告や納付については、税務署の相談窓口、税理士、勤務先の担当部署にご相談ください。
        </p>
      </div>
    </div>
  );
}
