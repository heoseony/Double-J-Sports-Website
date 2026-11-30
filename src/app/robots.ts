import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

// 공개 페이지는 모두 수집 허용, 관리자·API 경로만 제외합니다.
// (robots.txt 는 보안 수단이 아니므로 비공개 정보는 반드시 로그인/비밀번호로 보호해야 합니다.)
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/api/", "/news/admin", "/en/news/admin", "/de/news/admin", "/ja/news/admin"] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
