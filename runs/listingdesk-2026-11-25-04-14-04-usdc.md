# ListingDesk memo — USDC (0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48)

- Memo ID: listingdesk-2026-11-25-04-14-04-usdc
- Token: USDC — `0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48` on ethereum
- Treasury wallet: `0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045`
- Social: @circle
- Run: 2026-11-25T04:14:04.224Z → 2026-11-25T04:14:35.292Z
- Agent: ListingDesk (Telegraph Hackathon Season II, Mission 01 Exchange, route 1)

## Verdict: REVIEW

3 check(s) need human review: Smart contract audit (flag), Social bot detection (inconclusive), Code review (error)

## Checks

| Check | Miner | Signal | Evidence | Cost (test USDC) | Latency |
| --- | --- | --- | --- | --- | --- |
| Smart contract audit (`SMART_CONTRACT_AUDIT_GENERAL`) | TxLens (id 9002) | FLAG | 2 high, 2 medium severity findings — top: upgradeTo() has no visible access check (FiatTokenProxy.sol:246) | 0.0100 | 5.9s |
| On-chain metrics (`ONCHAIN_METRIC_VERIFY_GENERAL`) | TxLens (id 9002) | PASS | Balance 5799564122.5930 ETH, nonce 0 at block 26489415 (eth) | 0.0100 | 27.9s |
| Sanctions screening (`SANCTIONS_SCREENING_MATCH_GENERAL`) | TxLens (id 9002) | PASS | No sanctions match (best fuzzy score 0; lists checked: OFAC/EU/UN). | 0.0100 | 28.6s |
| Social bot detection (`SOCIAL_BOT_DETECTION_GENERAL`) | TxLens (id 9002) | INCONCLUSIVE | Miner answered but gave no clear pass/flag — needs human read. | 0.0100 | 13.0s |
| Code review (`CODE_REVIEW_GENERAL`) | n/a (id n/a) | ERROR | Ask failed (400): {"error":"invalid_params","intent":"CODE_REVIEW_GENERAL","message":"Some inputs were not accepted. code: code: is 11012 characters, over the 2000 limit","problems":[{"param":"code","code":"size","mess | unknown | 3.8s |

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

{"account":"@circle","verdict":null,"bot_score":null,"signals":null}

<details><summary>Raw miner answer</summary>

```
{"account":"@circle","verdict":null,"bot_score":null,"signals":null}
```
</details>

### Code review — ERROR

{"error":"invalid_params","intent":"CODE_REVIEW_GENERAL","message":"Some inputs were not accepted. code: code: is 11012 characters, over the 2000 limit","problems":[{"param":"code","code":"size","message":"code: is 11012 characters, over the 2000 limit"}],"schema_version":3}

Ask error: {"error":"invalid_params","intent":"CODE_REVIEW_GENERAL","message":"Some inputs were not accepted. code: code: is 11012 characters, over the 2000 limit","problems":[{"param":"code","code":"size","message":"code: is 11012 characters, over the 2000 limit"}],"schema_version":3}

## Cost

Total paid: **0.0400 test USDC** across checks with a reported price; some checks did not report a price (shown as "unknown" above). All spend is testnet USDC from the Anjoman escrow — no real value.
Slowest single check: 28.6s. Checks ran in parallel.

## Receipts (verify a purchase happened)

- SMART_CONTRACT_AUDIT_GENERAL: route `ask-miner:9002`, status 200, miner TxLens (id 9002), receipt_hash `0xb1c4a95f3dfb7b161ead85b350291b90e9e8b50831e6fbfdea84ceaeab9fca2a`, epoch 53, amount 0.01 USDC.
- ONCHAIN_METRIC_VERIFY_GENERAL: route `ask-miner:9002`, status 200, miner TxLens (id 9002), receipt_hash `0x659c68b22664ebba7f5520d7e5ac2e39ceed30bdd99112ce94a48b3dc03d9e22`, epoch 53, amount 0.01 USDC.
- SANCTIONS_SCREENING_MATCH_GENERAL: route `ask-miner:9002`, status 200, miner TxLens (id 9002), receipt_hash `0x9e0cb64a827d6d914ff6f833dab4cdda350c36676a398506189333c9147752f9`, epoch 53, amount 0.01 USDC.
- SOCIAL_BOT_DETECTION_GENERAL: route `ask-miner:9002`, status 200, miner TxLens (id 9002), receipt_hash `0x355da9fe32d7d20ce20869be162f12440caf96c5c9a50eace76f88fc617d8f13`, epoch 53, amount 0.01 USDC.
- CODE_REVIEW_GENERAL: route `ask-miner:9002`, status 400, miner ? (id ?), receipt_hash `n/a`, epoch n/a, amount n/a.

## Caveats

- Automated pattern checks can false-positive on proxy contracts (e.g. upgrade functions flagged without seeing the admin check). A FLAG on a proxy is a prompt for manual review, not proof of a vulnerability.
- A check answered by the engine's general-model fallback ("last resort") is marked INCONCLUSIVE and never counts as a pass — only live miner answers are listing evidence.
- This memo is a testnet demonstration for the Telegraph hackathon. It is not financial advice and not a listing decision by any exchange.

## Verification hash

`sha256:8203020f5245aff8667ca175269ddc36f9e85feb4edf26be5fddcc58c960d240`

Hash covers the memo body above this section (same inputs + same miner answers = same hash).
