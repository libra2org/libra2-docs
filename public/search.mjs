export function rank(rows, term, locale, component = "", version = "") {
  const norm = (s) => s.toLowerCase().replace(/[?？]/g, "").trim();
  const q = norm(term),
    words = q.split(/\s+/).filter((x) => x.length > 2);
  return rows
    .filter(
      (r) =>
        r.locale === locale &&
        (!component || r.slug === component) &&
        (!version || r.versions.includes(version)),
    )
    .map((r) => {
      const title = norm(r.title),
        body = norm(r.index);
      const score = !q
        ? 1
        : (title.includes(q) ? 50 : 0) +
          (body.includes(q) ? 35 : 0) +
          words.reduce((s, w) => s + (title.includes(w) ? 4 : body.includes(w) ? 1 : 0), 0);
      return { ...r, score };
    })
    .filter((x) => x.score)
    .sort((a, b) => b.score - a.score);
}
