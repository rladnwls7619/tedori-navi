import { SOURCES } from "@/lib/site";

export default function SourceList({ className = "" }: { className?: string }) {
  return (
    <section className={`card p-5 ${className}`} aria-labelledby="sources-heading">
      <h2 id="sources-heading" className="text-base font-black text-navy">
        出典・参考資料
      </h2>
      <p className="mt-1 text-xs leading-relaxed text-muted">
        当サイトの計算は、次の公的資料の内容に基づいています（2026年12月時点で確認）。
      </p>
      <ul className="mt-3 space-y-1.5 text-xs leading-relaxed">
        {SOURCES.map((source) => (
          <li key={source.href}>
            <a
              href={source.href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-teal underline underline-offset-2 hover:text-navy"
            >
              {source.label}
            </a>
          </li>
        ))}
      </ul>
      <p className="mt-4 rounded-lg bg-canvas px-3 py-2 text-xs leading-relaxed text-muted">
        <strong className="text-ink">ご注意：</strong>
        参考用シミュレーションです。実際の税額は国税庁・自治体・勤務先の基準に従います。制度は改正されることがあるため、必ず上記の公式情報をご確認ください。
      </p>
    </section>
  );
}
