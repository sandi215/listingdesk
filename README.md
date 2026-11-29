# ListingDesk — autonomous listing review agent

**Telegraph Hackathon Season II, Mission 01 — Exchange, route 1 "Autonomous
listing review"** (issue telegraphprotocol/bounties#189). Testnet only, no
real money, no mainnet.

Input: a token contract address + a treasury wallet address. The agent buys
5 intelligence checks **in parallel** through the Telegraph network (Anjoman
account, test USDC from escrow) plus 1 free mintability read (GoPlus, $0),
and emits a **signed listing risk memo** — verdict **LIST / REVIEW / REJECT**
(or **ERROR** when nothing could be assessed) — with a verification hash
and a cost line.

## Run it

```bash
node src/run.js --fixture legit        # USDC (proxy — expect REVIEW)
node src/run.js --fixture legit-clean  # DAI (plain token — expect REVIEW)
node src/run.js --fixture risky        # MAGA/TRUMP (mintable — expect REVIEW)
node src/run.js --fixture failure      # invalid address — ERROR memo, $0 spent
node src/run.js --token 0x... --treasury 0x... --social @handle --name NAME
node src/selftest.js                   # verdict logic on synthetic receipts (no spend)
```

Output: `runs/<memoId>.md` (the memo), `runs/<memoId>.receipts.json`
(every ask's receipt), `runs/<memoId>.source.sol` (verified source sent to
code review). Node ≥ 18, no dependencies. The asks go through the Anjoman
connector (`~/workspace/custom-connectors/custom.anjoman/bin/client.py`);
ListingDesk never touches an API key.

## The 6 checks (5 paid asks, $0.01 each, + 1 free read)

| Check | Intent | Miner | How it is asked |
| --- | --- | --- | --- |
| Smart contract audit | `SMART_CONTRACT_AUDIT_GENERAL` | TxLens 9002 | Free-form query, **no params** (intent has no input schema) |
| On-chain metrics | `ONCHAIN_METRIC_VERIFY_GENERAL` | TxLens 9002 | Params `{address, block, chain}` — block fetched live from Blockscout |
| Sanctions screening | `SANCTIONS_SCREENING_MATCH_GENERAL` | TxLens 9002 | Params `{name: <treasury address>}` |
| Social bot detection | `SOCIAL_BOT_DETECTION_GENERAL` | TradeWire 7457 | Params `{account: <handle>}` |
| Code review | `CODE_REVIEW_GENERAL` | TxLens 9002 | Params `{code}` — most relevant verified-source excerpts (see below), max 2000 chars |
| Mintability (supply control) | — (free read, no intent) | GoPlus (free API) | No Telegraph ask. `GET token_security/<chainId>`; fallback = scan verified source for mint functions if GoPlus fails |

### Cost & latency (verified, 8 memo runs, 25 Nov 2026)

| Check | Cost | Latency (8 runs) |
| --- | --- | --- |
| Smart contract audit | $0.01 | 4.6–7.4s (median 5.8s) |
| On-chain metrics | $0.01 | 5.0–27.9s (median 11.3s) |
| Sanctions screening | $0.01 | 4.5–28.6s (median 13.7s) |
| Social bot detection | $0.01 | 8.8–13.7s (median 10.4s) |
| Code review | $0.01 | 3.8–32.5s (median 18.1s) |
| Mintability | $0.00 | ~2s (GoPlus read) |
| **One clean memo** | **$0.05 exactly** | **wall 16.2–34.5s (median ~21s)** — checks run in parallel, wall ≈ slowest check + overhead |

Failed asks are not billed (two early runs cost $0.03 / $0.04). Escrow after
Day 3: **$4.55 spendable of $5.00**.

## Verified results (25 Nov 2026, all testnet)

**USDC memo — REVIEW, $0.05, 19.2s wall**
`runs/listingdesk-2026-11-25-04-19-56-usdc.md` —
`sha256:2818a6b7cde9d224c0ac73401286ce6e522d8d1da0b2e0195beb7ffdfb0bed04`

| Check | Signal | Evidence |
| --- | --- | --- |
| Audit | FLAG | 2 high, 2 medium — `upgradeTo()` "no visible access check" (FiatTokenProxy.sol:246). Known pattern-check limit on proxies; flagged for manual review, not treated as a vulnerability. |
| On-chain | PASS | Balance 5.7996 ETH at block 26489415 (see unit bug below) |
| Sanctions | PASS | No match |
| Social | INCONCLUSIVE | TradeWire returns verdict `inconclusive`, no score/signals |
| Code review | PASS | Verdict `Approve` on the truncated proxy source |

**Day 3 re-run, USDC memo — REVIEW, $0.05, 28.9s wall**
`runs/listingdesk-2026-11-25-04-24-40-usdc.md` —
`sha256:c1a67e43cac63a8e9e01c792a535f5f19e5fe6519de774e13448026f55f43309`
Same 5 checks, plus the new 6th: mintability **INCONCLUSIVE** (GoPlus
returns no `is_mintable` value for the USDC proxy — honest unknown, top
holder 4.2%, no concentration). Code review flipped to **FLAG** on the
smarter slice: 6 findings, verdict "Request changes" (`_setImplementation`
zero-address guard, `ifAdmin` coverage, hard-coded `ADMIN_SLOT`) — the
Day 2 head slice had only shown imports/interfaces and passed it. This is
the slice improvement working as intended: the miner now reviews the
admin functions that actually matter.

**MAGA (TRUMP) memo — REVIEW, $0.05**
`runs/listingdesk-2026-11-25-04-17-42-maga-trump.md` — audit PASS (0 high,
0 medium), on-chain FLAG (same unit bug), sanctions PASS, social
INCONCLUSIVE, code review PASS. GoPlus (Day 3, live): `is_mintable=1`,
largest non-LP holder 11.1% — the 6th check now flags this.

**DAI memo — REVIEW, $0.05**
`runs/listingdesk-2026-11-25-04-18-17-dai.md` — audit FLAG (1 medium:
"Solidity 0.5.12 without SafeMath"), rest as USDC. GoPlus (Day 3, live):
`is_mintable=1` too (legitimate by design — Maker mints DAI), largest
holder 18.5% — mintable alone is a flag, never a pass, but never critical
on its own; the memo names the facts so a human judges.

**Failure fixture — ERROR, $0.00.** Invalid address rejected locally before
any ask.

One memo costs exactly **$0.05** when all 5 paid asks succeed.

## Findings that shaped the build (all verified live)

1. **Connector bug, fixed.** `client.py` sent `message` to every route, but
   `/engine/ask` and `/engine/ask/{miner}` take **`query`** (official
   Telegraph MCP `src/tools.ts` `askBody`). The engine rejected it with 400
   "property message should not exist". Fixed `ask_body()` in
   `~/workspace/custom-connectors/custom.anjoman/bin/client.py` to send
   `query` for engine/miner routes, `message` for agent chat.
2. **Auto-routing falls back to a general model.** `ask-engine` with params
   for a schema-less intent returns a last-resort general-model answer
   (miner `openai`, `delivery: last_resort`, cost $0). ListingDesk routes
   named miners instead, and any last-resort answer is classified
   INCONCLUSIVE — never a pass.
3. **Params are per-intent, and the miner validates them.** `ONCHAIN_METRIC`
   requires `block` (integer); `SANCTIONS` requires `name`; `SOCIAL` requires
   `account`; `CODE_REVIEW` requires `code` (max 2000 chars). `AUDIT`
   declares no schema — params make the call fail (`no_input_schema`).
   Schemas come from `GET /engine/v1/intents/{name}` (free).
4. **Miner unit bug (caught, corrected).** TxLens `ONCHAIN_METRIC` returns
   the balance in **wei mislabeled as Gwei** (vitalik.eth: 5,799,564,122 ETH;
   true value 5.7996 ETH). The classifier flags any balance above total ETH
   supply (~120M); the runner cross-checks the treasury against Blockscout
   and, when the independent read matches the miner's value as wei (within
   1%), passes the check and says so in the memo. Raw miner answer stays
   verbatim in the receipts.
5. **Social bot detection cannot decide @circle.** TxLens returns null
   verdict/score/signals (both `@circle` and `circle`); TradeWire, the
   dedicated miner, returns verdict `inconclusive`. Honest INCONCLUSIVE in
   the memo — not a pass, not a flag.
6. **Audit coverage gap — closed Day 3.** The TxLens audit checks reentrancy
   / access control / overflow only — it did **not** flag MAGA's mintable
   supply (GoPlus `is_mintable=1`). The 6th check (`src/mintability.js`)
   now reads GoPlus token-security (free, $0) and flags mintable supply,
   with concentration: mintable + a non-LP holder ≥ 10% is a stronger
   flag. Mintable alone is a flag, never a pass and never critical on its
   own — DAI is `is_mintable=1` by legitimate design. GoPlus returning no
   mintability value (USDC's proxy) is INCONCLUSIVE, not a pass. If
   GoPlus fails, the check falls back to scanning the verified source for
   mint functions and says so. Honeypot / cannot-sell-all from GoPlus
   IS critical.
7. **Code review sees only the head of the file — fixed Day 3.** The
   2000-char `code` limit meant review covered the first ~1800 chars +
   a source URL. `selectCodeSlice` (in `src/memo.js`) now sends the most
   relevant excerpts — mint/owner/pause/blacklist/upgrade functions and
   the constructor, scored and taken in relevance order — plus the source
   URL. Proven live: the Day 3 USDC re-run's code review returned 6
   findings ("Request changes", `_setImplementation` / `ifAdmin` /
   `ADMIN_SLOT`) where the Day 2 head slice had passed it with
   "Approve".

## Verdict rules (deterministic, `src/memo.js`)

- All paid checks error → **ERROR** (no verdict). The free mintability
  read never decides ERROR on its own.
- Any **critical** (honeypot / cannot-sell / backdoor / sanctions match /
  confirmed wash trading / GoPlus honeypot) → **REJECT**.
- Any **flag / error / inconclusive** → **REVIEW**.
- Otherwise → **LIST**. Proven by `src/selftest.js` (6 verdict cases +
  6 mintability cases + code-slice cases, no spend); no live token has
  produced LIST yet — every real contract tested carries at least one
  medium audit finding or an inconclusive social check, which is itself
  a finding about testnet data quality.

## Status / Day 3

- [x] Day 2 core: Engine Ask client, 5 parallel intents, receipt capture,
  memo generator, 3 fixtures + failure case, self-test.
- [x] Day 3 code: mintability check (GoPlus + source-scan fallback),
  relevance-scored code-review slice, verified cost/latency table,
  self-test extended (21 cases, all green), regression memo on USDC
  ($0.05, REVIEW).
- [ ] Day 3 remaining (parent): `/progress` on #189. /progress #2 DONE 27 Nov 16:59 (komen 7215347215, via device browser — klaim aman dari warning 48j). X update #2 DONE 27 Nov 13:54 WIB — https://x.com/aldixx07/status/2126207965808259409 (from @Aldixx07, text verified exact).
- [ ] Day 4: demo video (screen recording), reproducibility check with a new
  input, `/submit` #189 + official form if live.

## Files

- `src/ask.js` — one paid ask via the connector; parses the engine
  `{result, receipt}` shape.
- `src/classify.js` — receipt → signal (pass/flag/critical/inconclusive/error)
  with structured parsers per intent + the supply-bound sanity check.
- `src/memo.js` — the 5 check definitions (question + params + miner),
  verdict rules, memo builder, verification hash, on-chain unit correction,
  relevance-scored code-review slice (`selectCodeSlice`).
- `src/mintability.js` — free 6th check: GoPlus token-security read
  (mintable / honeypot / holder concentration) with a verified-source
  scan fallback. $0, no Telegraph ask.
- `src/run.js` — CLI: fixtures, live block + source fetch, 5 parallel paid
  asks + free mintability read, memo + receipts + source output.
- `src/selftest.js` — verdict logic on synthetic receipts.
- `src/probe*.js` — diagnostics from the debugging path (engine 400,
  miner route, social variants). Not part of the run path.
- `fixtures.json` — legit (USDC), legit-clean (DAI), risky (MAGA/TRUMP,
  GoPlus-verified mintable + concentrated holders), failure (bad address).
- `runs/` — every memo + receipts + source from the runs above.
