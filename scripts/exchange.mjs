// An independent consumer of signed conversation exports and Core-verified history.
// Node never imports the service, signer, SDK or a private credential.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createPublicKey, createHash, verify } from "node:crypto";
import assert from "node:assert/strict";
const spec = JSON.parse(readFileSync(new URL("../public/ref/0.5.0.json", import.meta.url)));
const file = (name) => JSON.parse(readFileSync(join(process.argv[2], name + ".json")));
const pub = file("public"),
  dialogs = file("dialogs"),
  users = file("verified-users"),
  queues = file("queues");
const pin = file("pin");
function canonical(x) {
  if (Array.isArray(x)) return "[" + x.map(canonical).join(",") + "]";
  if (x && typeof x === "object")
    return (
      "{" +
      Object.keys(x)
        .sort()
        .map((k) => JSON.stringify(k) + ":" + canonical(x[k]))
        .join(",") +
      "}"
    );
  assert(typeof x === "string" ? /^[ -~]*$/.test(x) : Number.isSafeInteger(x) && x >= 0);
  return JSON.stringify(x);
}
const hash = (x) => createHash("sha256").update(canonical(x)).digest("hex");
function open(pkt, who) {
  const b = pkt.body;
  assert.equal(b.actor, who);
  assert.equal(b.domain, pin);
  const key = createPublicKey({
    key: Buffer.from("302a300506032b6570032100" + pub.peers[who].key, "hex"),
    type: "spki",
    format: "der",
  });
  assert(verify(null, Buffer.from(canonical(b)), key, Buffer.from(pkt.signature, "hex")));
  return b;
}
function exchange([q, r], client, server) {
  const a = open(q, client),
    b = open(r, server);
  assert.equal(a.to, server);
  assert.equal(a.version, spec.version);
  assert.equal(a.version, b.version);
  assert.equal(a.expires, b.expires);
  assert.equal(b.request, hash(q));
  assert(Object.hasOwn(spec.methods, a.method));
  return b.result;
}
function inspect(events, txs) {
  const pairs = new Set(),
    seen = new Set();
  const successful = txs.filter((t) => t.success && t.module === pub.target.slice(2));
  const num = (x) => Number(Buffer.from(x, "hex").readBigUInt64LE());
  let receipts = 0,
    review = 0,
    revenue = 0;
  for (const [buyer, frames] of Object.entries(events)) {
    const n = buyer.slice(-1),
      wallet = "wallet" + n;
    let current,
      count = 0;
    for (const [q, r] of frames) {
      const { method, params, to, id } = q.body;
      assert(!seen.has(id));
      seen.add(id);
      assert(["gate" + n, "spare" + n].includes(to));
      const value = exchange([q, r], buyer, to);
      if (!value.pair) continue;
      const peer = params.peer;
      const [forward] = value.pair;
      assert.deepEqual(forward.body.params, q);
      assert.equal(forward.body.method, "market.relay");
      const answer = exchange(value.pair, to, peer);
      if (method === "market.demand") {
        const job = open(answer, "customer").data;
        assert.equal(job.buyer, buyer);
        current = { key: hash(answer), job };
      } else if (method === "intent.authorize") {
        const ticket = open(answer, wallet).data;
        const agreement = params.input.agreement;
        assert.equal(ticket.terms, hash(agreement));
        assert.equal(ticket.id, current.key);
        const d = open(agreement, agreement.body.actor).data;
        assert.equal(d.price + d.fee, ticket.amount);
        assert.equal(d.id, current.key);
        assert(ticket.amount <= current.job.budget);
        Object.assign(current, { ticket, d });
      } else if (method === "delivery.produce") {
        const { d, job } = current;
        const result = open(answer, d.seller).data.result;
        assert.deepEqual(result.flat().sort(), job.items.slice().sort());
        result.forEach((bin, i) => assert(bin.reduce((x, y) => x + y, 0) <= (d.stock[i] ?? 100)));
        assert.deepEqual(result, queues[buyer][count]);
        current.artifact = hash(answer);
      } else if (method === "verification.check") {
        assert.equal(open(answer, "verifier").data.hash, current.artifact);
        current.proof = hash(answer);
      } else if (method === "recovery.inspect") {
        assert.equal(to, "spare" + n);
        const fact = open(answer, "observer").data;
        assert.equal(fact.id, current.key);
        assert.equal(fact.artifact, current.artifact);
        assert.equal(fact.status, "settled");
        current.confirmed = true;
      } else if (method === "delivery.consume" && !current.done) {
        const { key, confirmed, ticket, artifact, proof, d } = current;
        assert(confirmed);
        const stages = ["reserve", "deliver", "certify", "settle", "purchase"];
        const rows = successful.filter(
          (t) =>
            stages.includes(t.function) &&
            t.args[0] === pub.addresses[wallet].slice(2) &&
            t.args[t.function === "reserve" ? 2 : 1] === "20" + key,
        );
        assert.deepEqual(
          rows.map((x) => x.function),
          stages,
        );
        const [hold, delivery, cert, pay, sale] = rows;
        assert.equal(hold.args[3], "20" + ticket.terms);
        assert.equal(hold.args[4], pub.addresses[d.seller].slice(2));
        assert.equal(hold.args[5], pub.addresses.verifier.slice(2));
        assert.equal(hold.args[6], pub.addresses.customer.slice(2));
        assert.equal(num(hold.args[8]), d.price);
        assert.equal(num(hold.args[9]), d.fee);
        assert.equal(delivery.args[3], "20" + artifact);
        assert.equal(cert.args[3], "20" + proof);
        assert.equal(num(cert.args[4]), d.price);
        assert.equal(pay.args[2], hold.args[3]);
        assert.equal(sale.args[2], "20" + artifact);
        assert.equal(num(sale.args[3]), answer.sale);
        receipts += d.price;
        review += d.fee;
        revenue += answer.sale;
        current.done = true;
        count++;
      }
    }
    assert.equal(count, 2);
    assert.equal(queues[buyer].length, count);
    pairs.add(n);
  }
  assert.equal(pairs.size, 9);
  assert.equal(successful.filter((t) => t.function === "settle").length, 18);
  return { buyers: pairs.size, receipts, review, revenue };
}
console.log(inspect(dialogs, users));
const bad = structuredClone(dialogs);
bad.buyer0[0][0].body.domain = "changed";
assert.throws(() => inspect(bad, users));
const missing = users.filter((t) => t.function !== "purchase");
assert.throws(() => inspect(dialogs, missing));
const duplicate = users.concat(users.find((t) => t.function === "settle" && t.success));
assert.throws(() => inspect(dialogs, duplicate));
