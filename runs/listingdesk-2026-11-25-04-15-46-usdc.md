# ListingDesk memo — USDC (0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48)

- Memo ID: listingdesk-2026-11-25-04-15-46-usdc
- Token: USDC — `0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48` on ethereum
- Treasury wallet: `0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045`
- Social: @circle
- Run: 2026-11-25T04:15:46.545Z → 2026-11-25T04:16:21.010Z
- Agent: ListingDesk (Telegraph Hackathon Season II, Mission 01 Exchange, route 1)

## Verdict: REVIEW

2 check(s) need human review: Smart contract audit (flag), Social bot detection (inconclusive)

## Checks

| Check | Miner | Signal | Evidence | Cost (test USDC) | Latency |
| --- | --- | --- | --- | --- | --- |
| Smart contract audit (`SMART_CONTRACT_AUDIT_GENERAL`) | TxLens (id 9002) | FLAG | 2 high, 2 medium severity findings — top: upgradeTo() has no visible access check (FiatTokenProxy.sol:246) | 0.0100 | 5.7s |
| On-chain metrics (`ONCHAIN_METRIC_VERIFY_GENERAL`) | TxLens (id 9002) | PASS | Balance 5799564122.5930 ETH, nonce 0 at block 26489415 (eth) | 0.0100 | 5.2s |
| Sanctions screening (`SANCTIONS_SCREENING_MATCH_GENERAL`) | TxLens (id 9002) | PASS | No sanctions match (best fuzzy score 0; lists checked: OFAC/EU/UN). | 0.0100 | 19.0s |
| Social bot detection (`SOCIAL_BOT_DETECTION_GENERAL`) | TradeWire Social Bot Detection (id 7457) | INCONCLUSIVE | Miner gave no usable verdict (verdict inconclusive, bot_score ?) — needs human read. | 0.0100 | 10.1s |
| Code review (`CODE_REVIEW_GENERAL`) | TxLens (id 9002) | PASS | Verdict: Approve — Approve. | 0.0100 | 32.5s |

## Findings detail

### Smart contract audit — FLAG

Automated review of 0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48 on Ethereum rates it high risk: 2 high, 2 medium, 0 low severity findings in the verified source (FiatTokenProxy, via Sourcify). Reentrancy: no external call followed by a state change was found. Access control: 2 issues, first: upgradeTo() has no visible access check. Integer overflow: Solidity ^0.4.24 without SafeMath. Main findings: upgradeTo() has no visible access check (FiatTokenProxy.sol:246); upgradeToAndCall() has no visible access check (FiatTokenProxy.sol:260); Uses delegatecall (FiatTokenProxy.sol:41). This is an automated pattern check, not a full manual audit.

<details><summary>Raw miner answer</summary>

```
{"answer":"Automated review of 0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48 on Ethereum rates it high risk: 2 high, 2 medium, 0 low severity findings in the verified source (FiatTokenProxy, via Sourcify). Reentrancy: no external call followed by a state change was found. Access control: 2 issues, first: upgradeTo() has no visible access check. Integer overflow: Solidity ^0.4.24 without SafeMath. Main findings: upgradeTo() has no visible access check (FiatTokenProxy.sol:246); upgradeToAndCall() has no visible access check (FiatTokenProxy.sol:260); Uses delegatecall (FiatTokenProxy.sol:41). This is an automated pattern check, not a full manual audit.","bytecode_size":2143,"canonical":"eth:0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48:high:2:2:0","chain":"eth","compiler":"0.4.24+commit.e67f0147","confidence":0.8,"contract":"0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48","contract_name":"FiatTokenProxy","counts":{"high":2,"info":1,"low":0,"medium":2},"findings":[{"category":"access-control","detail":"upgradeTo() is publicly callable and changes sensitive state, but has no owner or role modifier and no msg.sender check in its body. Anyone may be able to call it.","location":"FiatTokenProxy.sol:246","severity":"high","title":"upgradeTo() has no visible access check"},{"category":"access-control","detail":"upgradeToAndCall() is publicly callable and changes sensitive state, but has no owner or role modifier and no msg.sender check in its body. Anyone may be able to call it.","location":"FiatTokenProxy.sol:260","severity":"high","title":"upgradeToAndCall() has no visible access check"},{"category":"dangerous-call","detail":"delegatecall runs another contract's code with this contract's storage. If the target can be influenced by a caller, it can take over the contract.","location":"FiatTokenProxy.sol:41","severity":"medium","title":"Uses delegatecall"},{"category":"integer-overflow","detail":"Before Solidity 0.8, arithmetic wraps around silently on overflow and underflow, and this code does not use SafeMath, so any arithmetic without its own range check can be pushed past its limits.","location":"pragma","severity":"medium","title":"Solidity ^0.4.24 without SafeMath"},{"category":"best-practice","detail":"The compiler version is not pinned (^0.4.24), so the code can be built with different compilers.","location":"pragma","severity":"info","title":"Floating pragma"}],"pragma":"^0.4.24","risk":"high","solidity_0_8_or_later":false,"source_note":null,"source_provider":"Sourcify","source_verified":true,"status":"ok","summary":"Automated review of 0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48 on Ethereum rates it high risk: 2 high, 2 medium, 0 low severity findings in the verified source (FiatTokenProxy, via Sourcify). Reentrancy: no external call followed by a state change was found. Access control: 2 issues, first: upgradeTo() has no visible access check. Integer overflow: Solidity ^0.4.24 without SafeMath. Main findings: upgradeTo() has no visible access check (FiatTokenProxy.sol:246); upgradeToAndCall() has no visible access check (FiatTokenProxy.sol:260); Uses delegatecall (FiatTokenProxy.sol:41). This is an automated pattern check, not a full manual audit.","uses_safemath":false}
```
</details>

### On-chain metrics — PASS

Balance 5799564122.5930 ETH, nonce 0 at block 26489415 (eth)

<details><summary>Raw miner answer</summary>

```
{"balance_gwei":5799564122593029000,"address":"0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045","block":"26489415","chain":"eth","tx_count":null}
```
</details>

### Sanctions screening — PASS

No match. Best fuzzy score 0.

<details><summary>Raw miner answer</summary>

```
{"name":"0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045","matched":false,"matches":null,"lists":null,"match_score":null}
```
</details>

### Social bot detection — INCONCLUSIVE

verdict inconclusive, bot_score null.

<details><summary>Raw miner answer</summary>

```
{"account":"@circle","verdict":"inconclusive","bot_score":null,"signals":null}
```
</details>

### Code review — PASS

Approve.  The provided code is a standard, verified implementation of a proxy contract using Solidity 0.4.24, which is the correct version for this specific pattern. The `_delegate` function correctly uses inline assembly to copy calldata, execute a `delegatecall`, and handle the return data, ensuring that the proxy behaves transparently to the caller. The use of `revert(0, returndatasize)` on fai

<details><summary>Raw miner answer</summary>

```
{"verdict":"Approve","findings":null,"summary":"Approve.\n\nThe provided code is a standard, verified implementation of a proxy contract using Solidity 0.4.24, which is the correct version for this specific pattern. The `_delegate` function correctly uses inline assembly to copy calldata, execute a `delegatecall`, and handle the return data, ensuring that the proxy behaves transparently to the caller. The use of `revert(0, returndatasize)` on failure is appropriate for bubbling up errors from the implementation contract. No correctness bugs, security vulnerabilities, or performance issues are present in this snippet. The code is readable and follows established best practices for upgradeable contracts of that era. No changes are required."}
```
</details>

## Cost

Total paid: **0.0500 test USDC** from the Anjoman escrow (testnet, no real value). Per-check costs are in the table above.
Slowest single check: 32.5s. Checks ran in parallel.

## Receipts (verify a purchase happened)

- SMART_CONTRACT_AUDIT_GENERAL: route `ask-miner:9002`, status 200, miner TxLens (id 9002), receipt_hash `0xd6fa07b7dd06842f31b8601e45ed76a0214cf612971edda9f5ae2f4b68076103`, epoch 53, amount 0.01 USDC.
- ONCHAIN_METRIC_VERIFY_GENERAL: route `ask-miner:9002`, status 200, miner TxLens (id 9002), receipt_hash `0x02ae45ebcc9070ebc99d93670f739a9e5f3c74e2d5239d8447f357bf6399d0ed`, epoch 53, amount 0.01 USDC.
- SANCTIONS_SCREENING_MATCH_GENERAL: route `ask-miner:9002`, status 200, miner TxLens (id 9002), receipt_hash `0x7027a1b3a91832797303f3ca59458815f6404f36d9cc1d88f31d602b8a85bedf`, epoch 53, amount 0.01 USDC.
- SOCIAL_BOT_DETECTION_GENERAL: route `ask-miner:7457`, status 200, miner TradeWire Social Bot Detection (id 7457), receipt_hash `0x00762d8b4eea125da0ed76abc49da7258c8b604333d2e673cdd77a5749332547`, epoch 53, amount 0.01 USDC.
- CODE_REVIEW_GENERAL: route `ask-miner:9002`, status 200, miner TxLens (id 9002), receipt_hash `0x3f575229c2af9ee0568f24cf4069c1f05eeb37701e15daaac10a96d2dca578bf`, epoch 53, amount 0.01 USDC.

## Caveats

- Automated pattern checks can false-positive on proxy contracts (e.g. upgrade functions flagged without seeing the admin check). A FLAG on a proxy is a prompt for manual review, not proof of a vulnerability.
- A check answered by the engine's general-model fallback ("last resort") is marked INCONCLUSIVE and never counts as a pass — only live miner answers are listing evidence.
- This memo is a testnet demonstration for the Telegraph hackathon. It is not financial advice and not a listing decision by any exchange.

## Verification hash

`sha256:859266712e5cd551ebcf7c2c769eae23a31a0c588623c32afe241c72bef0d4cc`

Hash covers the memo body above this section (same inputs + same miner answers = same hash).
