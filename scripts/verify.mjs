import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { createHash, verify, createPublicKey } from "node:crypto";
import { rank } from "../public/search.mjs";
const sha = (x) => createHash("sha256").update(x).digest("hex");
const read = (p) => readFileSync(p, "utf8"),
  json = (p) => JSON.parse(read(p));
const chapters = json("src/chapters.json"),
  sync = json("metadata/translations.json");
assert.equal(new Set(chapters.map((x) => x.slug)).size, 90);
for (const c of chapters) {
  assert.match(c.slug, /^[a-z]+$/);
  assert.equal(c.text.length, 3);
  if (c.command.startsWith("./genesis v230-") || c.command.startsWith("./genesis v240-")) {
    const dir = c.command.startsWith("./genesis v240-") ? "exit" : "standard";
    assert.match(c.source, new RegExp("^/ref/" + dir + "/(README|NATIVE|SPEC)\\.md\\.txt$"));
    assert.equal(
      sha(readFileSync("public" + c.source)),
      json("public/ref/sources.json").sha256[
        "protocols/" + dir + "/" + c.source.split("/").pop().slice(0, -4)
      ],
    );
  } else
    assert.match(c.source, /^https:\/\/github.com\/libra2org\/libra2-core\/blob\/[0-9a-f]{40}\//);
  assert.deepEqual(
    c.text.map((v) => sha(v.join("|"))),
    sync[c.slug],
    c.slug + " translation review required",
  );
  for (const v of c.text) {
    assert.equal(v.length, 5);
    assert(v.every((x) => x.trim().length));
  }
}
if (process.argv[2] === "navigation") {
  console.log("Navigation, translation hashes and sources verified");
  process.exit(0);
}
const { serve } = await import("./preview.mjs");
const pages = json("dist/ref/pages.json"),
  refs = json("dist/ref/sources.json"),
  search = json("dist/ref/search.json");
const catalog = json("dist/.well-known/libra2.json"),
  v2 = json("dist/ref/0.2.0.json"),
  v3 = json("dist/ref/0.3.0.json");
const replay = json("dist/ref/replay.json"),
  interfaces = json("dist/ref/interfaces.json");
assert.equal(replay.amount + replay.verification + replay.coordination, replay.principal);
assert.equal(catalog.source, refs.core);
assert.equal(catalog.productionEndpoints.length, 0);
assert.equal(v3.version, "0.3.0");
assert.equal(Object.keys(v2).length, 46);
for (const [op, method] of Object.entries(v2)) {
  assert(
    method.params &&
      method.role &&
      method.result &&
      method.retry &&
      method.example &&
      method.negative,
    op,
  );
}
assert.equal(search.length, 270);
assert.equal(pages.length, 270);
for (const ex of json("dist/ref/examples.json")) {
  assert.match(
    ex.command,
    /^(\.\/genesis v(?:1[1-9]|2[0134])0-[a-z-]+( e2p1c1| last| node held)?|python conformance.py --client typescript|python protocols\/alink\/mcp_v2.py --help|pnpm docs:verify)$/,
  );
}
for (const dir of [
  "llms.txt",
  "llms-small.txt",
  "llms-full.txt",
  "sitemap.xml",
  "ref/vector.json",
  "ref/0.3.0.json",
  "ref/0.4.0.json",
  "ref/0.5.0.json",
  "ref/0.8.0.json",
  "ref/1.0.0-rc.1.json",
  "ref/vector-1.0.0-rc.1.json",
  "ref/0.9.0.json",
  "ref/vector-0.9.0.json",
  "ref/0.7.0.json",
  "ref/0.6.0.json",
  "ref/txnstream.proto",
])
  assert(read("dist/" + dir).length > 80);
const orderProfile = json("dist/ref/0.4.0.json");
assert.equal(orderProfile.version, "0.4.0");
assert.equal(new Set(orderProfile.methods).size, 8);
assert.equal(orderProfile.statuses.length, orderProfile.methods.length);
assert.equal(orderProfile.semantics.length, orderProfile.methods.length);
assert.deepEqual(catalog.profiles.find((p) => p.version === "0.4.0").methods, orderProfile.methods);
assert.equal(search.filter((x) => x.versions.includes("XII")).length, 27);
const rc = json("dist/ref/1.0.0-rc.1.json");
const workshop = json("dist/ref/1.0.0-rc.2.json");
assert.equal(workshop.stable, false);
assert.equal(search.filter((x) => x.versions.includes("XIX")).length, 12);
assert.deepEqual(
  catalog.profiles.find((p) => p.version === workshop.version).native,
  Object.keys(workshop.AssetLink),
);
const marketRC = catalog.profiles.find((p) => p.version === "1.0.0-rc.1");
assert.deepEqual(marketRC.methods, Object.keys(rc.AgentLink));
assert.deepEqual(marketRC.native, Object.keys(rc.AssetLink));
assert.deepEqual(marketRC.lifecycle, rc.lifecycle);
assert.equal(search.filter((x) => x.versions.includes("XVIII")).length, 24);
assert.equal(rc.bounds.maxAgreements, 9);
assert.equal(rc.stable, false);
const mesh = json("dist/ref/0.9.0.json");
const meshProfile = catalog.profiles.find((p) => p.version === "0.9.0");
assert.deepEqual(meshProfile.methods, Object.keys(mesh.AgentLink));
assert.deepEqual(meshProfile.native, Object.keys(mesh.AssetLink));
assert.deepEqual(meshProfile.lifecycle, mesh.lifecycle);
assert.equal(search.filter((x) => x.versions.includes("XVII")).length, 24);
assert.equal(mesh.limits.tickets, 16);
assert.equal(mesh.registry.type, "array");
const ops = json("dist/ref/0.8.0.json");
const opsProfile = catalog.profiles.find((p) => p.version === ops.version);
assert.deepEqual(opsProfile.methods, Object.keys(ops.AgentLink));
assert.deepEqual(opsProfile.native, Object.keys(ops.AssetLink));
assert.equal(search.filter((x) => x.versions.includes("XVI")).length, 24);
assert.equal(ops.lifecycle.length, 13);
const institution = json("dist/ref/0.7.0.json");
assert.equal(institution.version, "0.7.0");
const current = catalog.profiles.find((p) => p.version === institution.version);
assert.deepEqual(current.methods, Object.keys(institution.methods));
assert.deepEqual(current.native, Object.keys(institution.assetLink));
assert.equal(search.filter((x) => x.versions.includes("XV")).length, 30);
assert.equal(current.lifecycle.length, 10);
const lot = json("dist/ref/0.6.0.json");
assert.equal(lot.version, "0.6.0");
const profile = catalog.profiles.find((p) => p.version === lot.version);
assert.deepEqual(profile.methods, Object.keys(lot.methods));
assert.deepEqual(profile.native, Object.keys(lot.native));
assert.equal(search.filter((x) => x.versions.includes("XIV")).length, 24);
assert.equal(catalog.version, "1.9.0");
const market = json("dist/ref/0.5.0.json");
assert.equal(market.version, "0.5.0");
assert.deepEqual(
  catalog.profiles.find((p) => p.version === market.version).methods,
  Object.keys(market.methods),
);
assert.equal(Object.keys(market.methods).length, 22);
assert.equal(Object.keys(market.skills).length, 5);
assert.equal(search.filter((x) => x.versions.includes("XIII")).length, 27);
for (const [key, v] of Object.entries(market.methods)) {
  assert.equal(v.positive.method, key);
  assert(
    v.endpoint &&
      v.caller &&
      typeof v.input === "string" &&
      v.output &&
      v.retry &&
      v.error &&
      v.idempotency &&
      v.evidence &&
      v.auth &&
      v.scope &&
      v.negative,
  );
}
assert.equal(search.filter((x) => x.versions.includes("XX")).length, 3);
assert.equal(search.filter((x) => x.versions.includes("XXI")).length, 9);
assert.equal(search.filter((x) => x.versions.includes("XXII")).length, 9);
const rail = json("dist/ref/vector-industry.json").consumer;
assert.equal(rail.assembled[1] + rail.kerf + rail.scrap + rail.offcut, rail.bar);
assert.equal(json("dist/ref/industry.json").stable, false);
assert.equal(json("dist/ref/industry.json").constraints.sponsorLifetimeGross, 3000000);
assert.equal(
  json("dist/ref/industry.json").contractSourceSHA256,
  refs.sha256["protocols/industry/workshop/sources/industry.move"],
);
const cases = {
  handover: ["v210-recovery", "v210-continuity", "v210-history"],
  continuityxx: ["v200-test"],
  forgottenorder: ["v240-forgotten-order"],
  righttoleave: ["v240-exit"],
  secondclient: ["v230-switch"],
  signedoffers: ["v230-discovery"],
  lot: ["Reserve a scarce resource", "预留稀缺资源"],
  exchange: ["Follow an intelligence purchase", "跟踪一次智能服务采购"],
  transport: ["recovery.inspect"],
  agentorg: ["Who controls AgentOrg?", "谁能代表机构行动？"],
  start: ["How do I connect an AI agent?", "如何接入 Libra2 智能体？"],
  wallet: ["How does AgentWallet recover a payment?", "How do I revoke an agent's authority?"],
  abft: ["What happens when four validators remain?", "How does AgentBFT select a proposer?"],
  verify: ["How do I verify a transaction?", "如何验证一笔原生交易？"],
  mcp: ["How does ALink differ from MCP?"],
  operate: ["How do I run the native economy?", "如何运行七节点验证网络？"],
  reference: ["X-Libra2-Chain-Id", "StreamTransactions"],
  move: ["agent_wallet::settle", "abort 13"],
  alink: ["link.negotiate", "service.quote"],
};
let queries = 0;
for (const [slug, terms] of Object.entries(cases))
  for (const term of terms) {
    assert.equal(rank(search, term, /\p{Script=Han}/u.test(term) ? 1 : 0)[0]?.slug, slug, term);
    queries++;
  }
const remote = process.env.LIBRA2_CORE;
if (remote) {
  for (const [rel, hash] of Object.entries(refs.sha256))
    assert.equal(sha(readFileSync(remote + "/" + rel)), hash, "drift in " + rel);
  for (const [dest, src] of [
    ["openapi", "api/doc/spec.json"],
    ["industry", "protocols/industry/spec.json"],
    ["vector-industry", "protocols/industry/vectors.json"],
    ["vector", "protocols/alink/docs/v2-vector.json"],
    ["0.3.0", "protocols/independent/spec.json"],
    ["0.8.0", "protocols/agentops/spec.json"],
    ["1.0.0-rc.2", "protocols/stranger/packet/spec.json"],
    ["vector-1.0.0-rc.2", "protocols/stranger/packet/vectors.json"],
    ["1.0.0-rc.1", "protocols/market/spec.json"],
    ["vector-1.0.0-rc.1", "protocols/market/vectors.json"],
    ["0.9.0", "protocols/mesh/spec.json"],
    ["vector-0.9.0", "protocols/mesh/vectors.json"],
    ["0.7.0", "protocols/unwritten/spec.json"],
    ["0.6.0", "protocols/lot/spec.json"],
    ["0.5.0", "protocols/exchange/spec.json"],
    ["0.4.0", "protocols/institution/spec.json"],
  ])
    assert.deepEqual(json("dist/ref/" + dest + ".json"), json(remote + "/" + src));
  assert.equal(
    read("dist/ref/txnstream.proto"),
    read(remote + "/protos/proto/libra2/txnstream/v1/txnstream.proto"),
  );
  const module = read(remote + "/libra2-move/framework/libra2-framework/sources/agent_wallet.move");
  for (const fn of interfaces.move) assert(module.includes(fn));
  for (const header of interfaces.headers)
    assert(read(remote + "/api/types/src/headers.rs").includes('"' + header + '"'));
  for (const file of ["BRIEF", "PROTOCOL", "ERRATA", "LIFECYCLE", "PROOFS"])
    assert.equal(
      read("dist/ref/stranger/" + file + ".md.txt"),
      read(remote + "/protocols/stranger/packet/" + file + ".md"),
    );
  console.log("Core source hashes verified", refs.core);
} else if (process.argv[2] === "drift")
  throw Error("Set LIBRA2_CORE to the pinned source checkout");
const urls = ["/", "/zh/", "/es/", ...pages.map((x) => x.url)];
for (const rel of readdirSync("dist", { recursive: true })) {
  if (!/\.(?:css|js|mjs|md|html|txt|svg|json|xml|proto)$/.test(rel)) continue;
  const raw = read("dist/" + rel);
  assert(!/aptos|x-aptos|0x1::aptos|api[_-]?key=|BEGIN PRIVATE KEY/i.test(raw), rel);
}
for (const row of pages) {
  const md = read("dist" + row.markdown);
  assert.equal(sha(md), row.sha256);
  assert.equal(md.split("```").length % 2, 1);
  assert(md.includes(row.source));
  if (row.source.startsWith("/ref/standard/") || row.source.startsWith("/ref/exit/")) {
    const rel =
      "protocols/" + row.source.split("/")[2] + "/" + row.source.split("/").pop().slice(0, -4);
    assert.equal(sha(readFileSync("dist" + row.source)), refs.sha256[rel]);
  } else {
    const rel = row.source.split(refs.historicalCore + "/")[1];
    assert(rel && (refs.historicalDigests[rel] || refs.sha256[rel]));
  }
}
const redirects = json("dist/ref/redirects.json");
const srv = serve().listen(0, "127.0.0.1");
await new Promise((r) => srv.once("listening", r));
const origin = "http://127.0.0.1:" + srv.address().port;
let links = 0;
try {
  for (const path of urls) {
    const response = await fetch(origin + path, { redirect: "manual" });
    assert.equal(response.status, 200, path);
    const body = await response.text();
    assert.match(body, /<html lang=/);
    assert(body.includes('rel="canonical"'));
    assert(body.includes('name="viewport"'));
    assert(body.includes('id="content"'));
    for (const [_, href] of body.matchAll(/(?:href|src)="([^"]+)"/g)) {
      if (
        href.startsWith("https://github.com/libra2org/") ||
        href.startsWith("http://127.0.0.1:4321") ||
        (process.env.DOCS_ORIGIN && href.startsWith(process.env.DOCS_ORIGIN))
      )
        continue;
      const u = new URL(href, origin + path);
      assert.equal(u.origin, origin);
      const target = "dist" + u.pathname + (u.pathname.endsWith("/") ? "index.html" : "");
      assert(existsSync(target), target);
      if (u.hash) assert(read(target).includes('id="' + u.hash.slice(1) + '"'));
      links++;
    }
    for (const accept of [
      "text/markdown",
      "text/html;q=0.4, text/markdown;q=1",
      "text/markdown;q=0, text/html",
    ]) {
      const res = await fetch(origin + path, { headers: { accept } });
      assert.equal(res.headers.get("vary"), "Accept");
      const md = !accept.includes("markdown;q=0");
      assert(res.headers.get("content-type").startsWith(md ? "text/markdown" : "text/html"));
      assert.equal(await res.text(), md ? read("dist" + path + "index.md") : body);
    }
  }
  for (const [from, to] of Object.entries(redirects)) {
    assert(urls.includes(to), from + " -> " + to);
    const res = await fetch(origin + from, { redirect: "manual" });
    assert.equal(res.status, 308, from);
    assert.equal(res.headers.get("location"), to);
  }
  assert.equal((await fetch(origin + "/removed/")).status, 404);
} finally {
  srv.close();
}
console.log(
  JSON.stringify({
    pages: urls.length,
    queries,
    links,
    redirects: Object.keys(redirects).length,
    methods: Object.keys(v2).length,
    sourceComparison: Boolean(remote),
  }),
);

assert.deepEqual(json("dist/ref/openapi.json"), json("dist/libra2-spec.json"));
function canonical(v) {
  if (Array.isArray(v)) return "[" + v.map(canonical).join(",") + "]";
  if (v && typeof v === "object")
    return (
      "{" +
      Object.keys(v)
        .sort()
        .map((k) => JSON.stringify(k) + ":" + canonical(v[k]))
        .join(",") +
      "}"
    );
  return JSON.stringify(v);
}
const vector = json("dist/ref/vector-0.3.0.json");
for (const { body, signature } of [vector.request, vector.response]) {
  const raw = Buffer.from("302a300506032b6570032100" + vector.publicKeys[body.actor], "hex");
  const key = createPublicKey({ format: "der", type: "spki", key: raw });
  assert(verify(null, Buffer.from(canonical(body)), key, Buffer.from(signature, "hex")));
  assert(
    !verify(
      null,
      Buffer.from(canonical({ ...body, domain: "other" })),
      key,
      Buffer.from(signature, "hex"),
    ),
  );
  assert(body.expires > vector.historicalTime && body.expires <= vector.historicalTime + 60);
}
assert.equal(vector.response.body.request, sha(canonical(vector.request)));
