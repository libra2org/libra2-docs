// Read public proof exports only. No connection to a node, signer or wallet.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import assert from "node:assert/strict";
import { createPublicKey, createHash, verify } from "node:crypto";
import { pathToFileURL } from "node:url";
const spec = JSON.parse(readFileSync(new URL("../public/ref/0.4.0.json", import.meta.url)));
function canonical(x) {
  if (Array.isArray(x)) return "[" + x.map(canonical).join(",") + "]";
  if (x !== null && typeof x === "object")
    return (
      "{" +
      Object.keys(x)
        .sort()
        .map((k) => JSON.stringify(k) + ":" + canonical(x[k]))
        .join(",") +
      "}"
    );
  return JSON.stringify(x);
}
const hash = (x) => createHash("sha256").update(canonical(x)).digest("hex");
function signature(peer, message, sig) {
  assert.match(peer, /^[a-f0-9]{64}$/);
  assert.match(sig, /^[a-f0-9]{128}$/);
  const key = createPublicKey({
    key: Buffer.from("302a300506032b6570032100" + peer, "hex"),
    format: "der",
    type: "spki",
  });
  assert(verify(null, Buffer.from(canonical(message)), key, Buffer.from(sig, "hex")));
}
export function inspect(pin, org, publisher, orders, users) {
  const ids = new Set(),
    pairs = new Set();
  const payments = users.filter((t) => t.function === "pay" && t.success);
  const sales = orders.map((o) => {
    const { grant: g, steps, client, gateway } = o.conversation;
    const { terms: t } = o;
    assert.equal(t.org, org);
    assert.equal(o.amount, t.quote);
    assert.equal(o.id, hash([pin, t]));
    assert(!ids.has(o.id));
    ids.add(o.id);
    assert.equal(o.artifact, hash(o.bins));
    assert.deepEqual(g, [
      spec.version,
      pin,
      o.id,
      t.generation,
      g[4],
      g[5],
      g[6],
      hash(t),
      o.amount,
      o.artifact,
    ]);
    assert.notEqual(g[4], g[5]);
    assert.equal(steps.length, spec.methods.length);
    for (const [i, [req, s, tx, h, r]] of steps.entries()) {
      assert.deepEqual(req, [...g.slice(0, 6), i, spec.methods[i], ...g.slice(6)]);
      signature(g[4], req, s);
      signature(g[5], [req, s, spec.statuses[i], tx, h], r);
      assert.equal(h, i < 6 ? 0 : o.version);
      assert.equal(tx, i < 6 ? "0".repeat(64) : o.tx.slice(2));
    }
    const matches = payments.filter((u) => u.hash === o.tx && u.version === o.version);
    assert.equal(matches.length, 1);
    const u = matches[0];
    assert.equal(u.module, publisher.slice(2) + "::agent_org");
    assert.equal(u.sender, t.buyer.slice(2));
    assert.deepEqual(u.args.slice(0, 2), [org.slice(2), "20" + o.id]);
    assert.match(u.args[2], /^[a-f0-9]{16}$/);
    assert.equal(Buffer.from(u.args[2], "hex").readBigUInt64LE(), BigInt(o.amount));
    assert.deepEqual(u.args.slice(3), ["20" + o.artifact]);
    for (const piece of t.task.pieces) assert(Number.isSafeInteger(piece) && piece > 0);
    assert.deepEqual(o.bins.flat().sort(), [...t.task.pieces].sort());
    const sum = (xs) => xs.reduce((a, b) => a + b, 0);
    assert(o.bins.every((b) => b.length && sum(b) <= t.task.width));
    assert.equal(o.bins.length, Math.ceil(sum(t.task.pieces) / t.task.width));
    pairs.add(client + "/" + gateway);
    return { version: u.version, client, gateway, octas: o.amount };
  });
  assert.equal(payments.length, 9);
  assert.equal(sales.length, 9);
  for (const c of ["python", "rust", "typescript"])
    for (const g of ["python", "rust", "typescript"]) assert(pairs.has(c + "/" + g));
  return { sales, gas: users.reduce((total, u) => total + u.gas - u.refund, 0) };
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  assert(process.argv.length === 3, "Pass the path to a verified experiment directory");
  const read = (name) => JSON.parse(readFileSync(join(process.argv[2], name + ".json")));
  const result = read("outcome");
  const args = [
    read("pin"),
    result.organization,
    result.accounts.publisher,
    read("orders"),
    read("verified-users"),
  ];
  const summary = inspect(...args);
  for (const alter of [
    (a) => (a[0] = "0".repeat(64)),
    (a) => a[3][0].amount++,
    (a) => (a[3][1].conversation.steps[7][4] = "0".repeat(128)),
    (a) => a[3][1].conversation.steps.pop(),
    (a) => (a[4].find((t) => t.function === "pay" && t.success).args[2] = "00".repeat(8)),
  ]) {
    const bad = structuredClone(args);
    alter(bad);
    assert.throws(() => inspect(...bad));
  }
  console.log(JSON.stringify(summary, null, 2));
}
