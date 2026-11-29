// memo.js — verdict rules + deterministic markdown memo + verification hash.
import { sha256Hex } from "./classify.js";

// --- Code-review slice selection -----------------------------------------
// The CODE_REVIEW intent takes at most 2000 chars of code. Sending just the
// head of the file wastes most of the budget on imports and interfaces.
// selectCodeSlice instead picks the most relevant function bodies:
// mint/burn, owner/minter access control, pause, blacklist, upgrade,
// selfdestruct, fee/tax setters and the constructor — plus the contract
// header. Deterministic: chunks are scored, then taken in (score desc,
// source order asc) until the budget is spent. Falls back to the head
// slice when no function boundaries are found (e.g. a bare proxy).
const SLICE_KEYWORDS = [
  [/mint/i, 5],
  [/selfdestruct/i, 5],
  [/onlyminter/i, 5],
  [/burn/i, 3],
  [/onlyowner/i, 4],
  [/pause/i, 4],
  [/blacklist/i, 4],
  [/upgrade/i, 4],
  [/delegatecall/i, 4],
  [/constructor/i, 3],
  [/settax|setfee|\bfee\b/i, 3],
  [/renounce/i, 3],
  [/owner/i, 2],
  [/admin/i, 2],
  [/access/i, 2],
];

function scoreChunk(text) {
  let s = 0;
  for (const [re, w] of SLICE_KEYWORDS) if (re.test(text)) s += w;
  return s;
}

export function selectCodeSlice(source, { tokenName, token, limit = 2000 }) {
  const url = `https://eth.blockscout.com/address/${token}/contracts`;
  const head = `// Verified source of ${tokenName} (${token}), most relevant excerpts within the 2000-char param limit. Full source: ${url}\n`;
  const room = limit - head.length;
  const src = String(source || "");
  if (!src) return head + "No verified source available.";
  if (src.length <= room) return head + src;

  // Split into chunks at top-level function/constructor/modifier starts.
  const starts = [];
  const re = /\n\s*(function\s+[A-Za-z0-9_]+\s*\(|constructor\s*\(|modifier\s+[A-Za-z0-9_]+\s*\(|fallback\s*\(|receive\s*\(\s*\))/g;
  let m;
  while ((m = re.exec(src)) !== null) starts.push(m.index + 1);
  if (starts.length === 0) return head + src.slice(0, room);

  const chunks = [];
  // Chunk 0: the file header (SPDX, pragma, imports, contract line).
  chunks.push({ text: src.slice(0, starts[0]).trim(), order: -1, score: 1 });
  for (let i = 0; i < starts.length; i++) {
    const end = i + 1 < starts.length ? starts[i + 1] : src.length;
    const text = src.slice(starts[i], end).trim();
    if (text) chunks.push({ text, order: i, score: scoreChunk(text) });
  }
  const picked = [];
  let used = 0;
  const header = chunks[0];
  if (header.text.length <= Math.min(room, 400)) {
    picked.push(header.text);
    used += header.text.length + 1;
  }
  const rest = chunks
    .slice(1)
    .filter((c) => c.score > 0)
    .sort((a, b) => b.score - a.score || a.order - b.order);
  for (const c of rest) {
    if (used >= room) break;
    const name = (c.text.match(/^(function\s+[A-Za-z0-9_]+|constructor|modifier\s+[A-Za-z0-9_]+|fallback|receive)/) || ["chunk"])[0];
    const marker = `// --- excerpt: ${name} ---\n`;
    const avail = room - used - marker.length;
    if (avail < 120) break;
    picked.push(marker + c.text.slice(0, avail));
    used += marker.length + Math.min(c.text.length, avail) + 1;
  }
  let body = picked.join("\n");
  if (body.length > room) body = body.slice(0, room);
  return (head + body).slice(0, limit);
}

export const CHECKS = [
  {
    intent: "SMART_CONTRACT_AUDIT_GENERAL",
    label: "Smart contract audit",
    miner: "9002", // TxLens — structured audit from Sourcify source
    question: (t) =>
      `Audit the smart contract at ${t.token} (${t.tokenName} on ${t.chain}) for reentrancy, access control issues, integer overflows, mint/burn controls, pausability, proxy/upgradability and blacklist functions. Report each finding with severity, or state clearly if no issues were found.`,
    // This intent declares NO input schema: free-form query only.
    // Sending params makes the miner route reject the ask (no_input_schema).
    params: () => undefined,
  },
  {
    intent: "ONCHAIN_METRIC_VERIFY_GENERAL",
    label: "On-chain metrics",
    miner: "9002", // TxLens
    question: (t) =>
      `What is the ETH balance and transaction count (nonce) of wallet ${t.treasury} at the latest block on ${t.chain}? Report the block number used, the balance, and the nonce.`,
    // Schema: address (required), block (required, integer),
    // chain (ethereum|polygon|arbitrum), metric (balance|tx_count).
    params: (t, ctx) => ({
      address: t.treasury,
      block: ctx.blockNumber,
      chain: "ethereum",
    }),
  },
  {
    intent: "SANCTIONS_SCREENING_MATCH_GENERAL",
    label: "Sanctions screening",
    miner: "9002", // TxLens
    question: (t) =>
      `Screen the wallet ${t.treasury} (treasury) and the token contract deployer for ${t.token} (${t.tokenName}) against the OFAC SDN, EU consolidated and UN sanctions lists. Report any match or near-match with confidence, or state clearly if there is no match.`,
    // Schema: name (required, string). The wallet address is the identifier.
    params: (t) => ({ name: t.treasury }),
  },
  {
    intent: "SOCIAL_BOT_DETECTION_GENERAL",
    label: "Social bot detection",
    // TradeWire (id 7457) is the dedicated social-bot miner. TxLens answers
    // this intent with null verdict/bot_score/signals for @circle (probed
    // 2026-11-25, both "@circle" and "circle"); TradeWire at least returns
    // an explicit "inconclusive" verdict.
    miner: "7457",
    question: (t) =>
      `Is the X/Twitter account ${t.social} (official account of ${t.tokenName}) a bot or a coordinated inauthentic account? Give a verdict HUMAN or BOT with a bot_score from 0 to 1 (1 = certainly a bot), and list the signals behind it: posting cadence, follower-graph clustering and coordination with other accounts.`,
    // Schema: account (required, string).
    params: (t) => ({ account: t.social }),
  },
  {
    intent: "CODE_REVIEW_GENERAL",
    label: "Code review",
    miner: "9002", // TxLens
    question: (t) =>
      `Review the source code supplied with this request (the code parameter, verified source of ${t.tokenName} at ${t.token}) for design, maintainability, readability and architectural fit. Note any design smells or maintainability concerns with severity, or state clearly if the code looks clean.`,
    // Schema: code (required, string) — max 2000 chars. Send the most
    // relevant excerpts (mint/owner/pause/blacklist/upgrade functions),
    // not just the file head, plus the public URL so the miner can fetch
    // the rest. If there is no verified source, say so explicitly.
    params: (t, ctx) => {
      const code = selectCodeSlice(ctx.source || "", { tokenName: t.tokenName, token: t.token });
      return { code };
    },
  },
];

/**
 * Verdict rules (deterministic, no LLM judgment):
 * - all paid checks error -> ERROR (no verdict; token could not be assessed).
 *   Free checks (mintability) never decide ERROR on their own — if the 5
 *   paid intents all failed, the token was not assessed at all.
 * - any critical -> REJECT
 * - any flag / error / inconclusive -> REVIEW
 * - otherwise -> LIST
 */
export function verdict(checks) {
  const paid = checks.filter((c) => c.paid !== false);
  if (paid.length > 0 && paid.every((c) => c.classification.signal === "error")) {
    return { verdict: "ERROR", reason: "All paid intelligence checks failed — token could not be assessed." };
  }
  if (checks.some((c) => c.classification.signal === "critical")) {
    const hit = checks.find((c) => c.classification.signal === "critical");
    return {
      verdict: "REJECT",
      reason: `Critical finding on ${hit.label}: ${hit.classification.evidence}`,
    };
  }
  const needsReview = checks.filter((c) =>
    ["flag", "error", "inconclusive"].includes(c.classification.signal)
  );
  if (needsReview.length > 0) {
    return {
      verdict: "REVIEW",
      reason:
        `${needsReview.length} check(s) need human review: ` +
        needsReview.map((c) => `${c.label} (${c.classification.signal})`).join(", "),
    };
  }
  return { verdict: "LIST", reason: "All checks passed with no material findings." };
}

function signalBadge(signal) {
  return { pass: "PASS", flag: "FLAG", critical: "CRITICAL", inconclusive: "INCONCLUSIVE", error: "ERROR" }[signal] || signal.toUpperCase();
}

/**
 * On-chain unit correction (applied by the runner, not the classifier).
 * The miner's balance_gwei field has repeatedly contained the WEI value
 * mislabeled as Gwei (2026-11-25: vitalik.eth and the MAGA creator wallet
 * both came back ~1e9x too large). When the flag is exactly that unit
 * issue AND an independent Blockscout read matches the miner's value
 * interpreted as wei (within 1%), the value is verified by two sources:
 * the check passes, and the memo says so explicitly. The miner's raw
 * answer stays verbatim in the receipts.
 */
export function applyOnchainCorrection(checks, treasuryBalanceEth) {
  if (treasuryBalanceEth == null) return;
  const onchain = checks.find((c) => c.intent === "ONCHAIN_METRIC_VERIFY_GENERAL");
  if (!onchain) return;
  // Engine wraps the miner answer one level deeper:
  // rawBody.result.result.{balance_gwei, block, ...} (outer result carries
  // miner_id/endpoint). Accept either level.
  const outer = onchain.receipt?.rawBody?.result || {};
  const raw = outer.result && typeof outer.result === "object" ? outer.result : outer;
  const minerVal = raw ? Number(raw.balance_gwei) : NaN;
  const isUnitFlag = /implausible/.test(onchain.classification.evidence || "");
  if (!isUnitFlag || !Number.isFinite(minerVal) || minerVal <= 0) {
    onchain.classification.detail +=
      ` Independent cross-check (Blockscout): treasury holds ${treasuryBalanceEth.toFixed(4)} ETH.`;
    return;
  }
  const asWeiEth = minerVal / 1e18;
  const rel = Math.abs(asWeiEth - treasuryBalanceEth) / Math.max(treasuryBalanceEth, 1e-9);
  if (rel < 0.01) {
    onchain.classification = {
      signal: "pass",
      evidence:
        `Balance ${treasuryBalanceEth.toFixed(4)} ETH at block ${raw.block || "?"} — miner returned the value in wei mislabeled as Gwei; independent Blockscout read matches.`,
      detail:
        `Miner balance_gwei: ${raw.balance_gwei} (= ${asWeiEth.toFixed(4)} ETH if read as wei). Independent cross-check (Blockscout): ${treasuryBalanceEth.toFixed(4)} ETH. Values match within ${(rel * 100).toFixed(2)}%.`,
    };
  } else {
    onchain.classification.detail +=
      ` Independent cross-check (Blockscout): treasury holds ${treasuryBalanceEth.toFixed(4)} ETH — does NOT match the miner's value even as wei (rel. diff ${(rel * 100).toFixed(1)}%).`;
  }
}

export function buildMemo({ token, checks, startedAt, finishedAt, memoId }) {
  const { verdict: v, reason } = verdict(checks);
  const totalCost = checks.reduce((s, c) => s + (c.receipt.costUsd ?? 0), 0);
  const knownCost = checks.every((c) => c.receipt.costUsd != null);
  const totalLatencyMs = Math.max(...checks.map((c) => c.receipt.latencyMs || 0));

  const lines = [];
  lines.push(`# ListingDesk memo — ${token.tokenName} (${token.token})`);
  lines.push("");
  lines.push(`- Memo ID: ${memoId}`);
  lines.push(`- Token: ${token.tokenName} — \`${token.token}\` on ${token.chain}`);
  lines.push(`- Treasury wallet: \`${token.treasury}\``);
  lines.push(`- Social: ${token.social}`);
  lines.push(`- Run: ${startedAt} → ${finishedAt}`);
  lines.push(`- Agent: ListingDesk (Telegraph Hackathon Season II, Mission 01 Exchange, route 1)`);
  lines.push("");
  lines.push(`## Verdict: ${v}`);
  lines.push("");
  lines.push(reason);
  lines.push("");
  lines.push("## Checks");
  lines.push("");
  lines.push("| Check | Miner | Signal | Evidence | Cost (test USDC) | Latency |");
  lines.push("| --- | --- | --- | --- | --- | --- |");
  for (const c of checks) {
    const r = c.receipt;
    lines.push(
      `| ${c.label} (\`${c.intent}\`) | ${r.minerName || r.minerId || "n/a"} (id ${r.minerId || "n/a"}) | ${signalBadge(c.classification.signal)} | ${c.classification.evidence.replace(/\|/g, "\\|")} | ${r.costUsd != null ? r.costUsd.toFixed(4) : "unknown"} | ${(r.latencyMs / 1000).toFixed(1)}s |`
    );
  }
  lines.push("");
  lines.push("## Findings detail");
  lines.push("");
  for (const c of checks) {
    lines.push(`### ${c.label} — ${signalBadge(c.classification.signal)}`);
    lines.push("");
    if (c.classification.detail) {
      lines.push(c.classification.detail.replace(/\n/g, " ").slice(0, 1200));
      lines.push("");
    }
    if (c.receipt.ok && c.receipt.answerText) {
      const raw = c.receipt.answerText;
      lines.push("<details><summary>Raw miner answer</summary>");
      lines.push("");
      lines.push("```");
      lines.push(raw.slice(0, 4000));
      lines.push("```");
      lines.push("</details>");
      lines.push("");
    } else {
      lines.push(`Ask error: ${c.receipt.errorText || "unknown"}`);
      lines.push("");
    }
  }
  lines.push("## Cost");
  lines.push("");
  if (knownCost) {
    lines.push(`Total paid: **${totalCost.toFixed(4)} test USDC** from the Anjoman escrow (testnet, no real value). Per-check costs are in the table above.`);
  } else {
    lines.push(`Total paid: **${totalCost.toFixed(4)} test USDC** across checks with a reported price; some checks did not report a price (shown as "unknown" above). All spend is testnet USDC from the Anjoman escrow — no real value.`);
  }
  lines.push(`Slowest single check: ${(totalLatencyMs / 1000).toFixed(1)}s. Checks ran in parallel.`);
  lines.push("");
  lines.push("## Receipts (verify a purchase happened)");
  lines.push("");
  for (const c of checks) {
    const r = c.receipt;
    if (c.paid === false) {
      lines.push(`- ${c.intent}: free read (\`${r.route}\`), no purchase — no receipt. Source: ${r.minerName || "free read"}.`);
      continue;
    }
    lines.push(`- ${c.intent}: route \`${r.route}\`, status ${r.status}, miner ${r.minerName || "?"} (id ${r.minerId || "?"}), receipt_hash \`${r.receipt?.receipt_hash || "n/a"}\`, epoch ${r.receipt?.epoch_id ?? "n/a"}, amount ${r.receipt?.amount_uusdc ? `${Number(r.receipt.amount_uusdc) / 1e6} USDC` : "n/a"}.`);
  }
  lines.push("");
  lines.push("## Caveats");
  lines.push("");
  lines.push("- Automated pattern checks can false-positive on proxy contracts (e.g. upgrade functions flagged without seeing the admin check). A FLAG on a proxy is a prompt for manual review, not proof of a vulnerability.");
  lines.push("- A check answered by the engine's general-model fallback (\"last resort\") is marked INCONCLUSIVE and never counts as a pass — only live miner answers are listing evidence.");
  lines.push("- This memo is a testnet demonstration for the Telegraph hackathon. It is not financial advice and not a listing decision by any exchange.");
  lines.push("");

  const body = lines.join("\n");
  const hash = sha256Hex(body);
  const memo = body + `\n## Verification hash\n\n\`sha256:${hash}\`\n\nHash covers the memo body above this section (same inputs + same miner answers = same hash).\n`;
  return { memo, hash, verdict: v, reason, totalCost, knownCost };
}
