import Link from "next/link";
import { NAV_ITEMS, SITE_NAME } from "@/lib/site";

export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/90 backdrop-blur">
      <div className="container-page">
        <div className="flex h-14 items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2" aria-label={`${SITE_NAME} ホーム`}>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-navy text-sm font-black text-white">
              テ
            </span>
            <span className="flex flex-col leading-none">
              <span className="text-[15px] font-black tracking-tight text-navy">{SITE_NAME}</span>
              <span className="mt-0.5 text-[10px] font-bold text-muted">2026年 税制改正対応</span>
            </span>
          </Link>
          <nav aria-label="メインメニュー" className="hidden md:block">
            <ul className="flex items-center gap-1">
              {NAV_ITEMS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="rounded-lg px-3 py-2 text-sm font-bold text-ink/80 transition hover:bg-canvas hover:text-navy"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <nav aria-label="ツールメニュー（モバイル）" className="md:hidden">
          <ul className="-mx-1 flex gap-1 overflow-x-auto pb-2">
            {NAV_ITEMS.map((item) => (
              <li key={item.href} className="shrink-0">
                <Link
                  href={item.href}
                  className="inline-block rounded-full border border-line px-3 py-1 text-xs font-bold text-ink/80"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
