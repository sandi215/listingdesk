// mintability.js — free 6th check: can the token's supply be minted further?
//
// Day 2 gap: the TxLens audit checks reentrancy / access control / overflow
// only — it did NOT flag MAGA's mintable supply (GoPlus is_mintable=1).
// This check closes that gap for $0 (no Telegraph ask).
//
// Primary source: GoPlus token-security API (free, no key):
//   GET https://api.gopluslabs.io/api/v1/token_security/<chainId>?contract_addresses=<addr>
// Fallback (only if GoPlus fails or returns no data): scan the verified
// source the runner already fetched for mint functions.
//
// Honesty rules, enforced by the classifier:
// - mintable alone is a FLAG (supply can be inflated by whoever holds the
//   mint key), never a pass — but it is NOT critical on its own: legitimate
//   stablecoins are mintable by design (DAI is is_mintable=1). The evidence
//   always names the facts so a human can judge.
// - mintable + a concentrated non-LP holder (>= 10%) is a stronger flag:
//   the same key that can mint can also move a large share.
// - GoPlus reporting no mintability value (null) is INCONCLUSIVE, not a
//   pass — USDC's proxy returns null for is_mintable.
// - GoPlus also reports honeypot / cannot-sell-all: those ARE critical.
// - If neither GoPlus nor verified source is available, the check is ERROR.

export const GOPLUS_CHAIN_IDS = {
  ethereum: 1,
  polygon: 137,
  arbitrum: 42161,
  base: 8453,
  bsc: 56,
  optimism: 10,
  avalanche: 43114,
};

const LP_TAG = /uniswap|pancake|sushi|pool|lp|dex|aerodrome|balancer|curve/i;

function holderList(g) {
  const h = Array.isArray(g?.holders) ? g.holders : [];
  return h
    .map((x) => ({
      address: String(x.address || ""),
      percent: Number(x.percent || 0) * 100,
      tag: String(x.tag || ""),
    }))
    .filter((x) => x.address && Number.isFinite(x.percent))
    .sort((a, b) => b.percent - a.percent);
}

function topHoldersLine(holders, n = 3) {
  return holders
    .slice(0, n)
    .map((h) => `${h.address.slice(0, 10)}… ${h.percent.toFixed(1)}%${h.tag ? ` (${h.tag})` : ""}`)
    .join("; ");
}

/**
 * Pure classifier over one parsed GoPlus token-security result object.
 * @returns {{signal: string, evidence: string, detail: string, data: object}}
 */
export function classifyMintability(g) {
  if (!g || typeof g !== "object" || Object.keys(g).length === 0) {
    return {
      signal: "error",
      evidence: "GoPlus returned no data for this contract — mintability not assessed.",
      detail: "The GoPlus token-security response had no result entry for this address.",
      data: {},
    };
  }
  const holders = holderList(g);
  const nonLp = holders.filter((h) => !LP_TAG.test(h.tag));
  const topNonLp = nonLp[0] || null;
  const concentrated = topNonLp && topNonLp.percent >= 10;
  const supply =
    g.total_supply != null ? ` Total supply ${Number(g.total_supply).toLocaleString("en-US", { maximumFractionDigits: 0 })}.` : "";
  const holderLine = holders.length > 0 ? ` Top holders: ${topHoldersLine(holders)}.` : " No holder data returned.";
  const limits =
    " GoPlus did not report an owner address, so who holds the mint key is unknown — mintability is a code capability, not proof the key is live or abused.";
  const data = {
    method: "goplus",
    is_mintable: g.is_mintable ?? null,
    is_honeypot: g.is_honeypot ?? null,
    cannot_sell_all: g.cannot_sell_all ?? null,
    is_proxy: g.is_proxy ?? null,
    is_open_source: g.is_open_source ?? null,
    top_holders: holders.slice(0, 3),
    total_supply: g.total_supply ?? null,
  };

  // Note: Number(null) === 0, so never coerce here — a null is_mintable
  // (GoPlus returns null for proxies like USDC) means "unknown", not "not
  // mintable". Compare the raw value instead.
  const mintable = g.is_mintable;
  const isHoneypot = g.is_honeypot === 1 || g.is_honeypot === "1";
  const cannotSellAll = g.cannot_sell_all === 1 || g.cannot_sell_all === "1";

  if (isHoneypot || cannotSellAll) {
    return {
      signal: "critical",
      evidence: `GoPlus reports this token is a honeypot (is_honeypot=${g.is_honeypot ?? "n/a"}, cannot_sell_all=${g.cannot_sell_all ?? "n/a"}) — holders cannot exit.`,
      detail: `GoPlus token-security: is_honeypot=${g.is_honeypot ?? "n/a"}, cannot_sell_all=${g.cannot_sell_all ?? "n/a"}, is_mintable=${g.is_mintable ?? "n/a"}.${holderLine}`,
      data,
    };
  }

  if (mintable === 1 || mintable === "1") {
    const conc = concentrated
      ? ` Largest non-LP holder ${topNonLp.address} holds ${topNonLp.percent.toFixed(1)}% — mint authority plus a concentrated holder.`
      : topNonLp
        ? ` Largest non-LP holder holds ${topNonLp.percent.toFixed(1)}% (below the 10% concentration line).`
        : "";
    return {
      signal: "flag",
      evidence: `GoPlus reports supply is mintable (is_mintable=1).${conc}`,
      detail: `GoPlus token-security: is_mintable=1, is_proxy=${g.is_proxy ?? "n/a"}, is_open_source=${g.is_open_source ?? "n/a"}.${holderLine}${supply}${limits}`,
      data,
    };
  }

  if (mintable === 0 || mintable === "0") {
    return {
      signal: "pass",
      evidence: `GoPlus reports supply is not mintable (is_mintable=0).${holderLine}`,
      detail: `GoPlus token-security: is_mintable=0, is_proxy=${g.is_proxy ?? "n/a"}.${supply}`,
      data,
    };
  }

  // is_mintable null / missing — e.g. USDC's proxy returns null.
  return {
    signal: "inconclusive",
    evidence: `GoPlus returned no mintability value for this contract (is_mintable=${g.is_mintable ?? "n/a"}) — could not assess whether supply can be increased.${holderLine}`,
    detail: `GoPlus token-security: is_mintable=${g.is_mintable ?? "n/a"}, is_proxy=${g.is_proxy ?? "n/a"}, is_open_source=${g.is_open_source ?? "n/a"}.${supply}${limits}`,
    data,
  };
}

/** Pure scan of verified source for mint functions. */
export function scanSourceForMint(source) {
  const s = String(source || "");
  const hits = [];
  for (const re of [
    /function\s+mint\s*\([^)]*\)[^{;]*\{[^}]{0,200}/gi,
    /_mint\s*\([^)]*\)/gi,
    /\bonlyMinter\b/gi,
    /\bMINTER_ROLE\b/gi,
  ]) {
    const m = s.match(re);
    if (m) hits.push(...m.slice(0, 3).map((x) => x.replace(/\s+/g, " ").trim().slice(0, 120)));
  }
  return { hasMintFn: hits.length > 0, hits: [...new Set(hits)].slice(0, 5) };
}

async function fetchGoPlus(chainId, token, timeoutMs = 25000) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(
      `https://api.gopluslabs.io/api/v1/token_security/${chainId}?contract_addresses=${token}`,
      { headers: { "User-Agent": "ListingDesk/0.1" }, signal: ctrl.signal }
    );
    if (!res.ok) throw new Error(`GoPlus HTTP ${res.status}`);
    const body = await res.json();
    const key = Object.keys(body?.result || {}).find(
      (k) => k.toLowerCase() === token.toLowerCase()
    );
    return key ? body.result[key] : null;
  } finally {
    clearTimeout(t);
  }
}

/**
 * Run the mintability check. Never throws — failures become a signal.
 * @param {{token: string, chain: string, source: string}} opts
 * @returns {Promise<{method: string, signal: string, evidence: string, detail: string, data: object, latencyMs: number}>}
 */
export async function checkMintability({ token, chain, source }) {
  const startedMs = Date.now();
  const done = (out) => ({ ...out, latencyMs: Date.now() - startedMs });

  const chainId = GOPLUS_CHAIN_IDS[String(chain || "ethereum").toLowerCase()];
  const sourceScan = () => {
    const scan = scanSourceForMint(source);
    if (!source) {
      return done({
        method: "source-scan",
        signal: "error",
        evidence: "GoPlus unavailable and no verified source was available — mintability not assessed.",
        detail: "No GoPlus data and no verified source to scan for mint functions.",
        data: { method: "source-scan" },
      });
    }
    if (scan.hasMintFn) {
      return done({
        method: "source-scan",
        signal: "flag",
        evidence: `Verified source contains a mint function (source-scan fallback; GoPlus unavailable): ${scan.hits[0] || "mint"}.`,
        detail: `Source scan found mint-related code: ${scan.hits.join(" | ")}. GoPlus was unavailable, so holder concentration is unknown.`,
        data: { method: "source-scan", hits: scan.hits },
      });
    }
    return done({
      method: "source-scan",
      signal: "pass",
      evidence: "Verified source contains no mint function (source-scan fallback; GoPlus unavailable).",
      detail: "Scanned the verified source for function mint( / _mint( / onlyMinter / MINTER_ROLE — none found.",
      data: { method: "source-scan", hits: [] },
    });
  };

  if (!chainId) {
    // GoPlus has no mapping for this chain — go straight to the source scan.
    const r = sourceScan();
    r.detail += ` Chain "${chain}" has no GoPlus chain mapping.`;
    return r;
  }

  let g = null;
  let goplusError = "";
  try {
    g = await fetchGoPlus(chainId, token);
  } catch (e) {
    goplusError = String(e.message || e).slice(0, 200);
  }
  if (!g) {
    const r = sourceScan();
    r.detail += ` GoPlus ${goplusError ? `failed (${goplusError})` : "returned no data for this address"}.`;
    return r;
  }
  return done({ method: "goplus", ...classifyMintability(g) });
}
