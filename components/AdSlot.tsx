"use client";

import { useEffect, useRef } from "react";
import { ADSENSE_CLIENT } from "@/lib/site";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

type AdSlotProps = {
  /** 広告ユニットのスロットID（AdSense管理画面で作成後に設定） */
  slot?: string;
  format?: string;
  className?: string;
  label?: string;
};

/**
 * AdSense の広告枠。
 * ローダーは app/layout.tsx で読み込み済み、ads.txt は public/ads.txt。
 * slot を指定しない場合はレスポンシブ（自動サイズ）の枠として動作します。
 */
export default function AdSlot({ slot, format = "auto", className = "", label = "広告" }: AdSlotProps) {
  const pushed = useRef(false);

  useEffect(() => {
    if (pushed.current) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
      pushed.current = true;
    } catch {
      // AdSense スクリプトが未読込の場合は何もしない
    }
  }, []);

  return (
    <aside className={`my-8 ${className}`} aria-label={label}>
      <p className="mb-1 text-center text-[10px] font-bold tracking-widest text-muted/70">SPONSORED</p>
      <div className="overflow-hidden rounded-xl border border-line bg-white">
        <ins
          className="adsbygoogle block"
          style={{ display: "block" }}
          data-ad-client={ADSENSE_CLIENT}
          data-ad-format={format}
          data-full-width-responsive="true"
          {...(slot ? { "data-ad-slot": slot } : {})}
        />
      </div>
    </aside>
  );
}
