# ListingDesk memo — USDC (0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48)

- Memo ID: listingdesk-2026-11-25-04-24-40-usdc
- Token: USDC — `0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48` on ethereum
- Treasury wallet: `0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045`
- Social: @circle
- Run: 2026-11-25T04:24:40.926Z → 2026-11-25T04:25:09.796Z
- Agent: ListingDesk (Telegraph Hackathon Season II, Mission 01 Exchange, route 1)

## Verdict: REVIEW

4 check(s) need human review: Smart contract audit (flag), Social bot detection (inconclusive), Code review (flag), Mintability (supply control) (inconclusive)

## Checks

| Check | Miner | Signal | Evidence | Cost (test USDC) | Latency |
| --- | --- | --- | --- | --- | --- |
| Smart contract audit (`SMART_CONTRACT_AUDIT_GENERAL`) | TxLens (id 9002) | FLAG | 2 high, 2 medium severity findings — top: upgradeTo() has no visible access check (FiatTokenProxy.sol:246) | 0.0100 | 6.6s |
| On-chain metrics (`ONCHAIN_METRIC_VERIFY_GENERAL`) | TxLens (id 9002) | PASS | Balance 5.7996 ETH at block 26489415 — miner returned the value in wei mislabeled as Gwei; independent Blockscout read matches. | 0.0100 | 5.8s |
| Sanctions screening (`SANCTIONS_SCREENING_MATCH_GENERAL`) | TxLens (id 9002) | PASS | No sanctions match (score not reported); lists checked not reported. | 0.0100 | 12.1s |
| Social bot detection (`SOCIAL_BOT_DETECTION_GENERAL`) | TradeWire Social Bot Detection (id 7457) | INCONCLUSIVE | Miner gave no usable verdict (verdict inconclusive, bot_score ?) — needs human read. | 0.0100 | 9.3s |
| Code review (`CODE_REVIEW_GENERAL`) | TxLens (id 9002) | FLAG | 6 finding(s) — top: "The private `_setImplementation` function does not guard against the zero address, allowing the proxy to be pointed to a non‑existent contract; add ` | 0.0100 | 26.2s |
| Mintability (supply control) (`MINTABILITY_FREE`) | GoPlus (free read) (id n/a) | INCONCLUSIVE | GoPlus returned no mintability value for this contract (is_mintable=n/a) — could not assess whether supply can be increased. Top holders: 0x37305b1c… 4.2%; 0xffa69c00… 3.3%; 0xad354cfb… 3.2%. | 0.0000 | 1.9s |

## Findings detail

### Smart contract audit — FLAG

Automated review of 0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48 on Ethereum rates it high risk: 2 high, 2 medium, 0 low severity findings in the verified source (FiatTokenProxy, via Sourcify). Reentrancy: no external call followed by a state change was found. Access control: 2 issues, first: upgradeTo() has no visible access check. Integer overflow: Solidity ^0.4.24 without SafeMath. Main findings: upgradeTo() has no visible access check (FiatTokenProxy.sol:246); upgradeToAndCall() has no visible access check (FiatTokenProxy.sol:260); Uses delegatecall (FiatTokenProxy.sol:41). This is an automated pattern check, not a full manual audit.

<details><summary>Raw miner answer</summary>

```
{"answer":"Automated review of 0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48 on Ethereum rates it high risk: 2 high, 2 medium, 0 low severity findings in the verified source (FiatTokenProxy, via Sourcify). Reentrancy: no external call followed by a state change was found. Access control: 2 issues, first: upgradeTo() has no visible access check. Integer overflow: Solidity ^0.4.24 without SafeMath. Main findings: upgradeTo() has no visible access check (FiatTokenProxy.sol:246); upgradeToAndCall() has no visible access check (FiatTokenProxy.sol:260); Uses delegatecall (FiatTokenProxy.sol:41). This is an automated pattern check, not a full manual audit.","bytecode_size":2143,"canonical":"eth:0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48:high:2:2:0","chain":"eth","compiler":"0.4.24+commit.e67f0147","confidence":0.8,"contract":"0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48","contract_name":"FiatTokenProxy","counts":{"high":2,"info":1,"low":0,"medium":2},"findings":[{"category":"access-control","detail":"upgradeTo() is publicly callable and changes sensitive state, but has no owner or role modifier and no msg.sender check in its body. Anyone may be able to call it.","location":"FiatTokenProxy.sol:246","severity":"high","title":"upgradeTo() has no visible access check"},{"category":"access-control","detail":"upgradeToAndCall() is publicly callable and changes sensitive state, but has no owner or role modifier and no msg.sender check in its body. Anyone may be able to call it.","location":"FiatTokenProxy.sol:260","severity":"high","title":"upgradeToAndCall() has no visible access check"},{"category":"dangerous-call","detail":"delegatecall runs another contract's code with this contract's storage. If the target can be influenced by a caller, it can take over the contract.","location":"FiatTokenProxy.sol:41","severity":"medium","title":"Uses delegatecall"},{"category":"integer-overflow","detail":"Before Solidity 0.8, arithmetic wraps around silently on overflow and underflow, and this code does not use SafeMath, so any arithmetic without its own range check can be pushed past its limits.","location":"pragma","severity":"medium","title":"Solidity ^0.4.24 without SafeMath"},{"category":"best-practice","detail":"The compiler version is not pinned (^0.4.24), so the code can be built with different compilers.","location":"pragma","severity":"info","title":"Floating pragma"}],"pragma":"^0.4.24","risk":"high","solidity_0_8_or_later":false,"source_note":null,"source_provider":"Sourcify","source_verified":true,"status":"ok","summary":"Automated review of 0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48 on Ethereum rates it high risk: 2 high, 2 medium, 0 low severity findings in the verified source (FiatTokenProxy, via Sourcify). Reentrancy: no external call followed by a state change was found. Access control: 2 issues, first: upgradeTo() has no visible access check. Integer overflow: Solidity ^0.4.24 without SafeMath. Main findings: upgradeTo() has no visible access check (FiatTokenProxy.sol:246); upgradeToAndCall() has no visible access check (FiatTokenProxy.sol:260); Uses delegatecall (FiatTokenProxy.sol:41). This is an automated pattern check, not a full manual audit.","uses_safemath":false}
```
</details>

### On-chain metrics — PASS

Miner balance_gwei: 5799564122593029000 (= 5.7996 ETH if read as wei). Independent cross-check (Blockscout): 5.7996 ETH. Values match within 0.00%.

<details><summary>Raw miner answer</summary>

```
{"balance_gwei":5799564122593029000,"address":"0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045","block":"26489415","chain":"eth","tx_count":null}
```
</details>

### Sanctions screening — PASS

No match. Best fuzzy score not reported.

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

### Code review — FLAG

Request changes. The private `_setImplementation` function does not guard against the zero address, allowing the proxy to be pointed to a non‑existent contract; add `require(newImplementation != address(0), "Implementation cannot be zero");`. The function is `private` but can be called from any internal context without admin checks; ensure it is only invoked from functions protected by the `ifAdmi

<details><summary>Raw miner answer</summary>

```
{"verdict":"Request changes","findings":["The private `_setImplementation` function does not guard against the zero address, allowing the proxy to be pointed to a non‑existent contract; add `require(newImplementation != address(0), \"Implementation cannot be zero\");`.","The function is `private` but can be called from any internal context without admin checks; ensure it is only invoked from functions protected by the `ifAdmin` modifier or make it `internal` and call it exclusively from admin‑only functions.","The `ADMIN_SLOT` constant is hard‑coded instead of being derived from `keccak256`, which risks a mismatch if the string changes; replace the literal with `bytes32 private constant ADMIN_SLOT = keccak256(\"org.zeppelinos.proxy.admin\");`.","The constructor uses `assert` to compare the slot to the hash, which will consume all gas on failure; replace with `require(ADMIN_SLOT == keccak256(\"org.zeppelinos.proxy.admin\"), \"Admin slot mismatch\");`.","The `ifAdmin` modifier is mentioned but not shown; ensure it correctly forwards non‑admin calls via `fallback` to the implementation to prevent accidental lock‑out.","Add NatSpec comments to clarify the purpose and restrictions of `_setImplementation` and the admin mechanisms for better readability."],"summary":"Request changes. The private `_setImplementation` function does not guard against the zero address, allowing the proxy to be pointed to a non‑existent contract; add `require(newImplementation != address(0), \"Implementation cannot be zero\");`. The function is `private` but can be called from any internal context without admin checks; ensure it is only invoked from functions protected by the `ifAdmin` modifier or make it `internal` and call it exclusively from admin‑only functions. The `ADMIN_SLOT` constant is hard‑coded instead of being derived from `keccak256`, which risks a mismatch if the string changes; replace the literal with `bytes32 private constant ADMIN_SLOT = keccak256(\"org.zeppelinos.proxy.admin\");`. The constructor uses `assert` to compare the slot to the hash, which will consume all gas on failure; replace with `require(ADMIN_SLOT == keccak256(\"org.zeppelinos.proxy.admin\"), \"Admin slot mismatch\");`. The `ifAdmin` modifier is mentioned but not shown; ensure it correctly forwards non‑admin calls via `fallback` to the implementation to prevent accidental lock‑out. Add NatSpec comments to clarify the purpose and restrictions of `_setImplementation` and the admin mechanisms for better readability."}
```
</details>

### Mintability (supply control) — INCONCLUSIVE

GoPlus token-security: is_mintable=n/a, is_proxy=1, is_open_source=1. Total supply 44,400,639,898. GoPlus did not report an owner address, so who holds the mint key is unknown — mintability is a code capability, not proof the key is live or abused.

<details><summary>Raw miner answer</summary>

```
{"method":"goplus","is_mintable":null,"is_honeypot":"0","cannot_sell_all":null,"is_proxy":"1","is_open_source":"1","top_holders":[{"address":"0x37305b1cd40574e4c5ce33f8e8306be057fd7341","percent":4.183842994513596,"tag":""},{"address":"0xffa69c0080582098af595156240214b742735a5e","percent":3.3400419526716805,"tag":""},{"address":"0xad354cfbaa4a8572dd6df021514a3931a8329ef5","percent":3.1531077113409496,"tag":""}],"total_supply":"44400639898.365848"}
```
</details>

## Cost

Total paid: **0.0500 test USDC** from the Anjoman escrow (testnet, no real value). Per-check costs are in the table above.
Slowest single check: 26.2s. Checks ran in parallel.

## Receipts (verify a purchase happened)

- SMART_CONTRACT_AUDIT_GENERAL: route `ask-miner:9002`, status 200, miner TxLens (id 9002), receipt_hash `0x31de8a8b1c800f8d5191b45f4671667fba1adcc78b68898f13519cb9219e691a`, epoch 53, amount 0.01 USDC.
- ONCHAIN_METRIC_VERIFY_GENERAL: route `ask-miner:9002`, status 200, miner TxLens (id 9002), receipt_hash `0xeb48f2126cb5d197f8c6b60b51e220b74b3c5fde6cc2fd7fd819bb7164379d7f`, epoch 53, amount 0.01 USDC.
- SANCTIONS_SCREENING_MATCH_GENERAL: route `ask-miner:9002`, status 200, miner TxLens (id 9002), receipt_hash `0x0522d5d4fe1ba3884f7b887efb68f205f16dfbacb43a2fed0605a026c27d84c3`, epoch 53, amount 0.01 USDC.
- SOCIAL_BOT_DETECTION_GENERAL: route `ask-miner:7457`, status 200, miner TradeWire Social Bot Detection (id 7457), receipt_hash `0x61ccb43835d2a31f1b1bcd8a7c1c6097b76819a63435d54a497b503002b80743`, epoch 53, amount 0.01 USDC.
- CODE_REVIEW_GENERAL: route `ask-miner:9002`, status 200, miner TxLens (id 9002), receipt_hash `0x56d0d40260bc824d8bf551328dd18aa7da706507ac31b049fe5a5516acca67f3`, epoch 53, amount 0.01 USDC.
- MINTABILITY_FREE: free read (`free-read:goplus`), no purchase — no receipt. Source: GoPlus (free read).

## Caveats

- Automated pattern checks can false-positive on proxy contracts (e.g. upgrade functions flagged without seeing the admin check). A FLAG on a proxy is a prompt for manual review, not proof of a vulnerability.
- A check answered by the engine's general-model fallback ("last resort") is marked INCONCLUSIVE and never counts as a pass — only live miner answers are listing evidence.
- This memo is a testnet demonstration for the Telegraph hackathon. It is not financial advice and not a listing decision by any exchange.

## Verification hash

`sha256:c1a67e43cac63a8e9e01c792a535f5f19e5fe6519de774e13448026f55f43309`

Hash covers the memo body above this section (same inputs + same miner answers = same hash).
