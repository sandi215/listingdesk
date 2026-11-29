# ListingDesk memo — USDC (0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48)

- Memo ID: listingdesk-2026-11-25-04-11-27-usdc
- Token: USDC — `0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48` on ethereum
- Treasury wallet: `0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045`
- Social: @circle
- Run: 2026-11-25T04:11:27.532Z → 2026-11-25T04:11:47.781Z
- Agent: ListingDesk (Telegraph Hackathon Season II, Mission 01 Exchange, route 1)

## Verdict: REVIEW

5 check(s) need human review: Smart contract audit (flag), On-chain metrics (error), Sanctions screening (error), Social bot detection (inconclusive), Code review (inconclusive)

## Checks

| Check | Miner | Signal | Evidence | Cost (test USDC) | Latency |
| --- | --- | --- | --- | --- | --- |
| Smart contract audit (`SMART_CONTRACT_AUDIT_GENERAL`) | TxLens (id 9002) | FLAG | 2 high, 2 medium severity findings — top: upgradeTo() has no visible access check (FiatTokenProxy.sol:246) | 0.0100 | 6.5s |
| On-chain metrics (`ONCHAIN_METRIC_VERIFY_GENERAL`) | n/a (id n/a) | ERROR | Ask failed (400): {"error":"invalid_params","intent":"ONCHAIN_METRIC_VERIFY_GENERAL","message":"Some inputs were not accepted. block: block is required (integer)","problems":[{"param":"block","code":"missing","message" | unknown | 13.8s |
| Sanctions screening (`SANCTIONS_SCREENING_MATCH_GENERAL`) | n/a (id n/a) | ERROR | Ask failed (400): {"error":"invalid_params","intent":"SANCTIONS_SCREENING_MATCH_GENERAL","message":"Some inputs were not accepted. name: name is required (string)","problems":[{"param":"name","code":"missing","message" | unknown | 4.5s |
| Social bot detection (`SOCIAL_BOT_DETECTION_GENERAL`) | TxLens (id 9002) | INCONCLUSIVE | Miner answered but gave no clear pass/flag — needs human read. | 0.0100 | 10.7s |
| Code review (`CODE_REVIEW_GENERAL`) | TxLens (id 9002) | INCONCLUSIVE | Miner answered but gave no clear pass/flag — needs human read. | 0.0100 | 20.2s |

## Findings detail

### Smart contract audit — FLAG

Automated review of 0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48 on Ethereum rates it high risk: 2 high, 2 medium, 0 low severity findings in the verified source (FiatTokenProxy, via Sourcify). Reentrancy: no external call followed by a state change was found. Access control: 2 issues, first: upgradeTo() has no visible access check. Integer overflow: Solidity ^0.4.24 without SafeMath. Main findings: upgradeTo() has no visible access check (FiatTokenProxy.sol:246); upgradeToAndCall() has no visible access check (FiatTokenProxy.sol:260); Uses delegatecall (FiatTokenProxy.sol:41). This is an automated pattern check, not a full manual audit.

<details><summary>Raw miner answer</summary>

```
{"answer":"Automated review of 0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48 on Ethereum rates it high risk: 2 high, 2 medium, 0 low severity findings in the verified source (FiatTokenProxy, via Sourcify). Reentrancy: no external call followed by a state change was found. Access control: 2 issues, first: upgradeTo() has no visible access check. Integer overflow: Solidity ^0.4.24 without SafeMath. Main findings: upgradeTo() has no visible access check (FiatTokenProxy.sol:246); upgradeToAndCall() has no visible access check (FiatTokenProxy.sol:260); Uses delegatecall (FiatTokenProxy.sol:41). This is an automated pattern check, not a full manual audit.","bytecode_size":2143,"canonical":"eth:0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48:high:2:2:0","chain":"eth","compiler":"0.4.24+commit.e67f0147","confidence":0.8,"contract":"0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48","contract_name":"FiatTokenProxy","counts":{"high":2,"info":1,"low":0,"medium":2},"findings":[{"category":"access-control","detail":"upgradeTo() is publicly callable and changes sensitive state, but has no owner or role modifier and no msg.sender check in its body. Anyone may be able to call it.","location":"FiatTokenProxy.sol:246","severity":"high","title":"upgradeTo() has no visible access check"},{"category":"access-control","detail":"upgradeToAndCall() is publicly callable and changes sensitive state, but has no owner or role modifier and no msg.sender check in its body. Anyone may be able to call it.","location":"FiatTokenProxy.sol:260","severity":"high","title":"upgradeToAndCall() has no visible access check"},{"category":"dangerous-call","detail":"delegatecall runs another contract's code with this contract's storage. If the target can be influenced by a caller, it can take over the contract.","location":"FiatTokenProxy.sol:41","severity":"medium","title":"Uses delegatecall"},{"category":"integer-overflow","detail":"Before Solidity 0.8, arithmetic wraps around silently on overflow and underflow, and this code does not use SafeMath, so any arithmetic without its own range check can be pushed past its limits.","location":"pragma","severity":"medium","title":"Solidity ^0.4.24 without SafeMath"},{"category":"best-practice","detail":"The compiler version is not pinned (^0.4.24), so the code can be built with different compilers.","location":"pragma","severity":"info","title":"Floating pragma"}],"pragma":"^0.4.24","risk":"high","solidity_0_8_or_later":false,"source_note":null,"source_provider":"Sourcify","source_verified":true,"status":"ok","summary":"Automated review of 0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48 on Ethereum rates it high risk: 2 high, 2 medium, 0 low severity findings in the verified source (FiatTokenProxy, via Sourcify). Reentrancy: no external call followed by a state change was found. Access control: 2 issues, first: upgradeTo() has no visible access check. Integer overflow: Solidity ^0.4.24 without SafeMath. Main findings: upgradeTo() has no visible access check (FiatTokenProxy.sol:246); upgradeToAndCall() has no visible access check (FiatTokenProxy.sol:260); Uses delegatecall (FiatTokenProxy.sol:41). This is an automated pattern check, not a full manual audit.","uses_safemath":false}
```
</details>

### On-chain metrics — ERROR

{"error":"invalid_params","intent":"ONCHAIN_METRIC_VERIFY_GENERAL","message":"Some inputs were not accepted. block: block is required (integer)","problems":[{"param":"block","code":"missing","message":"block is required (integer)"}],"schema_version":4}

Ask error: {"error":"invalid_params","intent":"ONCHAIN_METRIC_VERIFY_GENERAL","message":"Some inputs were not accepted. block: block is required (integer)","problems":[{"param":"block","code":"missing","message":"block is required (integer)"}],"schema_version":4}

### Sanctions screening — ERROR

{"error":"invalid_params","intent":"SANCTIONS_SCREENING_MATCH_GENERAL","message":"Some inputs were not accepted. name: name is required (string)","problems":[{"param":"name","code":"missing","message":"name is required (string)"}],"schema_version":3}

Ask error: {"error":"invalid_params","intent":"SANCTIONS_SCREENING_MATCH_GENERAL","message":"Some inputs were not accepted. name: name is required (string)","problems":[{"param":"name","code":"missing","message":"name is required (string)"}],"schema_version":3}

### Social bot detection — INCONCLUSIVE

{"account":"@circle","verdict":null,"bot_score":0.8,"signals":null}

<details><summary>Raw miner answer</summary>

```
{"account":"@circle","verdict":null,"bot_score":0.8,"signals":null}
```
</details>

### Code review — INCONCLUSIVE

{"verdict":"Comment","findings":null,"summary":"Comment.

<details><summary>Raw miner answer</summary>

```
{"verdict":"Comment","findings":null,"summary":"Comment. The supplied text contains only a single Ethereum address and no code or diff to review. To provide a meaningful assessment, I would need the actual code or a diff that references this address."}
```
</details>

## Cost

Total paid: **0.0300 test USDC** across checks with a reported price; some checks did not report a price (shown as "unknown" above). All spend is testnet USDC from the Anjoman escrow — no real value.
Slowest single check: 20.2s. Checks ran in parallel.

## Receipts (verify a purchase happened)

- SMART_CONTRACT_AUDIT_GENERAL: route `ask-miner:9002`, status 200, miner TxLens (id 9002), receipt_hash `0x004fc9d0957296f3d386c625fcdfdcf0ce866c0666c34cac243b6490cc6ea023`, epoch 52, amount 0.01 USDC.
- ONCHAIN_METRIC_VERIFY_GENERAL: route `ask-miner:9002`, status 400, miner ? (id ?), receipt_hash `n/a`, epoch n/a, amount n/a.
- SANCTIONS_SCREENING_MATCH_GENERAL: route `ask-miner:9002`, status 400, miner ? (id ?), receipt_hash `n/a`, epoch n/a, amount n/a.
- SOCIAL_BOT_DETECTION_GENERAL: route `ask-miner:9002`, status 200, miner TxLens (id 9002), receipt_hash `0xa5809e5c4472bd85a7628c68d19915be63ad9c36a270f5842ec9111245ddc189`, epoch 52, amount 0.01 USDC.
- CODE_REVIEW_GENERAL: route `ask-miner:9002`, status 200, miner TxLens (id 9002), receipt_hash `0x30cc1b5137481038b28bb70fbf018e786ebfdd45f3113e7c62df823abd03eb8d`, epoch 52, amount 0.01 USDC.

## Caveats

- Automated pattern checks can false-positive on proxy contracts (e.g. upgrade functions flagged without seeing the admin check). A FLAG on a proxy is a prompt for manual review, not proof of a vulnerability.
- A check answered by the engine's general-model fallback ("last resort") is marked INCONCLUSIVE and never counts as a pass — only live miner answers are listing evidence.
- This memo is a testnet demonstration for the Telegraph hackathon. It is not financial advice and not a listing decision by any exchange.

## Verification hash

`sha256:c299c47b5e128f9a6cbdeb47cd06dae9829ea980cb3ad4a99ac8ce39cac24ca8`

Hash covers the memo body above this section (same inputs + same miner answers = same hash).
