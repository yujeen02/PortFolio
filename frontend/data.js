import portfolio from "./portfolio.json" with { type: "json" };
import locales from "./translations.json" with { type: "json" };
export const { email, github } = portfolio;
export function content(lang) {
  const local = locales[lang];
  return {
    ...local,
    jobs: local.jobs ?? portfolio.jobs,
    projects: portfolio.projects.map((p) => ({
      ...p,
      ...local.projects?.[p.repo],
    })),
  };
}
export const { jobs, projects } = content("ko");
export function retrieve(q, lang = "ko") {
  const c = content(lang);
  const docs = [
    [c.career, c.jobs.map((j) => j.join(" ")).join("\n\n")],
    [c.contact, email + " · " + github],
    ...c.projects.map((p) => [
      [p.name, ...p.tags, p.keywords].join(" "),
      p.name + " · " + p.tags.join(", ") + "\n" + p.detail,
    ]),
    [
      c.issues,
      c.notice +
        "\n" +
        c.projects.map((p) => p.name + " — " + p.check).join("\n"),
    ],
  ];
  const query = q.toLowerCase();
  return (
    docs
      .map(([key, text]) => ({
        text,
        score: key
          .toLowerCase()
          .split(" ")
          .filter((k) => query.includes(k)).length,
      }))
      .filter((d) => d.score)
      .sort((a, b) => b.score - a.score)
      .slice(0, 2)
      .map((d) => d.text)
      .join("\n\n") || c.missing
  );
}
