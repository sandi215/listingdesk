# Telegraph Part 2 — Evaluation Pool Material

Synthetic preference-pair evaluation data for two intents. Not yet uploaded or signed.

## Files

| File | Intent | Rows |
| --- | --- | ---: |
| `code-review-general.jsonl` | `CODE_REVIEW_GENERAL` | 60 |
| `smart-contract-audit-general.jsonl` | `SMART_CONTRACT_AUDIT_GENERAL` | 40 |

Each line is one JSON object with `prompt`, `truth`, `chosen`, `rejected`,
`label_kind: "preference_pair"`, and `provenance: {"source_kind": "synthetic"}`.

## Coverage

- **Code review (60):** Python, JavaScript/TypeScript/Node/React, Go, Java,
  Rust, SQL, PHP, Ruby/Rails, C/C++, C#, Kotlin. Bug classes include
  off-by-one, race conditions, SQL/XSS/CSV injection, IDOR and mass
  assignment, null handling, resource leaks, auth bypass (JWT decode,
  session fixation), integer overflow/wraparound, timezone handling,
  floating-point money, cache stampede, prototype pollution, weak
  randomness/password hashing, blocking async code, and deadlocks.
  Includes correct-code cases (parameterized SQL, sound debounce) where the
  right review is "no bug here", plus an ambiguous diff hunk where the
  correct answer is to ask for context instead of inventing certainty.
- **Smart contract audit (40):** reentrancy (incl. read-only), access
  control, stale oracle data, unchecked calls, `tx.origin`, delegatecall /
  unprotected upgrade, signature replay and malleability, share-inflation
  rounding, frontrunning/sandwiching, uninitialized proxy, predictable
  randomness, flash-loan governance, push-payment DoS, `selfdestruct`,
  non-standard ERC20 returns, storage collision, assembly overflow,
  centralization, rebasing tokens, unauthenticated cross-chain mint,
  forced-ETH accounting, permit front-running, UUPS authorization, spot
  price manipulation, vesting edge cases, and NFT mint reentrancy.
  Includes acceptable-pattern cases (month-scale timestamp unlock,
  disabled initializers) and an ambiguous setter where severity cannot be
  rated without the rest of the contract.

In every row, `rejected` is a plausible but wrong review (wrong diagnosis,
false "this is safe", or a fix that would break things), and length is not a
label cue: `rejected` is longer than `chosen` in 29/60 code-review rows and
15/40 audit rows.

## Provenance

All rows are honestly labeled `provenance.source_kind: "synthetic"`. They
were authored for this pool, not collected from humans, and no row claims
human origin.

## Validation

Validated locally with a Python script (no network) checking, per file:

- exact row count (60 / 40) and every line parses as JSON;
- all required fields present, `label_kind` and `provenance` exact;
- prompt length within 16–16000 chars (observed 114–311);
- `truth`/`chosen`/`rejected` each at least 40 chars;
- `chosen != rejected`, `truth != rejected`, `chosen != truth`;
- prompts unique within and across files;
- worst pairwise prompt similarity (difflib ratio) 0.453 in
  `code-review-general.jsonl` and 0.508 in
  `smart-contract-audit-general.jsonl` — well under the 85%
  near-duplicate threshold.

Result: **ALL VALIDATION PASSED** (2026-12-27).
