// 뉴스 다국어: news.i18n(jsonb)에 { en:{title,body,player_name,to_team}, de:{...}, ja:{...} } 형태로 저장.
// 해당 언어 값이 비어 있으면 한국어 원문을 보여줍니다.
export type NewsTr = { title?: string; body?: string; player_name?: string; to_team?: string };
export type NewsI18n = Partial<Record<"en" | "de" | "ja", NewsTr>> | null | undefined;

export function localizeNews<T extends { title: string; body?: string | null; player_name?: string | null; to_team?: string | null; i18n?: NewsI18n }>(n: T, locale: string): T {
  const tr = (n.i18n && (n.i18n as Record<string, NewsTr>)[locale]) || null;
  if (!tr) return n;
  const pick = <V,>(v: string | undefined, orig: V) => (v && v.trim() ? v : orig);
  return {
    ...n,
    title: pick(tr.title, n.title),
    body: pick(tr.body, n.body ?? null),
    player_name: pick(tr.player_name, n.player_name ?? null),
    to_team: pick(tr.to_team, n.to_team ?? null),
  } as T;
}
