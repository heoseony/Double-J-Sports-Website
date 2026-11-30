import { pageMetadata } from "@/lib/seo";
import Header from "@/components/Header";
import { getTranslations } from "next-intl/server";

export default async function Page() {
  const t = await getTranslations("ComingSoon");
  return (
    <div>
      <Header />
      <main className="flex min-h-[400px] flex-col items-center justify-center gap-3 px-6 py-24 text-center">
        <p className="text-xs font-bold tracking-widest text-brand-blue">{t("pages.locationsDusseldorf.category")}</p>
        <h1 className="text-2xl font-bold text-brand-navy">{t("pages.locationsDusseldorf.title")}</h1>
        <p className="text-sm text-gray-500">{t("notice")}</p>
      </main>
    </div>
  );
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const c = await getTranslations({ locale, namespace: "ComingSoon" });
  // 준비중 페이지는 검색 결과에 나오지 않게 합니다 (내용이 채워지면 이 부분을 일반 제목·설명으로 바꾸세요)
  return pageMetadata(locale, null, "/locations/dusseldorf", { title: c("pages.locationsDusseldorf.title"), noindex: true });
}
