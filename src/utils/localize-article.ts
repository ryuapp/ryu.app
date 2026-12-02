export function articleLanguage(url: URL, browserLanguage: string) {
  const explicit = url.searchParams.get("lang");
  if (explicit === "en" || explicit === "ja") return explicit;
  return browserLanguage.split("-")[0] === "ja" ? "ja" : "en";
}

export function localizeArticle(doc: Document, url: URL) {
  const bodies = doc.querySelectorAll<HTMLElement>("[data-article-lang]");
  if (!bodies.length) return;

  const lang = articleLanguage(url, navigator.language);
  doc.documentElement.dataset.articleLanguage = lang;
  doc.documentElement.lang = lang;
  for (const body of bodies) {
    if (body.dataset.articleLang !== lang) body.remove();
  }
  for (const link of doc.querySelectorAll<HTMLAnchorElement>("#markup a[lang]")) {
    if (link.lang === lang) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
}
