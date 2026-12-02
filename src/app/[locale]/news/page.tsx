/* eslint-disable @next/next/no-img-element */
import { pageMetadata } from "@/lib/seo";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { supabase } from "@/lib/supabase";
import { getTranslations, getLocale } from "next-intl/server";
import { localizeNews, type NewsI18n } from "@/lib/newsI18n";
import { Link } from "@/i18n/navigation";

export const revalidate = 60;

type News = {
  id: string;
  category: "transfer" | "national" | "etc";
  title: string;
  player_name: string | null;
  from_team: string | null;
  to_team: string | null;
  photos: string[];
  created_at: string;
  featured?: boolean;
  i18n?: NewsI18n;
};

const CATS = ["transfer", "national", "etc"] as const;

export default async function NewsPage({ searchParams }: { searchParams: Promise<{ c?: string }> }) {
  const { c } = await searchParams;
  const t = await getTranslations("News");
  const locale = await getLocale();
  const active = CATS.find((x) => x === c);

  let q = supabase
    .from("news")
    .select("id, category, title, player_name, from_team, to_team, photos, created_at, featured, i18n")
    .order("created_at", { ascending: false });
  if (active) q = q.eq("category", active);
  const { data, error } = await q;
  if (error) console.error(error);
  const all = ((data || []) as News[]).map((n) => localizeNews(n, locale));
  const featured = active ? undefined : all.find((n) => n.featured);
  const items = featured ? all.filter((n) => n !== featured) : all;

  const tab = (on: boolean) =>
    `rounded-full border px-4 py-2 text-sm font-semibold transition ${on ? "border-white bg-[#ffffff] text-[#06101f]" : "border-gray-200 text-gray-600 hover:border-brand-blue hover:text-brand-blue"}`;

  return (
    <div>
      <Header />
      <section className="px-6 py-16 md:px-16 md:py-24">
        <p className="text-sm font-bold tracking-widest text-brand-blue">NEWS</p>
        <h1 className="mt-3 text-4xl font-black leading-tight text-gray-900 md:text-5xl">{t("heading")}</h1>
        <div className="mt-8 flex flex-wrap gap-2">
          <Link href="/news" className={tab(!active)}>{t("categories.all")}</Link>
          {CATS.map((k) => (
            <Link key={k} href={`/news?c=${k}`} className={tab(active === k)}>{t(`categories.${k}`)}</Link>
          ))}
        </div>
      </section>

      <section className="px-6 pb-24 md:px-16">
        {featured && (
          <Link
            href={`/news/${featured.id}`}
            className="group relative mb-8 flex min-h-[200px] flex-col justify-center overflow-hidden rounded-xl border border-white/15 bg-[radial-gradient(circle_at_85%_40%,#14336b_0,#0b1a33_55%,#08142a)] p-6 text-white md:min-h-[260px] md:p-10"
          >
            {featured.photos[0] ? (
              <img src={featured.photos[0]} alt="" className="absolute inset-y-0 right-0 h-full w-full object-cover opacity-35 transition duration-500 group-hover:scale-105 md:w-3/5 md:opacity-60 [mask-image:linear-gradient(to_left,#000_45%,transparent)]" />
            ) : (
              <img src="/images/intro/logo.webp" alt="" className="absolute right-8 top-1/2 hidden w-28 -translate-y-1/2 opacity-25 md:block" />
            )}
            <div className="relative md:max-w-[58%]">
              <p className="text-[11px] font-bold tracking-widest text-[#e5484d]">{t(`categories.${featured.category}`)}</p>
              <h2 className="mt-3 text-2xl font-extrabold leading-tight md:text-4xl">{featured.title}</h2>
              {featured.player_name && (
                <p className="mt-3 text-sm text-white/65">
                  {featured.player_name}
                  {featured.category === "transfer" && (featured.from_team || featured.to_team) && <> · {featured.from_team && featured.to_team ? `${featured.from_team} → ${featured.to_team}` : featured.to_team || featured.from_team}</>}
                  {featured.category === "national" && featured.to_team && <> · {featured.to_team}</>}
                </p>
              )}
              <p className="mt-5 text-[11px] font-bold tracking-widest">{t("more")} →</p>
            </div>
          </Link>
        )}
        {featured && items.length > 0 && <h2 className="mb-5 text-2xl font-extrabold tracking-tight text-gray-900 md:text-3xl">{t("latest")}</h2>}
        {items.length === 0 && !featured ? (
          <p className="py-16 text-center text-gray-400">{t("empty")}</p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((n) => (
              <Link key={n.id} href={`/news/${n.id}`} className="group overflow-hidden rounded-lg border border-gray-200 bg-white transition hover:shadow-lg">
                <div className="aspect-[4/3] overflow-hidden bg-gray-100">
                  {n.photos[0] && (
                    <img src={n.photos[0]} alt="" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                  )}
                </div>
                <div className="p-5">
                  <span className="text-xs font-bold tracking-wider text-brand-blue">{t(`categories.${n.category}`)}</span>
                  <h2 className="mt-2 text-lg font-bold leading-snug text-gray-900">{n.title}</h2>
                  {n.category === "transfer" && n.player_name && (
                    <p className="mt-2 text-sm text-gray-600">
                      {n.player_name}
                      {(n.from_team || n.to_team) && <> · {n.from_team && n.to_team ? `${n.from_team} → ${n.to_team}` : n.to_team || n.from_team}</>}
                    </p>
                  )}
                  <p className="mt-3 text-xs text-gray-400">{new Date(n.created_at).toLocaleDateString("ko-KR")}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
      <Footer />
    </div>
  );
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return pageMetadata(locale, "news", "/news");
}
