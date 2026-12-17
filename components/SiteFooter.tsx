import Link from "next/link";
import { CONTACT_EMAIL, NAV_ITEMS, SITE_NAME } from "@/lib/site";

const LEGAL_LINKS = [
  { href: "/about", label: "運営者情報" },
  { href: "/privacy", label: "プライバシーポリシー" },
  { href: "/terms", label: "利用規約" },
  { href: "/contact", label: "お問い合わせ" },
];

export default function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-line bg-white">
      <div className="container-page py-10">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="text-base font-black text-navy">{SITE_NAME}</p>
            <p className="mt-2 text-xs leading-relaxed text-muted">
              2026年（令和8年）税制改正に対応した、日本の手取り・年収の壁・副業税金・節税の無料シミュレーターです。
            </p>
          </div>
          <div>
            <p className="text-xs font-bold tracking-wide text-muted">シミュレーター</p>
            <ul className="mt-2 space-y-1">
              {NAV_ITEMS.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-sm font-semibold text-ink/80 hover:text-navy hover:underline">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-xs font-bold tracking-wide text-muted">サイト情報</p>
            <ul className="mt-2 space-y-1">
              {LEGAL_LINKS.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-sm font-semibold text-ink/80 hover:text-navy hover:underline">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-xs font-bold tracking-wide text-muted">お問い合わせ</p>
            <p className="mt-2 text-sm text-ink/80">
              <a href={`mailto:${CONTACT_EMAIL}`} className="font-semibold text-teal hover:underline">
                {CONTACT_EMAIL}
              </a>
            </p>
            <p className="mt-1 text-xs text-muted">入力内容はブラウザ内でのみ計算し、サーバーには保存しません。</p>
          </div>
        </div>

        <div className="mt-8 rounded-xl border border-line bg-canvas px-4 py-3 text-xs leading-relaxed text-muted">
          <p>
            <strong className="text-ink">免責事項：</strong>
            当サイトの計算結果は、公開されている公的資料に基づく
            <strong className="text-ink">参考用のシミュレーション</strong>
            であり、実際の税額・社会保険料は、国税庁・地方自治体・勤務先（事業主）の判断や手続き、各種控除の適用状況によって異なります。当サイトの数値を理由にした不利益・損害について、当サイトは責任を負いません。正式な税額は税務署・自治体・勤務先にご確認ください。
          </p>
        </div>

        <p className="mt-6 text-center text-xs text-muted">
          © {new Date().getFullYear()} {SITE_NAME} — 令和8年度税制改正（2026年12月1日施行）対応
        </p>
      </div>
    </footer>
  );
}
