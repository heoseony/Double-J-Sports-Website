import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getMessages, setRequestLocale, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import "../globals.css";
import { SITE_URL, OG_IMAGE } from "@/lib/seo";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const loc = hasLocale(routing.locales, locale) ? locale : routing.defaultLocale;
  const t = await getTranslations({ locale: loc, namespace: "Seo" });
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: t("siteName"), template: `%s | ${t("siteName")}` },
    description: t("home.description"),
    verification: { google: "x1B-wvsUaI-IY5GFg1oj0XscLjFMtKNunwrrorXR03U", other: { "naver-site-verification": "c0a57c69876dfb9ef34ecbb9ffac74c391b81981" } },
    openGraph: { siteName: t("siteName"), type: "website", images: [{ ...OG_IMAGE, alt: t("siteName") }] },
    twitter: { card: "summary_large_image", images: [OG_IMAGE.url] },
  };
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const messages = await getMessages();
  const siteName = (await getTranslations({ locale, namespace: "Seo" }))("siteName");
  const siteLd = JSON.stringify({ "@context": "https://schema.org", "@type": "WebSite", name: siteName, alternateName: ["Double J Sports", "더블제이 스포츠"], url: SITE_URL }).replace(/</g, "\\u003c");

  return (
    <html
      lang={locale}
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col">
        <script id="dj-embed" dangerouslySetInnerHTML={{ __html: "try{var d=document.documentElement,p=location.pathname,m=p.match(/^\\/(en|de|ja)(\\/.*)?$/),l=m?'/'+m[1]:'',r=m?(m[2]||'/'):p;if(self!==top){d.classList.add('dj-embed');if(r==='/'||r==='')top.location.replace(l+'/')}else if(r!=='/'&&r!==''&&r.indexOf('admin')<0){location.replace(l+'/?panel='+encodeURIComponent(r+location.hash))}}catch(e){}" }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: siteLd }} />
        <NextIntlClientProvider messages={messages}>
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
