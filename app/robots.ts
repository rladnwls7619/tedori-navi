import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/"],
      },
      {
        userAgent: "Mediapartners-Google",
        allow: "/",
      },
      {
        userAgent: "AdsBot-Google",
        allow: "/",
      },
    ],
    // `host` は Yandex 独自拡張で、Bing の robots.txt テスターではエラー判定になるため出力しない
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
