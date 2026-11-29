// run.js — ListingDesk memo runner (CLI).
// Usage:
//   node src/run.js --fixture legit|risky|failure|legit-clean
//   node src/run.js --token 0x... --treasury 0x... --social @handle --name NAME [--chain ethereum]
// Fires the 5 paid intents in parallel via ask-miner (each check names its
// miner in memo.js CHECKS — TxLens 9002 for four, TradeWire 7457 for
// social) plus 1 free mintability read (GoPlus, $0 — see mintability.js),
// classifies each answer, builds the memo and saves memo + receipts under
// runs/.
//
// Why ask-miner, not ask-engine: the auto-routed engine ask falls back to
// a general model ("last resort") for these schema-less intents, and the
// engine rejects params for them ("no_input_schema"). A named TxLens call
// with a free-form query returns a real structured answer + a paid receipt.
// See docs in README.md.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { askEngine } from "./ask.js";
import { classify } from "./classify.js";
import { buildMemo, CHECKS, applyOnchainCorrection } from "./memo.js";
import { checkMintability } from "./mintability.js";

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const RUNS_DIR = join(ROOT, "runs");

const TXLENS_ID = "9002";
const FIXTURES = JSON.parse(
  readFileSync(new URL("../fixtures.json", import.meta.url), "utf8")
);

function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith("--")) out[a.slice(2)] = argv[i + 1] ?? true;
  }
  return out;
}

function isAddress(s) {
  return typeof s === "string" && /^0x[0-9a-fA-F]{40}$/.test(s);
}

function slug(s) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

const args = parseArgs(process.argv.slice(2));
let token;
if (args.fixture) {
  const f = FIXTURES[args.fixture];
  if (!f) {
    console.error(`Unknown fixture: ${args.fixture} (known: ${Object.keys(FIXTURES).join(", ")})`);
    process.exit(2);
  }
  token = f;
} else {
  token = {
    token: args.token,
    tokenName: args.name || args.token,
    treasury: args.treasury,
    social: args.social || "unknown",
    chain: args.chain || "ethereum",
  };
}

const startedAt = new Date().toISOString();
const memoId = `listingdesk-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-")}-${slug(token.tokenName)}`;

// Failure case: invalid address format -> clean ERROR memo, $0 spent.
if (!isAddress(token.token) || !isAddress(token.treasury)) {
  const bad = !isAddress(token.token) ? `token ${token.token}` : `treasury ${token.treasury}`;
  const memo = [
    `# ListingDesk memo — ${token.tokenName} (${token.token})`,
    "",
    `- Memo ID: ${memoId}`,
    `- Token: \`${token.token}\` on ${token.chain || "ethereum"}`,
    `- Treasury wallet: \`${token.treasury}\``,
    `- Run: ${startedAt}`,
    "",
    "## Verdict: ERROR",
    "",
    `Input validation failed: \`${bad}\` is not a valid 0x address (expected 0x + 40 hex chars). No intelligence was purchased and no test USDC was spent.`,
    "",
    "## Cost",
    "",
    "Total paid: **0.0000 test USDC**.",
    "",
  ].join("\n");
  mkdirSync(RUNS_DIR, { recursive: true });
  const base = join(RUNS_DIR, memoId);
  writeFileSync(base + ".md", memo + "\n");
  writeFileSync(
    base + ".receipts.json",
    JSON.stringify({ memoId, verdict: "ERROR", token, error: `invalid address: ${bad}`, spentUsdc: 0 }, null, 2) + "\n"
  );
  console.log(memo);
  console.log(`\nSaved: runs/${memoId}.md + .receipts.json (spent $0.00)`);
  process.exit(0);
}

console.log(`ListingDesk memo ${memoId}`);
console.log(`Token ${token.tokenName} ${token.token} | treasury ${token.treasury} | social ${token.social}`);

// Context the checks need (free reads, no spend):
// - current Ethereum block (ONCHAIN_METRIC_VERIFY requires a block number)
// - verified source of the token (CODE_REVIEW requires actual code)
async function fetchJson(url, label) {
  const res = await fetch(url, { headers: { "User-Agent": "ListingDesk/0.1" } });
  if (!res.ok) throw new Error(`${label}: HTTP ${res.status}`);
  return res.json();
}

let blockNumber;
try {
  const stats = await fetchJson("https://eth.blockscout.com/api/v2/stats", "Blockscout stats");
  blockNumber = Number(stats.total_blocks) - 5;
  if (!Number.isInteger(blockNumber) || blockNumber <= 0) throw new Error("bad total_blocks");
  console.log(`Current block (Blockscout, tip-5): ${blockNumber}`);
} catch (e) {
  console.error(`Cannot read current block: ${e.message} — the on-chain check cannot run without a block number.`);
  process.exit(2);
}

let source = "";
try {
  const src = await fetchJson(
    `https://eth.blockscout.com/api?module=contract&action=getsourcecode&address=${token.token}`,
    "Blockscout source"
  );
  const entry = src?.result?.[0] || {};
  source = entry.SourceCode || "";
  console.log(`Verified source: ${entry.ContractName || "(none)"} — ${source.length} chars`);
} catch (e) {
  console.log(`Source fetch failed (${e.message}) — code review will report unverified source.`);
}

// Independent cross-check of the treasury balance (Blockscout, free read).
// Miners have mislabeled units before (wei reported as Gwei, 2026-11-25),
// so the memo quotes the independent value next to the miner's answer.
let treasuryBalanceEth = null;
try {
  const acct = await fetchJson(
    `https://eth.blockscout.com/api/v2/addresses/${token.treasury}`,
    "Blockscout address"
  );
  if (acct.coin_balance != null) {
    treasuryBalanceEth = Number(acct.coin_balance) / 1e18;
    console.log(`Treasury balance (Blockscout, independent): ${treasuryBalanceEth.toFixed(4)} ETH`);
  }
} catch (e) {
  console.log(`Treasury balance cross-check failed (${e.message}) — memo will not quote it.`);
}

const ctx = { blockNumber, source, treasuryBalanceEth };

console.log(`Firing ${CHECKS.length} paid intents in parallel via ask-miner (TxLens 9002 x4, TradeWire 7457 for social) + 1 free mintability read (GoPlus)...`);

const mintTask = checkMintability({ token: token.token, chain: token.chain, source }).then((m) => ({
  intent: "MINTABILITY_FREE",
  label: "Mintability (supply control)",
  miner: null,
  paid: false,
  receipt: {
    ok: m.signal !== "error",
    status: 200,
    latencyMs: m.latencyMs,
    costUsd: 0,
    minerId: null,
    minerName: m.method === "goplus" ? "GoPlus (free read)" : "Source scan (free read)",
    route: `free-read:${m.method}`,
    answerText: JSON.stringify(m.data || { method: m.method, signal: m.signal }),
    errorText: m.signal === "error" ? m.evidence : "",
    rawBody: m.data ?? null,
    receipt: null,
  },
  classification: { signal: m.signal, evidence: m.evidence, detail: m.detail },
}));

const results = await Promise.allSettled([
  ...CHECKS.map(async (check) => {
    const miner = check.miner || TXLENS_ID;
    const receipt = await askEngine({
      route: "miner",
      miner,
      intent: check.intent,
      message: check.question(token),
      params: check.params ? check.params(token, ctx) : undefined,
    });
    return { ...check, paid: true, receipt, classification: classify(receipt) };
  }),
  mintTask,
]);

const DEFS = [
  ...CHECKS,
  { intent: "MINTABILITY_FREE", label: "Mintability (supply control)", miner: null },
];

const checks = results.map((r, i) =>
  r.status === "fulfilled"
    ? r.value
    : {
        ...DEFS[i],
        paid: DEFS[i].intent !== "MINTABILITY_FREE",
        receipt: { ok: false, status: 500, latencyMs: 0, costUsd: DEFS[i].intent === "MINTABILITY_FREE" ? 0 : null, minerId: null, minerName: null, route: DEFS[i].intent === "MINTABILITY_FREE" ? "free-read:goplus" : `ask-miner:${TXLENS_ID}`, answerText: "", errorText: String(r.reason), rawBody: null, receipt: null },
        classification: { signal: "error", evidence: `Runner error: ${String(r.reason).slice(0, 200)}`, detail: "" },
      }
);

const finishedAt = new Date().toISOString();

// On-chain unit correction (see memo.js): the miner's balance may be wei
// mislabeled as Gwei; if the independent Blockscout read matches the
// miner's value as wei, the value is verified by two sources.
applyOnchainCorrection(checks, treasuryBalanceEth);

const { memo, hash, verdict, totalCost } = buildMemo({
  token,
  checks,
  startedAt,
  finishedAt,
  memoId,
});

mkdirSync(RUNS_DIR, { recursive: true });
const base = join(RUNS_DIR, memoId);
writeFileSync(base + ".md", memo);
writeFileSync(
  base + ".receipts.json",
  JSON.stringify({ memoId, verdict, hash: `sha256:${hash}`, token, startedAt, finishedAt, totalCostUsd: totalCost, blockNumber, checks }, null, 2) + "\n"
);
if (source) writeFileSync(base + ".source.sol", source);

for (const c of checks) {
  console.log(
    `- ${c.label}: ${c.classification.signal.toUpperCase()} | miner ${c.receipt.minerName || "?"} | cost ${c.receipt.costUsd ?? "unknown"} | ${(c.receipt.latencyMs / 1000).toFixed(1)}s`
  );
}
console.log(`\nVerdict: ${verdict} | total cost: ${totalCost.toFixed(4)} test USDC`);
console.log(`Saved: runs/${memoId}.md + .receipts.json`);
console.log(`Verification hash: sha256:${hash}`);
