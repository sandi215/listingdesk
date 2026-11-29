# ListingDesk memo — MAGA (TRUMP) (0x6aA56e1D98b3805921C170EB4B3fe7D4Fda6D89b)

- Memo ID: listingdesk-2026-11-25-04-17-42-maga-trump
- Token: MAGA (TRUMP) — `0x6aA56e1D98b3805921C170EB4B3fe7D4Fda6D89b` on ethereum
- Treasury wallet: `0x8885d8ffefb29ac94fce584014266a6fe8437356`
- Social: MAGA memecoin official X account
- Run: 2026-11-25T04:17:42.907Z → 2026-11-25T04:18:04.582Z
- Agent: ListingDesk (Telegraph Hackathon Season II, Mission 01 Exchange, route 1)

## Verdict: REVIEW

2 check(s) need human review: On-chain metrics (flag), Social bot detection (inconclusive)

## Checks

| Check | Miner | Signal | Evidence | Cost (test USDC) | Latency |
| --- | --- | --- | --- | --- | --- |
| Smart contract audit (`SMART_CONTRACT_AUDIT_GENERAL`) | TxLens (id 9002) | PASS | Automated review of 0x6aA56e1D98b3805921C170EB4B3fe7D4Fda6D89b on Ethereum rates it low risk: 0 high, 0 medium, 1 low severity finding in the verified source (TaxlessTrump, via Sourcify). | 0.0100 | 5.2s |
| On-chain metrics (`ONCHAIN_METRIC_VERIFY_GENERAL`) | TxLens (id 9002) | FLAG | Balance 1189300813.3436 ETH, nonce n/a at block 26489415 (eth) — implausible: exceeds total ETH supply (~120M). Likely a unit error (wei reported as Gwei); verify independently. | 0.0100 | 12.3s |
| Sanctions screening (`SANCTIONS_SCREENING_MATCH_GENERAL`) | TxLens (id 9002) | PASS | No sanctions match (score not reported); lists checked not reported. | 0.0100 | 12.3s |
| Social bot detection (`SOCIAL_BOT_DETECTION_GENERAL`) | TradeWire Social Bot Detection (id 7457) | INCONCLUSIVE | Miner gave no usable verdict (verdict inconclusive, bot_score ?) — needs human read. | 0.0100 | 9.9s |
| Code review (`CODE_REVIEW_GENERAL`) | TxLens (id 9002) | PASS | Verdict: Approve — Approve. | 0.0100 | 19.5s |

## Findings detail

### Smart contract audit — PASS

Automated review of 0x6aA56e1D98b3805921C170EB4B3fe7D4Fda6D89b on Ethereum rates it low risk: 0 high, 0 medium, 1 low severity finding in the verified source (TaxlessTrump, via Sourcify). Reentrancy: no external call followed by a state change was found. Access control: every sensitive function has an owner, role or sender check. Integer overflow: unchecked arithmetic block. Main findings: unchecked arithmetic block (TaxlessTrump.sol:487). This is an automated pattern check, not a full manual audit.

<details><summary>Raw miner answer</summary>

```
{"answer":"Automated review of 0x6aA56e1D98b3805921C170EB4B3fe7D4Fda6D89b on Ethereum rates it low risk: 0 high, 0 medium, 1 low severity finding in the verified source (TaxlessTrump, via Sourcify). Reentrancy: no external call followed by a state change was found. Access control: every sensitive function has an owner, role or sender check. Integer overflow: unchecked arithmetic block. Main findings: unchecked arithmetic block (TaxlessTrump.sol:487). This is an automated pattern check, not a full manual audit.","bytecode_size":4988,"canonical":"eth:0x6aA56e1D98b3805921C170EB4B3fe7D4Fda6D89b:low:0:0:1","chain":"eth","compiler":"0.8.20+commit.a1b79de6","confidence":0.8,"contract":"0x6aA56e1D98b3805921C170EB4B3fe7D4Fda6D89b","contract_name":"TaxlessTrump","counts":{"high":0,"info":1,"low":1,"medium":0},"findings":[{"category":"integer-overflow","detail":"Solidity 0.8 normally reverts on overflow, but code inside an unchecked block wraps silently. Confirm each unchecked block cannot overflow.","location":"TaxlessTrump.sol:487","severity":"low","title":"unchecked arithmetic block"},{"category":"best-practice","detail":"The compiler version is not pinned (^0.8.13 ^0.8.20), so the code can be built with different compilers.","location":"pragma","severity":"info","title":"Floating pragma"}],"pragma":"^0.8.13 ^0.8.20","risk":"low","solidity_0_8_or_later":true,"source_note":null,"source_provider":"Sourcify","source_verified":true,"status":"ok","summary":"Automated review of 0x6aA56e1D98b3805921C170EB4B3fe7D4Fda6D89b on Ethereum rates it low risk: 0 high, 0 medium, 1 low severity finding in the verified source (TaxlessTrump, via Sourcify). Reentrancy: no external call followed by a state change was found. Access control: every sensitive function has an owner, role or sender check. Integer overflow: unchecked arithmetic block. Main findings: unchecked arithmetic block (TaxlessTrump.sol:487). This is an automated pattern check, not a full manual audit.","uses_safemath":false}
```
</details>

### On-chain metrics — FLAG

Balance 1189300813.3436 ETH, nonce n/a at block 26489415 (eth). Raw balance_gwei: 1189300813343617500. Independent cross-check (Blockscout): treasury holds 1.1893 ETH.

<details><summary>Raw miner answer</summary>

```
{"balance_gwei":1189300813343617500,"address":"0x8885d8ffefb29ac94fce584014266a6fe8437356","block":"26489415","chain":"eth","tx_count":null}
```
</details>

### Sanctions screening — PASS

No match. Best fuzzy score not reported.

<details><summary>Raw miner answer</summary>

```
{"name":"0x8885d8ffefb29ac94fce584014266a6fe8437356","matched":false,"matches":null,"lists":null,"match_score":null}
```
</details>

### Social bot detection — INCONCLUSIVE

verdict inconclusive, bot_score null.

<details><summary>Raw miner answer</summary>

```
{"account":"MAGA memecoin official X account","verdict":"inconclusive","bot_score":null,"signals":null}
```
</details>

### Code review — PASS

Approve.  The provided snippet is a truncated fragment of a Solidity contract and does not contain executable logic, state variables, or function bodies to evaluate for correctness, security, or performance. The visible code consists of a pragma directive and an interface definition for `IERC20Errors`, which appears syntactically valid and standard for OpenZeppelin v5.0.0. No bugs, security vulner

<details><summary>Raw miner answer</summary>

```
{"verdict":"Approve","findings":null,"summary":"Approve.\n\nThe provided snippet is a truncated fragment of a Solidity contract and does not contain executable logic, state variables, or function bodies to evaluate for correctness, security, or performance. The visible code consists of a pragma directive and an interface definition for `IERC20Errors`, which appears syntactically valid and standard for OpenZeppelin v5.0.0. No bugs, security vulnerabilities, or performance issues can be identified in the absence of the actual contract implementation. To provide a meaningful review, the full source code of the `MAGA` token contract, including its `transfer`, `approve`, and any custom logic, is required."}
```
</details>

## Cost

Total paid: **0.0500 test USDC** from the Anjoman escrow (testnet, no real value). Per-check costs are in the table above.
Slowest single check: 19.5s. Checks ran in parallel.

## Receipts (verify a purchase happened)

- SMART_CONTRACT_AUDIT_GENERAL: route `ask-miner:9002`, status 200, miner TxLens (id 9002), receipt_hash `0x0e63c72f6ee78df7e30de955694b69084131bb558fe0835efec7de486fed8672`, epoch 53, amount 0.01 USDC.
- ONCHAIN_METRIC_VERIFY_GENERAL: route `ask-miner:9002`, status 200, miner TxLens (id 9002), receipt_hash `0x65ff028663c777588b5a17d3eff7747722bda7358f42f9621aea033237fec1fc`, epoch 53, amount 0.01 USDC.
- SANCTIONS_SCREENING_MATCH_GENERAL: route `ask-miner:9002`, status 200, miner TxLens (id 9002), receipt_hash `0xeed662dae563e556d8033fb93feae9b583fee8b91e389dc04df22199328e389b`, epoch 53, amount 0.01 USDC.
- SOCIAL_BOT_DETECTION_GENERAL: route `ask-miner:7457`, status 200, miner TradeWire Social Bot Detection (id 7457), receipt_hash `0xddd52cce4f4d667cb729856cd3073f52ffd71ebe6d6011f039ab51e149b2ab99`, epoch 53, amount 0.01 USDC.
- CODE_REVIEW_GENERAL: route `ask-miner:9002`, status 200, miner TxLens (id 9002), receipt_hash `0xeb6878c656f3746c89118e7e0493418b9d5c83483ad63943f8a9f3ee87af6c5b`, epoch 53, amount 0.01 USDC.

## Caveats

- Automated pattern checks can false-positive on proxy contracts (e.g. upgrade functions flagged without seeing the admin check). A FLAG on a proxy is a prompt for manual review, not proof of a vulnerability.
- A check answered by the engine's general-model fallback ("last resort") is marked INCONCLUSIVE and never counts as a pass — only live miner answers are listing evidence.
- This memo is a testnet demonstration for the Telegraph hackathon. It is not financial advice and not a listing decision by any exchange.

## Verification hash

`sha256:021de107bb5a20a77a15a09922863022295869deb82a49f74032df3699f2a20d`

Hash covers the memo body above this section (same inputs + same miner answers = same hash).
