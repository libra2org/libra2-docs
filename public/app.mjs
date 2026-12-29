import { rank } from "./search.mjs";
const $ = (s) => document.querySelector(s),
  all = (s) => Array.from(document.querySelectorAll(s));
const { locale, route } = document.body.dataset;
const t = (...values) => values[Number(locale)];
const get = async (name) => (await fetch("/ref/" + name + ".json")).json();
function node(tag, parent, label, props = {}) {
  const el = document.createElement(tag);
  el.textContent = label;
  Object.assign(el, props);
  parent.append(el);
  return el;
}
function combo(parent, name, values, fn) {
  const label = node("label", parent, name);
  const sel = node("select", label, "");
  for (const [i, v] of values.entries()) node("option", sel, v, { value: String(i) });
  sel.onchange = fn;
  return sel;
}
$("#theme").onclick = () => {
  const d = document.documentElement.dataset;
  d.theme = d.theme === "dark" ? "light" : "dark";
  try {
    localStorage.setItem("libra2-theme", d.theme);
  } catch {}
};
$("#locale").onchange = (e) => location.assign(e.currentTarget.value);
if (matchMedia("(max-width:760px)").matches) $("details").open = false;
const query = $("#query"),
  dialog = $("dialog");
let index;
async function search() {
  index ??= await get("search");
  const hits = rank(index, query.value, Number(locale), $("#filter").value, $("#version").value);
  $("#results").replaceChildren();
  for (const item of hits) node("a", $("#results"), item.title, { href: item.url });
  if (!hits.length) node("p", $("#results"), t("No matches", "未找到结果", "Sin resultados"));
}
$("#search").onclick = () => {
  dialog.showModal();
  query.focus();
  search();
};
query.oninput = search;
$("#filter").onchange = search;
$("#version").onchange = search;
document.addEventListener("keydown", (e) => {
  if (
    !dialog.open &&
    !e.target.matches("input,select,textarea") &&
    (e.key === "/" || ((e.metaKey || e.ctrlKey) && e.key === "k"))
  ) {
    e.preventDefault();
    $("#search").click();
  }
});
const exp = $("#experiment"),
  result = $("#verdict");
if ($("#stage")) {
  const [r, source] = await Promise.all([get("replay"), get("sources")]);
  const actors = [
    "A",
    "B + C",
    "A",
    "A",
    "AgentWallet",
    "AgentWallet",
    "B",
    "D",
    "AgentWallet",
    "G",
    "ABFT",
    "ABFT",
    "Move",
    "ABFT",
    "F + G",
    "Consumer",
    "AgentWallet",
  ];
  const operations = [
    "agent.describe",
    "service.discover",
    "service.quote",
    "service.accept",
    "mandate",
    "reserve",
    "service.deliver",
    "service.verify",
    "sign",
    "submit",
    "get_valid_proposer",
    "order",
    "agent_wallet::settle",
    "ledger_info",
    "receipt.verify",
    "apply",
    "reconcile",
  ];
  const files = [
    "operator_x.py",
    "operator_x.py",
    "operator_x.py",
    "operator_x.py",
    "agent-wallet.rs",
    "agent-wallet.rs",
    "operator_x.py",
    "operator_x.py",
    "agent-wallet.rs",
    "vanish.py",
    "agent_election.rs",
    "agent_election.rs",
    "agent_wallet.move",
    "audit.py",
    "audit.py",
    "operator_x.py",
    "audit.py",
  ];
  const notes = t(
    "Pin the operator key|Read two offers|Bind the job and price|Choose layout B|Check limits and expiry|Hold principal once|Inspect the cut list|Recompute strip widths|Bind domain and purchase id|An acknowledgement can vanish|Choose an eligible leader|Five votes needed|Reject an occupied id|Check the certified root|Match hash and artifact|Insert once by id|Charge fees and close the hold",
    "固定运营密钥|读取两份报价|绑定任务与价格|选择 B 的布局|核对预算与到期时间|仅预留一次本金|检查切割清单|重新计算条带宽度|绑定部署与采购标识|提交确认可能丢失|选择合格提议者|需要五票|拒绝已占用的标识|检查已认证的账本根|核对哈希和交付物|按标识仅写入一次|扣除费用并解除预留",
    "Fija la clave|Lee dos ofertas|Vincula encargo y precio|Selecciona B|Revisa límites y plazo|Reserva una vez|Revisa el plano|Recalcula anchos|Vincula dominio e id|Puede perderse la respuesta|Elige proponente|Se requieren cinco votos|Rechaza id ocupado|Comprueba raíz|Coteja hash y entrega|Aplica una vez|Liquida comisiones",
  ).split("|");
  const faults = t(
    "Observed path|Hold funds. Look up the original hash.|Restore signed terms without signing rights.|Reload the durable outbox.|Resume through the pinned replacement.|Wait for quorum. Retain the hold.|Resume from stored state and verify.|Abort the second effect. Account for gas.|Require certified cancellation.|Quarantine until a valid proof arrives.|Replay from the waypoint and apply once.",
    "原始路径|保留预留，查询原哈希。|恢复已签条款，不授予签名权。|加载持久化发件箱。|通过已固定的备用网关继续。|等待法定人数并保留资金。|恢复存储状态后验证。|拒绝重复付款，计入手续费。|需要已认证的取消记录。|隔离至有效证明到达。|从检查点重放，仅应用一次。",
    "Ruta observada|Conserva la reserva y consulta el hash.|Restaura los términos sin permiso de firma.|Recupera la transacción persistida.|Usa la pasarela autorizada.|Espera al quórum.|Verifica tras recuperar.|Rechaza el duplicado e incluye gas.|Exige cancelación certificada.|Aísla hasta obtener prueba.|Reproduce y aplica una vez.",
  ).split("|");
  let step = 0;
  function render() {
    const box = $("#stage");
    box.replaceChildren();
    all("[data-step]").forEach((x, j) => x.setAttribute("aria-pressed", String(j === step)));
    node("h3", box, actors[step] + " / " + operations[step]);
    node("p", box, notes[step] + " · " + faults[Number($("#fault").value)]);
    const fault = Number($("#fault").value);
    const outcomes = [
      "",
      "UNKNOWN",
      "RECOVER_TERMS",
      "RELOAD_OUTBOX",
      "RESUME",
      "HALTED",
      "VERIFY_AGAIN",
      "ABORT_DUPLICATE",
      "REQUIRE_CANCELLATION",
      "QUARANTINE",
      "REPLAY",
    ];
    const stages = [
      "identity",
      "offer",
      "quote",
      "choice",
      "limits",
      "hold",
      "artifact",
      "verdict",
      "permit",
      "outbox",
      "election",
      "order",
      "effects",
      "ledger_info",
      "proof",
      "application",
      "balances",
    ];
    const authority = [
      "identity",
      "publish",
      "quote",
      "proposal",
      "mandate",
      "custody",
      "deliver",
      "verify output",
      "authorize",
      "relay",
      "propose",
      "vote",
      "Move",
      "certify",
      "verify ledger",
      "apply once",
      "audit",
    ];
    const view = {
      stage: step + 1,
      permission: authority[step],
      evidence: stages[step],
      quotedOctas: r.amount,
    };
    if (fault) {
      view.simulation = outcomes[fault];
      view.newPaymentAuthorized = false;
      view.releaseWithoutProof = false;
    } else {
      view.replay = r.source;
      view.heldOctas = step >= 5 && step < 16 ? r.principal : 0;
      if (step >= 10) view.epoch = r.epoch;
      if (step >= 13) view.version = r.version;
      if (step >= 14)
        Object.assign(view, {
          checkpoint: r.ledger_version,
          receipt: r.status,
          principal: r.principal,
          verifier: r.verification,
          coordination: r.coordination,
          gas: r.gas,
        });
      if (step >= 15) view.applications = 1;
    }
    node("pre", box, JSON.stringify(view, null, 2));
    const path = Object.keys(source.sha256).find((x) => x.endsWith("/" + files[step]));
    node("a", box, files[step] + " ↗", {
      href: "https://github.com/libra2org/libra2-core/blob/" + source.core + "/" + path,
    });
  }
  all("[data-step]").forEach(
    (b, j) =>
      (b.onclick = () => {
        $("#fault").selectedIndex = 0;
        step = j;
        render();
      }),
  );
  $("#fault").onchange = () => {
    step = [0, 9, 9, 8, 10, 11, 11, 12, 12, 14, 16][Number($("#fault").value)];
    render();
  };
  render();
}
if (route === "abft") {
  const seats = [];
  const history = [
    [5, 0, 1, 1],
    [8, 3, 2, 0],
    [2, 1, 3, 0],
    [7, 1, 1, 0],
    [5, 2, 0, 1],
    [6, 0, 0, 2],
    [2, 5, 2, 0],
  ];
  node(
    "p",
    exp,
    t(
      "Simulated prior epoch. Toggle seats to change availability. E1 and E2 show nine proposer opportunities using the same history.",
      "模拟上一纪元。切换席位改变在线状态。E1 和 E2 使用相同历史展示九次提议机会。",
      "Época anterior simulada. Cambia los nodos disponibles. E1 y E2 muestran nueve oportunidades con el mismo historial.",
    ),
  );
  const epoch = combo(exp, t("Epoch", "纪元", "Época"), ["2", "3", "4"], show);
  const controls = combo(
    exp,
    t("Polling and packing", "轮询与打包", "Sondeo y lotes"),
    ["P0 C0", "P1 C0", "P0 C1", "P1 C1"],
    show,
  );
  function show() {
    const count = seats.filter((b) => b.getAttribute("aria-pressed") === "true").length;
    result.textContent =
      count +
      " / 7  ·  " +
      (count >= 5
        ? t("Quorum possible", "可达法定人数", "Quórum posible")
        : t("Finality halted", "无法确认新的最终结果", "Sin finalidad")) +
      "\n" +
      ["E0 · native", "E1 · Beta(1,1)", "E2 · Beta(4,4)"][policy.selectedIndex] +
      "\n" +
      t("Threshold remains five.", "法定人数始终为五。", "El umbral sigue siendo cinco.");
    const prior = policy.selectedIndex === 2 ? 4 : 1,
      weight = prior === 4 ? 2 : 1;
    const e = epoch.selectedIndex + 2;
    const ranked = history
      .map(([ok, miss, newOk, newMiss], i) => {
        const a = ok + newOk * weight,
          b = miss + newMiss * weight;
        return { i, score: Math.floor(((a + prior) * 65536) / (a + b + 2 * prior)) };
      })
      .sort((a, b) => b.score - a.score || ((a.i - e + 7) % 7) - ((b.i - e + 7) % 7));
    const schedule = [...ranked, ranked[0], ranked[prior === 4 ? 2 : 1]];
    if (policy.selectedIndex > 0)
      result.textContent +=
        "\n" +
        schedule
          .map((x) => "V" + x.i + (seats[x.i].getAttribute("aria-pressed") === "true" ? "" : " ×"))
          .join(" → ");
    const mode = controls.selectedIndex;
    result.textContent +=
      "\n" +
      (mode % 2
        ? t("Adaptive local polling", "自适应本地轮询", "Sondeo adaptativo")
        : t("Stock polling", "默认轮询", "Sondeo normal")) +
      " · " +
      (mode > 1
        ? t("Expiry first", "到期优先", "Primero vence")
        : t("Stock packing", "默认打包", "Orden normal"));
  }
  const policy = combo(exp, t("Election", "选举", "Elección"), ["E0", "E1", "E2"], show);
  for (let i = 0; i < 7; i++) {
    const b = node("button", exp, "V" + i);
    seats.push(b);
    b.setAttribute("aria-pressed", String(i < 5));
    b.onclick = () => {
      b.setAttribute("aria-pressed", String(b.getAttribute("aria-pressed") !== "true"));
      show();
    };
  }
  show();
}
if (route === "wallet") {
  const names = t(
    "Vault|Reserve|Open holds|Principal|Fee budget|Max gas",
    "余额|储备|未结预留|本金|手续费预算|最大手续费",
    "Saldo|Reserva|Obligaciones|Principal|Presupuesto de gas|Gas máximo",
  ).split("|");
  const fields = [10000000000, 1000000000, 0, 1050000, 20000000, 158500].map((v, i) =>
    node("input", node("label", exp, names[i] + " · octas"), "", {
      inputMode: "numeric",
      value: String(v),
    }),
  );
  const status = combo(
    exp,
    t("Credential", "凭证", "Credencial"),
    ["ACTIVE", "REVOKED", "UNCERTAIN"],
    show,
  );
  function show() {
    if (!fields.every((f) => /^(0|[1-9][0-9]{0,15})$/.test(f.value))) {
      result.textContent = t("Invalid integer", "无效整数", "Entero inválido");
      return;
    }
    const [v, r, h, p, b, g] = fields.map((f) => BigInt(f.value));
    result.textContent =
      (status.selectedIndex === 2
        ? "QUARANTINE"
        : status.selectedIndex === 0 &&
            r >= 1000000000n &&
            p > 150000n &&
            p <= 10150000n &&
            p + h <= 50000000n &&
            g <= b &&
            v >= r + h + p
          ? "WITHIN LIMITS"
          : "REFUSE") +
      "\n" +
      t("Available before", "当前可用", "Disponible antes") +
      " " +
      String(v - r - h) +
      " octas";
  }
  fields.forEach((f) => (f.oninput = show));
  show();
}
if (route === "alink") {
  const methods = await get("0.2.0"),
    keys = Object.keys(methods);
  function valid(rule, v) {
    if (rule.oneOf) return rule.oneOf.filter((s) => valid(s, v)).length === 1;
    if ("const" in rule) return v === rule.const;
    const kind = Array.isArray(v)
      ? "array"
      : v === null
        ? "null"
        : Number.isSafeInteger(v)
          ? "integer"
          : typeof v;
    if (![rule.type].flat().includes(kind)) return false;
    if (kind === "integer")
      return v >= (rule.minimum ?? 0) && v <= (rule.maximum ?? Number.MAX_SAFE_INTEGER);
    if (kind === "string") return !rule.pattern || new RegExp(rule.pattern).test(v);
    if (kind === "array") return !rule.contains || v.some((x) => valid(rule.contains, x));
    if (kind !== "object" || !rule.properties) return true;
    return (
      rule.required.every((k) => Object.hasOwn(v, k)) &&
      Object.keys(v).every(
        (k) => Object.hasOwn(rule.properties, k) && valid(rule.properties[k], v[k]),
      )
    );
  }
  const select = combo(exp, "ALink 0.2.0", keys, load);
  const vector = await get("vector-0.3.0");
  const info = node("details", exp, "");
  node(
    "summary",
    info,
    t(
      "ALink 0.3.0 · signed quote fixture",
      "ALink 0.3.0 · 签名报价样例",
      "ALink 0.3.0 · ejemplo firmado",
    ),
  );
  node("pre", info, JSON.stringify(vector, null, 2));
  const editor = node("textarea", node("label", exp, "params"), "", { maxLength: 4096 });
  const bad = node("button", exp, t("Invalid example", "无效示例", "Ejemplo inválido"));
  bad.onclick = () => load(true);
  node("button", exp, t("Reset", "重置", "Restablecer")).onclick = () => load();
  const describe = node("details", exp, "");
  node("summary", describe, t("Schemas", "结构定义", "Esquemas"));
  const schema = node("pre", describe, "");
  function check() {
    const m = methods[keys[select.selectedIndex]];
    let ok = false;
    try {
      ok = editor.value.length <= 4096 && valid(m.params, JSON.parse(editor.value));
    } catch {}
    result.textContent = (ok ? "VALID SHAPE" : "INVALID") + " · " + m.role + " · " + m.retry;
    schema.textContent = JSON.stringify({ params: m.params, result: m.result }, null, 2);
  }
  function load(invalid) {
    const m = methods[keys[select.selectedIndex]];
    editor.value = JSON.stringify(invalid === true ? m.negative : m.example, null, 2);
    check();
  }
  editor.oninput = check;
  select.selectedIndex = keys.indexOf("service.quote");
  load();
}

if (route === "exchange") {
  const budget = $("#budget"),
    result = $("#decision");
  const stages = t(
    "Demand|Local baseline|Offers|Counteroffer|Reserve|Review|Gateway loss|Reconcile",
    "需求|本地基线|报价|还价|预留|复核|网关消失|对账",
    "Pedido|Cálculo local|Ofertas|Contraoferta|Reserva|Revisión|Pérdida de pasarela|Conciliación",
  ).split("|");
  const notes = [
    t(
      "Cut lengths 56, 61 and 68. Each fresh bar holds 100.",
      "切割长度为 56、61、68，每根新料可用长度为 100。",
      "Corta piezas de 56, 61 y 68. Cada barra nueva mide 100.",
    ),
    t(
      "No pair fits together. Three new bars are needed.",
      "任意两件都不能合并，需要三根新料。",
      "Ningún par cabe junto. Hacen falta tres barras nuevas.",
    ),
    t(
      "Mill asks 280,000. Yard asks 310,000. Both require 80,000 for review.",
      "Mill 报价 280,000，Yard 报价 310,000，另需复核费 80,000。",
      "Mill pide 280 000 y Yard 310 000. La revisión cuesta 80 000.",
    ),
    t(
      "Mill signs a lower quote of 271,600. The buyer checks the new terms.",
      "Mill 签署新报价 271,600，买方核对更新的条款。",
      "Mill firma una rebaja a 271 600. El comprador revisa el acuerdo.",
    ),
    t(
      "Reserve 351,600 including review. No artifact exists yet.",
      "含复核费共预留 351,600。此时尚未生成交付物。",
      "Se reservan 351 600 con revisión. El resultado aún no existe.",
    ),
    t(
      "Offcuts 70, 80 and 90 hold all three pieces. The reviewer checks dimensions and signs the result.",
      "余料 70、80、90 可以容纳三件。复核方核对尺寸后签署结果。",
      "Los retales de 70, 80 y 90 bastan. El revisor comprueba cada medida y firma.",
    ),
    t(
      "The gateway vanished after submission. Keep the funds reserved while evidence is missing.",
      "提交后网关消失。证据不足时继续保留资金。",
      "Desaparece la pasarela tras enviar el pago. Se mantiene la reserva mientras falten pruebas.",
    ),
    t(
      "A fresh gateway finds one payment. Verify the certified ledger before counting one sale. A bounty of 1,200,000 leaves 848,400 before gas.",
      "替补网关找到一笔付款。核对已证明的账本后只计一次销售。奖励 1,200,000，扣除支出后燃气费前剩余 848,400。",
      "Otra pasarela encuentra un pago. Verifica el historial certificado antes de contar una venta. Una recompensa de 1 200 000 deja 848 400 antes del gas.",
    ),
  ];
  const stage = combo($("#choose"), t("Stage", "阶段", "Etapa"), stages, render);
  function render() {
    const i = stage.selectedIndex,
      no = i >= 4 && Number(budget.value) < 351600;
    $(".purchase output").textContent = Number(budget.value).toLocaleString();
    result.dataset.result = no ? "declined" : i === 7 ? "settled" : "open";
    result.replaceChildren();
    node("h3", result, no ? t("Declined", "放弃采购", "Rechazado") : stages[i]);
    node(
      "p",
      result,
      no
        ? t(
            "Below 351,600. No payment or consumption.",
            "低于 351,600，不付款也不消费。",
            "Menos de 351 600. Sin pago ni consumo.",
          )
        : notes[i],
    );
    $(".cut-bars").classList.toggle("available", !no && i >= 5);
  }
  budget.oninput = render;
  render();
}
