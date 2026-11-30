import type { Metadata } from "next";
import Header from "@/components/Header";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("NotFound");
  return { title: t("title"), robots: { index: false, follow: true } };
}

export default async function NotFound() {
  const t = await getTranslations("NotFound");
  const links = [
    { href: "/", label: t("home") },
    { href: "/programs", label: t("programs") },
    { href: "/coaches", label: t("coaches") },
    { href: "/locations", label: t("locations") },
  ];
  return (
    <div>
      <Header />
      <main className="flex min-h-[460px] flex-col items-center justify-center gap-3 px-6 py-24 text-center">
        <p className="text-xs font-bold tracking-widest text-brand-blue">404</p>
        <h1 className="text-2xl font-bold text-brand-navy">{t("title")}</h1>
        <p className="max-w-md text-sm text-gray-500">{t("body")}</p>
        <nav className="mt-4 flex flex-wrap items-center justify-center gap-3">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="rounded-md border border-brand-navy px-4 py-2 text-sm font-bold text-brand-navy hover:bg-brand-navy hover:text-white"
            >
              {l.label}
            </Link>
          ))}
        </nav>
      </main>
    </div>
  );
}
