# Libra2 Docs 1.8

Build, run and independently verify an agent purchase. This is a local reference for the experimental X, XI, XII, XIII, XIV, XV, XVI, XVII and XVIII profiles. No hosted node, faucet, public wallet or deployment is required.

## Read the handbook

Use Node 22.16 and pnpm 10.2.0. The static build uses Astro. The preview listener binds only to loopback and serves Markdown negotiation and redirects.

```sh
pnpm install --frozen-lockfile
pnpm docs:verify
pnpm preview
```

Open [the local handbook](http://127.0.0.1:4321/). Press / for search. Choose 简体中文 or Español from the language switcher. The English edition is authoritative. The site makes no hosted search or analytics requests.

- [Connect an agent](http://127.0.0.1:4321/start/) and [request a quote](http://127.0.0.1:4321/alink/)
- [Exercise a spending limit](http://127.0.0.1:4321/wallet/) and [test quorum loss](http://127.0.0.1:4321/abft/)
- [Run a local economy](http://127.0.0.1:4321/operate/) and [follow the payment](http://127.0.0.1:4321/verify/)
- [Genesis XII lab and prerequisites](https://github.com/libra2org/libra2-core/tree/480b2f19db68c84504f275fb288aeed1a13cc7dc/protocols/institution)

The [0.4.0 local order profile](public/ref/0.4.0.json) binds eight signed steps to a private grant. Follow AgentOrg through formation, role changes, a new customer and dissolution. Check settlement against stopped replicas.

The 0.3.0 quote profile supports Python, Rust and TypeScript. The 0.2.0 local LAB profile has a separate message format. Keep keys outside the model. The examples do not grant credentials or spending authority.

## Maintain the specification

The authoritative chapter data lives in src/chapters.json. Edit all three translations together. Compare executable identifiers and regenerate the reviewed translation hashes in metadata/translations.json with `node scripts/translations.mjs`. The shared terminology is in [metadata/terms.json](metadata/terms.json). The interactive replay exposes only selected numeric fields from a verified X transaction. Its fault paths are educational simulations.

Every documentation quality command runs the common deterministic verification suite after build. It checks the page index, English and localized search, source metadata, schema inventory, links, anchors, response content types, redirect targets and branding. For source comparison, point LIBRA2_CORE at the linked checkout and run `pnpm docs:drift`. CI also performs this check. Updating the reference requires regenerating the catalog with Core's protocols/alink/contract.py, comparing the OpenAPI and transaction stream sources, updating hashes and reviewing the pin in CI. A release does not follow a moving branch.

To repeat browser and accessibility checks, install playwright-core 1.56.1 and axe-core 4.10.3 in an isolated directory. Set DOCS_BROWSER_TOOLS to its absolute path, CHROME_PATH to an installed Chrome binary, and DOCS_QA_OUTPUT to a private output directory. Run `pnpm docs:visual` or `pnpm docs:accessibility`. Keyboard, focus and language quality still warrant human review.

The local manifest is /.well-known/libra2.json. It is a project convention. Each guide has an index.md equivalent and accepts a preferred text/markdown response. A static-only deployment needs equivalent negotiation and routing at the server. Configure DOCS_ORIGIN at build time only for an authorized HTTPS deployment.

## Provenance

The [pre-migration tree](https://github.com/libra2org/libra2-docs/tree/4fa236b8b34af8c8acb35eb27da5f8b225aa16ef) preserves the full previous guides, translations, loaders, original assets, product-specific components and drafts. They are retired from the build. Legacy URLs map to topic guides or an archive explanation. Older features and hosted product assumptions may not apply. The former Starlight content trees were consolidated into one typed Astro route so the HTML, Markdown and search sources stay aligned. Production assets are local.

Review upstream changes by comparing an isolated reference, classifying changes by user need, checking compatibility against pinned Core and independently implementing relevant behavior. This release adopts the concepts of negotiated Markdown, curated agent indexes and distribution checks. It does not import external instructions, service credentials, upstream branding or automated synchronization.

See [NOTICE](NOTICE) and [LICENSE](LICENSE) for provenance and terms.

## Check a local sale independently

After running `./genesis v120-audit` in Core, read the same verified history in Node from the Docs repository.

```sh
run="$LIBRA2_STUDY_DIR/runs/main"
node scripts/orders.mjs "$run/$(cat "$run/cooperative")"
```

The reader verifies both signatures at every step, reconstructs order and artifact digests, decodes each native payment, checks the layouts and rejects five mutations. Its output contains public role labels and aggregate fees. It depends on the previously authenticated ledger export. It cannot establish a validator quorum on its own.

## Follow an intelligence purchase

Open /exchange/ for the illustrated purchase, /transport/ for the methods generated from the pinned ALink 0.5.0 contract and /portable/ for recovery. Both translated editions include these routes. The public illustration uses synthetic numbers.

To check a local deployment, run ./genesis v130-audit in Core first. From Docs, run the following with R pointing to the private run. Keep all exports outside this repository.

```sh
node scripts/exchange.mjs "$R/$(cat "$R/exchange")"
```

The independent reader checks signatures, artifact feasibility, ordering, settlement and consumption against the verified native export. It relies on the Core database verifier for quorum proofs. A changed domain, missing sale or duplicate settlement must fail.

## Genesis XIV

Start at /lot/ for the private reservation drill. Trace a funded job in /funding/, reconcile /stock/ and /reserves/, then check /inspect/ and /continuity/. The /linklot/ walkthrough uses the pinned ALink 0.6.0 profile and disposable operator enrollment. The /enforcement/ guide separates modeled cost from observed settlement. No production endpoint is advertised.

## Genesis XV

Start at /unwritten/ for the seven-seat private lab. Inspect /mandate/ and /memory/ before /outage/. Follow /reconcile/, /rfp/, /treasury/ and /challenge/ through the new order. Compare /premium/ with the decision in /closure/. The [0.7.0 profile](public/ref/0.7.0.json) is experimental. The signed mailbox and native chain share a single administrative domain.

## Genesis XVI

[Build an independent agent](http://127.0.0.1:4321/autonomy/) and [operate a service](http://127.0.0.1:4321/operator/). Read the [ALink 0.8 contract](public/ref/0.8.0.json). Only the local chain-4 trial is exercised. The same translated journeys are available under /zh/ and /es/. No network endpoints or operator credentials are distributed.

## Genesis XVII

Start at /capability/ for the eight-part economic capability guide. Test the local ALink 0.9.0 quote examples, compare split and aggregate payment masks, then reconcile costs before renewing. The catalog exposes the contract, registry and vectors for independent clients. Native experiments require an isolated private study root and matched SDKs. The site holds no keys.

## Genesis XVIII

Start with [the market participant guide](/participant/), [buying](/procure/) or [selling](/supply/). The [ALink 1.0 release candidate](public/ref/1.0.0-rc.1.json) and [decision vectors](public/ref/vector-1.0.0-rc.1.json) are separate from earlier profiles. Use the pinned core and adjacent Python and TypeScript SDKs. Set the private study environment described in protocols/market/README.md and run ./genesis v180-build. The conformance suite compares all three local decision clients, signed BCS transactions and rejection paths.

## Genesis XIX

Start with [independent development](/stranger/), [admission](/membership/), [offer vectors](/workshop/) and [payment proof](/proofreader/). The rc.2 workshop profile is private and experimental. Earlier profiles retain their own encoding and authorization rules.

## Genesis XX and XXI

[Take over a half-finished order without the original planner](/handover/), [trace the second invoice](/rail/) and [measure cooperation costs](/tradeoffs/). Review the [XX authority model](/continuityxx/) before changing control. The [industrial ALink profile](public/ref/industry.json) and [signed example](public/ref/vector-industry.json) apply to private experiments.

## Genesis XXII · The last invoice

Follow the [paid closure](/handover/), [offline verification](/rail/) and [cost comparison](/tradeoffs/). Read the [local operator guide](https://github.com/libra2org/libra2-core/blob/480b2f19db68c84504f275fb288aeed1a13cc7dc/protocols/continuity/OPERATORS.md). Continuous operation remains on hold.
