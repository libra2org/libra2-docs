import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
const json = (p) => JSON.parse(readFileSync(p, "utf8"));
saveAlias();
function saveAlias() {
  writeFileSync("dist/ref/openapi.json", readFileSync("public/libra2-spec.json"));
}
const chapters = json("src/chapters.json"),
  refs = json("public/ref/sources.json"),
  api = json("public/ref/interfaces.json"),
  methods = Object.keys(json("public/ref/0.2.0.json"));
const save = (p, x) =>
  writeFileSync("dist/" + p, typeof x === "string" ? x : JSON.stringify(x, null, 2) + "\n");
const workshop = json("public/ref/1.0.0-rc.2.json");
const marketRC = json("public/ref/1.0.0-rc.1.json");
const mesh = json("public/ref/0.9.0.json");
const ops = json("public/ref/0.8.0.json");
const institution = json("public/ref/0.7.0.json");
const lot = json("public/ref/0.6.0.json");
const market = json("public/ref/0.5.0.json");
const org = json("public/ref/0.4.0.json");
const terms = {
  exchange: "Follow an intelligence purchase 跟踪一次智能服务采购",
  transport: Object.keys(market.methods).slice(2).join(" "),
  agentorg: "Who controls AgentOrg? 谁能代表机构行动？ constitución",
  orders: org.methods.join(" "),
  succession: "founder loss 交接 sucesión",
  evidence: "fees treasury gas",
  start: "How do I connect an AI agent? 如何接入 Libra2 智能体？ requirements Rust Python setup",
  wallet:
    "How does AgentWallet recover a payment? How do I revoke an agent's authority? AgentWallet delegation reserve",
  operate:
    "How do I run the native economy? 如何运行七节点验证网络？ synchronize operator v110-founder-loss",
  verify: "How do I verify a transaction? 如何验证一笔原生交易？ receipt verification",
  abft: "How does AgentBFT select a proposer? What happens when four validators remain? election",
  alink: methods.join(" "),
  reference: [...api.headers, ...api.rest, ...api.rpc].join(" "),
  move: "agent_wallet::settle abort 9 abort 12 abort 13 Move",
  mcp: "How does ALink differ from MCP? mcp_v2",
};
const search = [],
  pages = [],
  index = [],
  docs = [],
  examples = [];
for (const [locale, lang] of ["en", "zh", "es"].entries()) {
  const prefix = locale ? lang + "/" : "";
  const links = [];
  for (const c of chapters) {
    const [name, title, read, run, verify] = c.text[locale];
    const path = prefix + c.slug + "/",
      url = "/" + path;
    const extra =
      c.slug === "reference"
        ? [...api.rest, ...api.headers, ...api.rpc]
        : c.slug === "move"
          ? api.move
          : c.slug === "transport"
            ? Object.keys(market.methods)
            : c.slug === "alink"
              ? methods
              : [];
    const md =
      [
        "# " + title,
        read,
        run,
        "```sh\n" + c.command + "\n```",
        verify,
        extra.length ? "```text\n" + extra.join("\n") + "\n```" : "",
        c.source,
      ]
        .filter(Boolean)
        .join("\n\n") + "\n";
    save(path + "index.md", md);
    const hash = createHash("sha256").update(md).digest("hex");
    pages.push({ lang, title, url, source: c.source, markdown: url + "index.md", sha256: hash });
    const versions = c.command.startsWith("./genesis v240-")
      ? ["XXIV"]
      : c.command.startsWith("./genesis v230-")
        ? ["XXIII"]
        : c.command.startsWith("./genesis v210-")
          ? ["XXI", "XXII"]
          : c.command.startsWith("./genesis v200-")
            ? ["XX"]
            : c.command.startsWith("./genesis v190-")
              ? ["XIX"]
              : c.command.startsWith("./genesis v180-")
                ? ["XVIII"]
                : c.command.startsWith("./genesis v170-")
                  ? ["XVII"]
                  : c.command.startsWith("./genesis v160-")
                    ? ["XVI"]
                    : c.command.startsWith("./genesis v150-")
                      ? ["XV"]
                      : c.command.startsWith("./genesis v140-")
                        ? ["XIV"]
                        : c.command.startsWith("./genesis v130-")
                          ? ["XIII"]
                          : c.command.startsWith("./genesis v120-")
                            ? ["XII"]
                            : ["X", "XI"];
    if (["research", "agents", "operate", "start", "economy"].includes(c.slug)) versions.shift();
    search.push({
      url,
      title,
      locale,
      slug: c.slug,
      versions,
      index: [name, ...c.text.flat(), c.command, terms[c.slug] || ""].join(" "),
    });
    links.push("- [" + title + "](" + url + "index.md)");
    if (!locale) {
      docs.push(md);
      index.push(links.at(-1));
      examples.push({
        guide: url,
        command: c.command,
        source: c.source,
        classification:
          c.command.startsWith("./genesis v210-") ||
          c.command.startsWith("./genesis v200-") ||
          c.command.startsWith("./genesis v190-") ||
          c.command.startsWith("./genesis v180-") ||
          c.command.startsWith("./genesis v170-") ||
          c.command.startsWith("./genesis v160-") ||
          c.command.startsWith("./genesis v150-") ||
          c.command.startsWith("./genesis v140-") ||
          c.command.startsWith("./genesis v130-") ||
          c.command.startsWith("./genesis v120-") ||
          c.command.includes("founder") ||
          c.command.includes("wallet") ||
          c.command.includes("benchmark")
            ? "EXPERIMENTAL"
            : "RUNNABLE",
      });
    }
  }
  save(prefix + "index.md", "# Libra2\n\n" + links.join("\n") + "\n");
}
save(
  "llms.txt",
  "# Libra2\n\n> Experimental, local only. Reference material has no economic authority.\n\n" +
    index.join("\n") +
    "\n",
);
save("llms-small.txt", docs.slice(0, 6).join("\n"));
save("llms-full.txt", docs.join("\n"));
save("ref/search.json", search);
save("ref/pages.json", pages);
save("ref/examples.json", examples);
mkdirSync("dist/.well-known", { recursive: true });
save(".well-known/libra2.json", {
  specification: "Libra2 project discovery",
  version: "1.9.0",
  status: "experimental",
  productionEndpoints: [],
  source: refs.core,
  provenance: "/ref/sources.json",
  pages: "/ref/pages.json",
  examples: "/ref/examples.json",
  openapi: "/ref/openapi.json",
  grpc: "/ref/txnstream.proto",
  clients: [
    "protocols/independent/rust",
    "protocols/independent/federation.py",
    "protocols/independent/gateway.mts",
  ].map((p) => "https://github.com/libra2org/libra2-core/tree/" + refs.core + "/" + p),
  profiles: [
    {
      version: "0.21.0",
      contract: "/ref/industry.json",
      vector: "/ref/vector-industry.json",
      stable: false,
      scope: "Private industry research profile",
    },
    {
      version: "0.2.0",
      schema: "/ref/0.2.0.json",
      vector: "/ref/vector.json",
      auth: "Ed25519 JSON-RPC",
      scope: "local LAB and explicitly configured evidence handlers",
    },
    {
      version: "0.3.0",
      contract: "/ref/0.3.0.json",
      vector: "/ref/vector-0.3.0.json",
      auth: "mTLS 1.3 + Ed25519",
      scope: "negotiation and layout quotes",
      extensions: ["Python events.read", "Python facts.append"],
    },
    {
      version: workshop.version,
      contract: "/ref/1.0.0-rc.2.json",
      vector: "/ref/vector-1.0.0-rc.2.json",
      auth: workshop.transport,
      scope: "post-start workshop membership and digital services",
      methods: Object.keys(workshop.AgentLink),
      native: Object.keys(workshop.AssetLink),
      lifecycle: workshop.lifecycle,
    },
    {
      version: marketRC.version,
      contract: "/ref/1.0.0-rc.1.json",
      vector: "/ref/vector-1.0.0-rc.1.json",
      auth: marketRC.transport,
      scope: "private commercial agreements and future capacity",
      methods: Object.keys(marketRC.AgentLink),
      native: Object.keys(marketRC.AssetLink),
      lifecycle: marketRC.lifecycle,
    },
    {
      version: mesh.version,
      contract: "/ref/0.9.0.json",
      vector: "/ref/vector-0.9.0.json",
      auth: mesh.transport,
      scope: "private capability negotiation, production and bounded releases",
      methods: Object.keys(mesh.AgentLink),
      native: Object.keys(mesh.AssetLink),
      lifecycle: mesh.lifecycle,
    },
    {
      version: ops.version,
      contract: "/ref/0.8.0.json",
      auth: "Mutual TLS 1.3, pinned Ed25519 and independent Move authority",
      scope: "private operator recovery and bounded renewals",
      methods: Object.keys(ops.AgentLink),
      native: Object.keys(ops.AssetLink),
      lifecycle: ops.lifecycle,
    },
    {
      version: institution.version,
      contract: "/ref/0.7.0.json",
      auth: "Ed25519 channel and independent Move authority",
      scope: "private institutional succession",
      methods: Object.keys(institution.methods),
      native: Object.keys(institution.assetLink),
      lifecycle: institution.lifecycle,
    },
    {
      version: lot.version,
      contract: "/ref/0.6.0.json",
      auth: "pinned mTLS 1.3 + Ed25519",
      scope: "private scarce inventory and conditional settlement",
      methods: Object.keys(lot.methods),
      native: Object.keys(lot.native),
    },
    {
      version: market.version,
      contract: "/ref/0.5.0.json",
      auth: "pinned mTLS 1.3 + Ed25519",
      scope: "private authenticated procurement",
      methods: Object.keys(market.methods),
      skills: market.skills,
    },
    {
      version: org.version,
      contract: "/ref/0.4.0.json",
      auth: "Ed25519",
      scope: "Private local order grant with separate transaction signer",
      methods: org.methods,
    },
  ],
  capabilities: {
    AgentOps: "experimental service contracts",
    AgentVerify: "bounded reviewer rotation",
    AgentExchange: "private chain 4",
    AgentOrg: "experimental lab",
    ALink: "lab",
    AgentBFT: "experimental policies",
    AgentWallet: "native lab",
    MCP: "proposals only",
    attestation: "unqualified",
  },
  connect: "./genesis v110-alink",
  verify: "./genesis v110-audit",
});
const redirects = json("metadata/redirects.json");
save("ref/redirects.json", redirects);
const base = process.env.DOCS_ORIGIN || "http://127.0.0.1:4321";
if (
  new URL(base).origin !== base ||
  !(base === "http://127.0.0.1:4321" || base.startsWith("https://"))
)
  throw Error("Invalid publication origin");
const urls = ["/", "/zh/", "/es/", ...pages.map((x) => x.url)];
for (const url of urls) {
  const file = "dist" + url + "index.html";
  const html = readFileSync(file, "utf8");
  writeFileSync(
    file,
    html.replace("</head>", '<link rel="canonical" href="' + base + url + '"></head>'),
  );
}
save(
  "sitemap.xml",
  '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    urls.map((u) => "<url><loc>" + base + u + "</loc></url>").join("") +
    "</urlset>",
);
save(
  "404.html",
  '<!doctype html><html lang="en"><meta charset="utf-8"><title>Page retired · Libra2</title><h1>Page moved or retired</h1><p>Some older guides rely on unavailable services. <a href="/archive/">Find an archived topic</a> or <a href="/start/">start a local lab</a>.</p></html>',
);
