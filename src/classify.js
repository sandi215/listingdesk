// classify.js — turn one paid ask receipt into a check signal.
//
// Signals: pass | flag | critical | inconclusive | error
// - error: the ask itself failed (no answer to judge).
// - inconclusive: the engine fell back to a general model ("last resort").
//   That is not live miner evidence and must never count as a pass.
// - critical: a confirmed deal-breaker (honeypot / cannot sell / backdoor /
//   sanctions match / confirmed wash trading).
// - flag: a material concern that needs human review (unverified source,
//   concentrated holders, mintable supply, thin liquidity, bot-like socials).
// - pass: the miner answered and found nothing material.
import { createHash } from "node:crypto";

const CRITICAL_PATTERNS = [
  /honeypot/i,
  /cannot sell/i,
  /can't sell/i,
  /backdoor/i,
  /sanctions?\s+(list\s+)?match/i,
  /on the ofac/i,
  /on the eu (consolidated )?sanctions/i,
  /wash trading (detected|confirmed)/i,
  /selfdestruct/i,
  /rug[\s-]?pull/i,
];

const FLAG_PATTERNS = [
  /unverified/i,
  /not verified/i,
  /cannot verify/i,
  /could not verify/i,
  /concentrated/i,
  /top holder/i,
  /thin liquidity/i,
  /low liquidity/i,
  /bot[\s-]?like/i,
  /suspicious/i,
  /high risk/i,
  /mintable/i,
  /can mint/i,
  /pausable/i,
  /centrali[sz]ed/i,
  /owner can/i,
  /high (sell|buy) tax/i,
  /sell tax/i,
  /coordinated/i,
  /inauthentic/i,
  /proxy/i,
];

const CLEAN_PATTERNS = [
  /no (issues?|vulnerabilit|match|evidence|findings?) (found|detected)?/i,
  /no match/i,
  /not (on|listed on)/i,
  /appears (legitimate|human)/i,
  /looks human/i,
  /no reentrancy/i,
  /no critical/i,
  /well[- ]maintained/i,
  /no sanctions/i,
];

const CRITICAL_FINDING_CATEGORIES = new Set([
  "honeypot",
  "backdoor",
  "rug-pull",
  "rugpull",
  "sell-restriction",
  "sell_restriction",
  "sanctions",
]);

function firstSentence(text, max = 220) {
  const s = String(text || "").replace(/\s+/g, " ").trim();
  if (!s) return "";
  const m = s.match(/^.*?[.!?](\s|$)/);
  const out = m ? m[0].trim() : s;
  return out.length > max ? out.slice(0, max - 1) + "…" : out;
}

function tryParseJson(text) {
  if (!text) return null;
  const t = String(text).trim();
  if (!t.startsWith("{")) return null;
  try {
    return JSON.parse(t);
  } catch {
    return null;
  }
}

function isLastResort(receipt) {
  const raw = receipt.rawBody?.result;
  if (!raw || typeof raw !== "object") return false;
  if (raw.delivery === "last_resort") return true;
  if (receipt.minerId === "openai" || receipt.minerName === "openai") return true;
  const warnings = raw.warnings || [];
  return warnings.some((w) => /general model/i.test(String(w)));
}

/** Structured audit answers (TxLens /smart-contract-audit) carry counts + findings. */
function classifyAudit(receipt) {
  const parsed = tryParseJson(receipt.answerText);
  const summary = parsed?.answer || parsed?.summary || receipt.answerText;
  const counts = parsed?.counts || {};
  const findings = Array.isArray(parsed?.findings) ? parsed.findings : [];
  const high = Number(counts.high || 0);
  const medium = Number(counts.medium || 0);
  const risk = String(parsed?.risk || "").toLowerCase();
  const sourceVerified = parsed?.source_verified;

  const criticalFinding = findings.find(
    (f) =>
      String(f.severity || "").toLowerCase() === "high" &&
      (CRITICAL_FINDING_CATEGORIES.has(String(f.category || "").toLowerCase()) ||
        /honeypot|backdoor|rug|cannot sell/i.test(
          `${f.title || ""} ${f.detail || ""}`
        ))
  );
  if (criticalFinding) {
    return {
      signal: "critical",
      evidence: `${criticalFinding.title} (${criticalFinding.location || "n/a"})`,
      detail: summary,
    };
  }
  if (sourceVerified === false) {
    return {
      signal: "flag",
      evidence: "Contract source is not verified — audit could not inspect real code.",
      detail: summary,
    };
  }
  if (high > 0 || medium > 0 || risk === "high") {
    const top =
      findings.find((f) => String(f.severity).toLowerCase() === "high") ||
      findings[0];
    return {
      signal: "flag",
      evidence:
        `${high} high, ${medium} medium severity findings` +
        (top ? ` — top: ${top.title} (${top.location || "n/a"})` : ""),
      detail: summary,
    };
  }
  return {
    signal: "pass",
    evidence: firstSentence(summary) || "No findings reported.",
    detail: summary,
  };
}

function classifyGeneric(receipt) {
  const text = receipt.answerText || "";
  if (CRITICAL_PATTERNS.some((re) => re.test(text))) {
    const hit = CRITICAL_PATTERNS.find((re) => re.test(text));
    return {
      signal: "critical",
      evidence: `Matched critical pattern ${hit} — see detail.`,
      detail: firstSentence(text, 400),
    };
  }
  if (FLAG_PATTERNS.some((re) => re.test(text))) {
    return {
      signal: "flag",
      evidence: firstSentence(text, 300),
      detail: firstSentence(text, 400),
    };
  }
  if (CLEAN_PATTERNS.some((re) => re.test(text))) {
    return {
      signal: "pass",
      evidence: firstSentence(text, 300),
      detail: firstSentence(text, 400),
    };
  }
  return {
    signal: "inconclusive",
    evidence: "Miner answered but gave no clear pass/flag — needs human read.",
    detail: firstSentence(text, 400),
  };
}

/** Structured on-chain answer: {balance_gwei, tx_count, block, chain}. */
function classifyOnchain(receipt) {
  const parsed = tryParseJson(receipt.answerText);
  if (!parsed || (parsed.balance_gwei == null && parsed.tx_count == null)) {
    return classifyGeneric(receipt);
  }
  const balanceGwei = Number(parsed.balance_gwei || 0);
  const balanceEth = balanceGwei / 1e9;
  const txCount = parsed.tx_count == null ? null : Number(parsed.tx_count);
  const nonce = txCount == null ? "n/a" : String(txCount);
  const evidence = `Balance ${balanceEth.toFixed(4)} ETH, nonce ${nonce} at block ${parsed.block || "?"} (${parsed.chain || "?"})`;
  // Total ETH supply is ~120M. A balance above that is impossible — the
  // miner almost certainly returned wei mislabeled as Gwei (seen 2026-11-25:
  // vitalik.eth reported as 5,799,564,122 ETH; independent read: 5.7996 ETH).
  if (balanceEth > 120_000_000) {
    return {
      signal: "flag",
      evidence: `${evidence} — implausible: exceeds total ETH supply (~120M). Likely a unit error (wei reported as Gwei); verify independently.`,
      detail: `${evidence}. Raw balance_gwei: ${parsed.balance_gwei}.`,
    };
  }
  if (balanceEth === 0 && txCount === 0) {
    return {
      signal: "flag",
      evidence: `${evidence} — wallet shows no on-chain activity at all.`,
      detail: evidence,
    };
  }
  return { signal: "pass", evidence, detail: evidence };
}

/** Structured sanctions answer: {matched, matches, lists, match_score}. */
function classifySanctions(receipt) {
  const parsed = tryParseJson(receipt.answerText);
  if (!parsed || parsed.matched == null) {
    return classifyGeneric(receipt);
  }
  const score = parsed.match_score != null ? Number(parsed.match_score) : null;
  const lists = Array.isArray(parsed.lists) ? parsed.lists.join(", ") : null;
  if (parsed.matched === true) {
    const first = Array.isArray(parsed.matches) && parsed.matches[0];
    return {
      signal: "critical",
      evidence: `Sanctions match (score ${score ?? "n/a"}): ${first ? JSON.stringify(first).slice(0, 200) : "see detail"}`,
      detail: `Matched against ${lists || "sanctions lists"} with score ${score ?? "n/a"}.`,
    };
  }
  if (score != null && score >= 0.8) {
    return {
      signal: "flag",
      evidence: `No confirmed match, but near-match score ${score} — needs human review.`,
      detail: `Checked ${lists || "sanctions lists"}; best fuzzy score ${score}.`,
    };
  }
  return {
    signal: "pass",
    evidence: `No sanctions match${score != null ? ` (best fuzzy score ${score})` : " (score not reported)"}${lists ? `; lists checked: ${lists}` : "; lists checked not reported"}.`,
    detail: `No match. Best fuzzy score ${score ?? "not reported"}.`,
  };
}

/** Structured social answer: {account, verdict, bot_score, signals}. */
function classifySocial(receipt) {
  const parsed = tryParseJson(receipt.answerText);
  if (!parsed || (parsed.verdict == null && parsed.bot_score == null)) {
    return classifyGeneric(receipt);
  }
  const verdict = String(parsed.verdict || "").toLowerCase();
  const score = parsed.bot_score != null ? Number(parsed.bot_score) : null;
  const signals = Array.isArray(parsed.signals) ? parsed.signals.join("; ") : "";
  if (/bot/.test(verdict) && !/not|human/.test(verdict)) {
    return {
      signal: "flag",
      evidence: `Verdict: ${parsed.verdict} (bot_score ${score ?? "?"})${signals ? ` — ${signals.slice(0, 150)}` : ""}`,
      detail: signals || `Verdict ${parsed.verdict}, bot_score ${score}.`,
    };
  }
  if (/human/.test(verdict)) {
    return {
      signal: "pass",
      evidence: `Verdict: ${parsed.verdict} (bot_score ${score ?? "?"}) — account looks human.`,
      detail: signals || `Verdict ${parsed.verdict}, bot_score ${score}.`,
    };
  }
  if (score != null && score >= 0.7) {
    return {
      signal: "flag",
      evidence: `No clear verdict, but bot_score ${score} (0–1, 1 = certainly a bot) is high.`,
      detail: signals || `bot_score ${score}, verdict ${parsed.verdict}.`,
    };
  }
  if (score != null && score <= 0.3) {
    return {
      signal: "pass",
      evidence: `No clear verdict, but bot_score ${score} is low — account looks human.`,
      detail: signals || `bot_score ${score}, verdict ${parsed.verdict}.`,
    };
  }
  return {
    signal: "inconclusive",
    evidence: `Miner gave no usable verdict (verdict ${parsed.verdict ?? "null"}, bot_score ${score ?? "?"}) — needs human read.`,
    detail: signals || `verdict ${parsed.verdict}, bot_score ${score}.`,
  };
}

/** Structured code-review answer: {verdict, findings, summary}. */
function classifyCodeReview(receipt) {
  const parsed = tryParseJson(receipt.answerText);
  if (!parsed || (parsed.verdict == null && parsed.summary == null)) {
    return classifyGeneric(receipt);
  }
  const verdict = String(parsed.verdict || "").toLowerCase();
  const summary = String(parsed.summary || "");
  const findings = Array.isArray(parsed.findings) ? parsed.findings : [];
  if (/no code|no verified source|not (provided|available)/i.test(summary)) {
    return {
      signal: "flag",
      evidence: "No verified source was available to review — code could not be inspected.",
      detail: summary.slice(0, 400),
    };
  }
  const top = findings[0];
  if (top) {
    // A code-review finding is a maintainability/design item, not a
    // security verdict — it always routes to human review, never auto-REJECT.
    const title = top.title || top.summary || JSON.stringify(top).slice(0, 150);
    return {
      signal: "flag",
      evidence: `${findings.length} finding(s) — top: ${title}`,
      detail: summary.slice(0, 400),
    };
  }
  if (/reject|needs work|major|concern/i.test(verdict)) {
    return {
      signal: "flag",
      evidence: `Verdict: ${parsed.verdict} — ${firstSentence(summary, 200)}`,
      detail: summary.slice(0, 400),
    };
  }
  if (/approve|clean|good|pass|acceptable/i.test(verdict)) {
    return {
      signal: "pass",
      evidence: `Verdict: ${parsed.verdict} — ${firstSentence(summary, 200)}`,
      detail: summary.slice(0, 400),
    };
  }
  return {
    signal: "inconclusive",
    evidence: `Verdict ${parsed.verdict ?? "unclear"} with no usable findings — needs human read.`,
    detail: summary.slice(0, 400),
  };
}

/**
 * @param {object} receipt — one receipt from ask.js
 * @returns {{signal: string, evidence: string, detail: string}}
 */
export function classify(receipt) {
  if (!receipt.ok || !receipt.answerText) {
    return {
      signal: "error",
      evidence: `Ask failed (${receipt.status}): ${(receipt.errorText || "no answer").slice(0, 200)}`,
      detail: receipt.errorText || "",
    };
  }
  if (isLastResort(receipt)) {
    return {
      signal: "inconclusive",
      evidence: "Engine fell back to a general model (last resort) — not live miner evidence.",
      detail: firstSentence(receipt.answerText, 300),
    };
  }
  if (receipt.intent === "SMART_CONTRACT_AUDIT_GENERAL") {
    return classifyAudit(receipt);
  }
  if (receipt.intent === "ONCHAIN_METRIC_VERIFY_GENERAL") {
    return classifyOnchain(receipt);
  }
  if (receipt.intent === "SANCTIONS_SCREENING_MATCH_GENERAL") {
    return classifySanctions(receipt);
  }
  if (receipt.intent === "SOCIAL_BOT_DETECTION_GENERAL") {
    return classifySocial(receipt);
  }
  if (receipt.intent === "CODE_REVIEW_GENERAL") {
    return classifyCodeReview(receipt);
  }
  return classifyGeneric(receipt);
}

export function sha256Hex(s) {
  return createHash("sha256").update(s, "utf8").digest("hex");
}
