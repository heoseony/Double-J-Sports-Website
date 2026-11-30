import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { supabase } from "@/lib/supabase";
import { SITE_URL, localePath } from "@/lib/seo";

export const revalidate = 3600;

// 검색 결과에 노출할 실제 내용이 있는 페이지만 담습니다. ("준비중" 페이지는 제외)
const STATIC_PATHS = ["/", "/about/greeting", "/about/vision", "/programs", "/coaches", "/locations", "/news", "/notices", "/gallery"];

function entry(path: string, lastModified?: string | Date): MetadataRoute.Sitemap[number] {
  const languages: Record<string, string> = {};
  for (const l of routing.locales) languages[l] = SITE_URL + localePath(l, path);
  return {
    url: SITE_URL + localePath(routing.defaultLocale, path),
    lastModified,
    alternates: { languages },
  };
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const list: MetadataRoute.Sitemap = STATIC_PATHS.map((p) => entry(p));
  try {
    const [news, notices, posts] = await Promise.all([
      supabase.from("news").select("id, created_at"),
      supabase.from("notices").select("id, created_at"),
      supabase.from("photo_posts").select("id, created_at"),
    ]);
    for (const r of news.data || []) list.push(entry(`/news/${r.id}`, r.created_at));
    for (const r of notices.data || []) list.push(entry(`/notices/${r.id}`, r.created_at));
    for (const r of posts.data || []) list.push(entry(`/gallery/${r.id}`, r.created_at));
  } catch {
    // 데이터를 못 가져와도 고정 페이지 목록은 제공합니다.
  }
  return list;
}
