// selftest.js — verdict logic on synthetic receipts (no spend, no network).
// Proves all four memo paths: LIST / REVIEW / REJECT / ERROR.
import { classify } from "./classify.js";
import { verdict, applyOnchainCorrection } from "./memo.js";

function fakeReceipt(intent, answerText, extra = {}) {
  return {
    intent,
    ok: true,
    status: 200,
    latencyMs: 1000,
    costUsd: 0.01,
    minerId: "9002",
    minerName: "TxLens",
    route: "ask-miner:9002",
    answerText,
    errorText: "",
    rawBody: { result: { miner_id: "9002", miner_name: "TxLens" } },
    ...extra,
  };
}

function checksFrom(signals) {
  const intents = [
    "SMART_CONTRACT_AUDIT_GENERAL",
    "ONCHAIN_METRIC_VERIFY_GENERAL",
    "SANCTIONS_SCREENING_MATCH_GENERAL",
    "SOCIAL_BOT_DETECTION_GENERAL",
    "CODE_REVIEW_GENERAL",
  ];
  return intents.map((intent, i) => {
    const signal = signals[i];
    let receipt;
    if (signal === "error") {
      receipt = { ...fakeReceipt(intent, ""), ok: false, status: 500, errorText: "boom" };
    } else if (signal === "critical") {
      receipt = fakeReceipt(intent, "This token is a honeypot: holders cannot sell. Critical finding.");
    } else if (signal === "flag") {
      receipt = fakeReceipt(intent, "Source is unverified and holders are concentrated. Suspicious but not confirmed.");
    } else if (signal === "inconclusive") {
      receipt = fakeReceipt(intent, "The token exists somewhere, maybe. Unclear.", {
        rawBody: { result: { miner_id: "openai", miner_name: "openai", delivery: "last_resort" } },
        minerId: "openai",
        minerName: "openai",
      });
    } else {
      receipt = fakeReceipt(intent, "No issues found. No match on any sanctions list. The account appears human and legitimate.");
    }
    return { intent, label: intent, receipt, classification: classify(receipt) };
  });
}

const cases = [
  { name: "all pass -> LIST", signals: ["pass", "pass", "pass", "pass", "pass"], want: "LIST" },
  { name: "one flag -> REVIEW", signals: ["pass", "flag", "pass", "pass", "pass"], want: "REVIEW" },
  { name: "one inconclusive -> REVIEW", signals: ["pass", "pass", "pass", "inconclusive", "pass"], want: "REVIEW" },
  { name: "one error -> REVIEW", signals: ["pass", "pass", "error", "pass", "pass"], want: "REVIEW" },
  { name: "one critical -> REJECT", signals: ["pass", "pass", "critical", "pass", "pass"], want: "REJECT" },
  { name: "all error -> ERROR", signals: ["error", "error", "error", "error", "error"], want: "ERROR" },
];

let failed = 0;
for (const c of cases) {
  const checks = checksFrom(c.signals);
  const got = verdict(checks).verdict;
  const ok = got === c.want;
  if (!ok) failed++;
  console.log(`${ok ? "PASS" : "FAIL"}: ${c.name} (got ${got}, want ${c.want})`);
  for (const ch of checks) {
    console.log(`    ${ch.intent}: ${ch.classification.signal} — ${ch.classification.evidence.slice(0, 90)}`);
  }
}

// Audit structured-answer classification
const auditJson = JSON.stringify({
  answer: "Automated review rates it high risk: 2 high, 2 medium findings.",
  counts: { high: 2, medium: 2, low: 0 },
  risk: "high",
  source_verified: true,
  findings: [
    { severity: "high", category: "access-control", title: "upgradeTo() has no visible access check", location: "FiatTokenProxy.sol:246", detail: "..." },
  ],
});
const auditClass = classify(fakeReceipt("SMART_CONTRACT_AUDIT_GENERAL", auditJson));
console.log(`\nAudit structured: ${auditClass.signal} — ${auditClass.evidence}`);
if (auditClass.signal !== "flag") { console.log("FAIL: audit structured should be flag"); failed++; }

// On-chain: miner returns wei mislabeled as Gwei (5.8B ETH) -> flag, not pass
const onchainBad = classify(fakeReceipt("ONCHAIN_METRIC_VERIFY_GENERAL", JSON.stringify({
  balance_gwei: 5799564122593029000, address: "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045", block: "26489415", chain: "eth", tx_count: null,
})));
console.log(`On-chain implausible balance: ${onchainBad.signal} — ${onchainBad.evidence.slice(0, 110)}`);
if (onchainBad.signal !== "flag") { console.log("FAIL: implausible balance should be flag"); failed++; }

// On-chain: sane balance -> pass, nonce n/a when null
const onchainGood = classify(fakeReceipt("ONCHAIN_METRIC_VERIFY_GENERAL", JSON.stringify({
  balance_gwei: 5799564122593, address: "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045", block: "26489415", chain: "eth", tx_count: null,
})));
console.log(`On-chain sane balance: ${onchainGood.signal} — ${onchainGood.evidence.slice(0, 110)}`);
if (onchainGood.signal !== "pass" || !/nonce n\/a/.test(onchainGood.evidence)) { console.log("FAIL: sane balance should pass with nonce n/a"); failed++; }

// Sanctions: matched false, score/lists null -> pass without inventing numbers
const sancNull = classify(fakeReceipt("SANCTIONS_SCREENING_MATCH_GENERAL", JSON.stringify({
  name: "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045", matched: false, matches: null, lists: null, match_score: null,
})));
console.log(`Sanctions null score/lists: ${sancNull.signal} — ${sancNull.evidence.slice(0, 110)}`);
if (sancNull.signal !== "pass" || /score 0/.test(sancNull.evidence)) { console.log("FAIL: sanctions nulls should pass without inventing score 0"); failed++; }

// On-chain unit correction: miner value is wei mislabeled as Gwei, and the
// independent read matches it as wei -> check passes with the note.
const corrChecks = [{
  intent: "ONCHAIN_METRIC_VERIFY_GENERAL",
  label: "On-chain metrics",
  receipt: {
    ok: true, status: 200, latencyMs: 1000, costUsd: 0.01, minerId: "9002",
    minerName: "TxLens", route: "ask-miner:9002",
    answerText: JSON.stringify({ balance_gwei: 5799564122593029000, address: "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045", block: "26489415", chain: "eth", tx_count: null }),
    errorText: "",
    rawBody: { result: { miner_id: "9002", miner_name: "TxLens", endpoint: "/onchain-metric-verify", result: { balance_gwei: 5799564122593029000, block: "26489415" } } },
  },
  classification: classify({
    intent: "ONCHAIN_METRIC_VERIFY_GENERAL", ok: true, status: 200,
    answerText: JSON.stringify({ balance_gwei: 5799564122593029000, block: "26489415", chain: "eth", tx_count: null }),
    rawBody: {},
  }),
}];
console.log(`\nCorrection input: ${corrChecks[0].classification.signal} — ${corrChecks[0].classification.evidence.slice(0, 80)}`);
applyOnchainCorrection(corrChecks, 5.7996);
console.log(`Correction output: ${corrChecks[0].classification.signal} — ${corrChecks[0].classification.evidence.slice(0, 110)}`);
if (corrChecks[0].classification.signal !== "pass") { console.log("FAIL: unit correction should pass when independent read matches"); failed++; }

// ---- Day 3: mintability classifier --------------------------------------
import { classifyMintability, scanSourceForMint } from "./mintability.js";
import { selectCodeSlice } from "./memo.js";

function mintCase(name, goplus, want, wantEvidence) {
  const got = classifyMintability(goplus);
  const ok = got.signal === want && (!wantEvidence || wantEvidence.test(got.evidence));
  if (!ok) failed++;
  console.log(`${ok ? "PASS" : "FAIL"}: mintability ${name} (got ${got.signal} — ${got.evidence.slice(0, 100)})`);
}

const baseHolders = [
  { address: "0x56bc8f3293f53825c9fbd6ddfe0cafefa82820d0", percent: "0.154", tag: "UniswapV2" },
  { address: "0x0d0707963952f2fba59dd06f2b425ace40b492fe", percent: "0.111", tag: "" },
  { address: "0x9642b23ed1e01df1092b92641051881a322f5d4e", percent: "0.066", tag: "" },
];
mintCase("mintable + 11.1% non-LP holder -> flag", { is_mintable: 1, is_honeypot: 0, holders: baseHolders, total_supply: 11102193 }, "flag", /mintable.*11\.1%/i);
mintCase("mintable + dispersed holders -> flag", { is_mintable: 1, is_honeypot: 0, holders: [{ address: "0xaaa", percent: "0.042", tag: "" }], total_supply: 100 }, "flag", /mintable/i);
mintCase("not mintable -> pass", { is_mintable: 0, is_honeypot: 0, holders: baseHolders }, "pass", /not mintable/i);
mintCase("mintability null (proxy) -> inconclusive", { is_mintable: null, is_honeypot: 0, is_proxy: 1, holders: [{ address: "0xaaa", percent: "0.042", tag: "" }] }, "inconclusive", /no mintability value/i);
mintCase("honeypot -> critical", { is_mintable: 1, is_honeypot: 1, holders: baseHolders }, "critical", /honeypot/i);
mintCase("no GoPlus data -> error", null, "error", /no data/i);

// ---- Day 3: source scan fallback -----------------------------------------
const srcWithMint = `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;
contract Token {
  address public owner;
  constructor() { owner = msg.sender; }
  function mint(address to, uint256 amount) public onlyOwner { _mint(to, amount); }
  function transfer(address to, uint256 amount) public returns (bool) { return true; }
}`;
const srcClean = `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;
contract Token {
  function transfer(address to, uint256 amount) public returns (bool) { return true; }
}`;
const scanMint = scanSourceForMint(srcWithMint);
const scanClean = scanSourceForMint(srcClean);
console.log(`${scanMint.hasMintFn ? "PASS" : "FAIL"}: source scan finds mint function`);
if (!scanMint.hasMintFn) failed++;
console.log(`${!scanClean.hasMintFn ? "PASS" : "FAIL"}: source scan clean on mint-free source`);
if (scanClean.hasMintFn) failed++;

// ---- Day 3: code-review slice --------------------------------------------
const filler = "\n// filler comment line to pad the file and push the interesting code down\n".repeat(60);
const bigSource = `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;
import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
contract BigToken is ERC20, Ownable {
  constructor() ERC20("Big", "BIG") {}
${filler}
  function transfer(address to, uint256 amount) public override returns (bool) { return super.transfer(to, amount); }
  function mint(address to, uint256 amount) public onlyOwner { _mint(to, amount); }
  function pause() public onlyOwner { _pause(); }
  function blacklist(address a) public onlyOwner { _blacklist[a] = true; }
}`;
const slice = selectCodeSlice(bigSource, { tokenName: "BIG", token: "0x0000000000000000000000000000000000000001" });
const sliceOk = slice.length <= 2000 && /mint/.test(slice) && /blockscout\.com\/address\/0x0000/.test(slice);
console.log(`${sliceOk ? "PASS" : "FAIL"}: code slice <=2000 chars, contains mint + source URL (got ${slice.length} chars)`);
if (!sliceOk) failed++;
const emptySlice = selectCodeSlice("", { tokenName: "X", token: "0x0000000000000000000000000000000000000001" });
console.log(`${/No verified source/.test(emptySlice) ? "PASS" : "FAIL"}: code slice on empty source says so`);
if (!/No verified source/.test(emptySlice)) failed++;

// ---- Day 3: verdict with the free 6th check -------------------------------
function checks6(paidSignals, mintSignal) {
  const intents = [
    "SMART_CONTRACT_AUDIT_GENERAL",
    "ONCHAIN_METRIC_VERIFY_GENERAL",
    "SANCTIONS_SCREENING_MATCH_GENERAL",
    "SOCIAL_BOT_DETECTION_GENERAL",
    "CODE_REVIEW_GENERAL",
  ];
  const out = intents.map((intent, i) => ({
    intent, label: intent, paid: true,
    classification: { signal: paidSignals[i], evidence: "x", detail: "" },
  }));
  out.push({
    intent: "MINTABILITY_FREE", label: "Mintability (supply control)", paid: false,
    classification: { signal: mintSignal, evidence: "x", detail: "" },
  });
  return out;
}
function verdictCase(name, checks, want) {
  const got = verdict(checks).verdict;
  const ok = got === want;
  if (!ok) failed++;
  console.log(`${ok ? "PASS" : "FAIL"}: ${name} (got ${got}, want ${want})`);
}
verdictCase("5 paid pass + mintability flag -> REVIEW", checks6(["pass", "pass", "pass", "pass", "pass"], "flag"), "REVIEW");
verdictCase("5 paid pass + mintability pass -> LIST", checks6(["pass", "pass", "pass", "pass", "pass"], "pass"), "LIST");
verdictCase("all paid error + mintability pass -> ERROR", checks6(["error", "error", "error", "error", "error"], "pass"), "ERROR");
verdictCase("all paid error + mintability error -> ERROR", checks6(["error", "error", "error", "error", "error"], "error"), "ERROR");
verdictCase("5 paid pass + mintability critical -> REJECT", checks6(["pass", "pass", "pass", "pass", "pass"], "critical"), "REJECT");

process.exit(failed ? 1 : 0);
