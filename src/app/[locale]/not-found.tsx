import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("NotFound");
  return { title: t("title"), robots: { index: false, follow: true } };
}

// 메뉴·버튼 없이 안내 문구만 보여주는 빈 화면 (서버 응답은 실제 404)
export default async function NotFound() {
  const t = await getTranslations("NotFound");
  return (
    <div className="dj-own">
      <main className="dj-nf flex min-h-screen items-center justify-center px-6 text-center">
        <h1 className="text-base font-medium tracking-wide text-white/80 md:text-lg">{t("title")}</h1>
      </main>
    </div>
  );
}
