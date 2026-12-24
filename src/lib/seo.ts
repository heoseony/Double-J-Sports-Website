import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { routing } from "@/i18n/routing";

// 사이트 대표 주소. 도메인을 구매하면 Vercel 환경변수 NEXT_PUBLIC_SITE_URL 만 바꾸면 됩니다.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://double-j-sports-website.vercel.app").replace(/\/$/, "");

export const OG_IMAGE = { url: "/og-default.png", width: 1200, height: 630 };

const OG_LOCALE: Record<string, string> = { ko: "ko_KR", en: "en_US", de: "de_DE", ja: "ja_JP" };

// 언어 접두어 규칙: 기본 언어(ko)는 주소에 붙지 않고, 나머지는 /en /de /ja
export function localePath(locale: string, path: string): string {
  const p = path === "/" ? "" : path;
  return locale === routing.defaultLocale ? p || "/" : `/${locale}${p}`;
}

export function alternatesFor(locale: string, path: string) {
  const languages: Record<string, string> = {};
  for (const l of routing.locales) languages[l] = localePath(l, path);
  languages["x-default"] = localePath(routing.defaultLocale, path);
  return { canonical: localePath(locale, path), languages };
}

type Opts = { image?: string; ogType?: "website" | "article"; title?: string; description?: string; noindex?: boolean; noAlternates?: boolean };

// key: messages 의 Seo.<key>.title / description. key 가 null 이면 제목·설명은 opts 로 직접 지정.
export async function pageMetadata(locale: string, key: string | null, path: string, opts: Opts = {}): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: "Seo" });
  const siteName = t("siteName");
  const isHome = key === "home";
  const title = opts.title ?? (key ? t(`${key}.title`) : siteName);
  const description = opts.description ?? (key ? t(`${key}.description`) : t("home.description"));
  const url = localePath(locale, path);
  return {
    title: isHome ? { absolute: title } : title,
    description,
    alternates: opts.noAlternates || opts.noindex ? undefined : alternatesFor(locale, path),
    robots: opts.noindex ? { index: false, follow: true } : undefined,
    openGraph: {
      title: isHome ? title : `${title} | ${siteName}`,
      description,
      url,
      siteName,
      locale: OG_LOCALE[locale] || "ko_KR",
      type: opts.ogType ?? "website",
      images: opts.image ? [{ url: opts.image, alt: title }] : [{ ...OG_IMAGE, alt: siteName }],
    },
    twitter: {
      card: "summary_large_image",
      title: isHome ? title : `${title} | ${siteName}`,
      description,
      images: [opts.image ?? OG_IMAGE.url],
    },
  };
}

export function snippet(text: string | null | undefined, max = 150): string | undefined {
  if (!text) return undefined;
  const s = text.replace(/\s+/g, " ").trim();
  if (!s) return undefined;
  return s.length > max ? s.slice(0, max - 1) + "…" : s;
}
