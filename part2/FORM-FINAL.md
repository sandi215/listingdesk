# Telegraph Part 2 — isi form final (anjoman.ai/dashboard/submit)

Deadline: 2 Jan 2027 06:59 WIB. Akun Anjoman Aa (login di device browser).

## Identity / track / mission
- Builder: Sandi Supriatna (sandi215), ListingDesk (Part 1 entrant, Mission 01)
- Mission: 01 Exchange (supporting 14 Web3 Native & DeFi, 03 Institutional
  Markets, 06 Resources & Agriculture)
- Tracks: Miners/Providers, Evaluation Pool Material

## Contribution inventory
### Miners/Providers — 3 miners, 7 intents, Ethereum Sepolia
- listingdesk-fx (registration 7320): FX_NOW_EUR, FX_NOW_CAD, FX_NOW_SEK,
  CURRENCY_EXCHANGE_CONVERT — ECB reference rates via Frankfurter (keyless)
- listingdesk-weather (registration 7321): WEATHER_CHECK_TEMPERATURE,
  WEATHER_FORECAST_GENERAL — wttr.in (keyless)
- listingdesk-crypto (registration 7322): CRYPTO_PRICE_USD — Coinbase spot (keyless)
- YAML (public, sha256 committed on-chain):
  https://github.com/sandi215/listingdesk/tree/main/part2/miners
- Registration txs (Sepolia):
  - mint 10 test USDC: 0x82e1cc2c4efdd6540c5cc8f1c803b3cb370449bec26a9e394419586b5da60c8b
  - approve Diamond 1.6: 0xe55b4d132011af3cac438e98a17571274066110447edb0a77eeb9cbd28f1d813
  - register fx: 0xd5a21dbdb826605ed3919904d598842bb2ad8f1ea8f1fe8eb1d6bee87f611226
  - register weather: 0xa5b8715f56cbf9a361e652995b9369708fb14ea8698a3f49566c6609c63ee9cb
  - register crypto: 0xfe001d572e5586d055e886b8c9ea485f0f731635c5355e1b009eb8cb5244d62f
- Bond 1.6 test USDC (7 intents), min price 0.01 USDC, fee address builder wallet.
- First YAMLs were rejected by node schema check (input_schema/output_schema
  required); fixed YAMLs re-submitted via updateMiner, same ids, no extra bond:
  fx 0xc7eb99f6273a3c7edf63dd2c73b31144e1571911461457a42d1164c8affb291c,
  weather 0x9608f49280fb40f0ae9d0ed4fefb62fa20a5fa2dd1e72feb64dc1d47e7bc0687,
  crypto 0x4225c4db0069f528f88c3c54beb037babcb00c376d93bd238ffc06f8f8a66a2e.
- Miner wallet: 0x83291a838d361a2cB73869EB26ED9Fa140F0256D

### Evaluation Pool Material — 100 rows
- 60 CODE_REVIEW_GENERAL + 40 SMART_CONTRACT_AUDIT_GENERAL preference pairs
  with truth, provenance honestly labeled synthetic.
- EIP-191 signed uploads to devnode eval pool, submitter = miner wallet.
- Intake: received 60/40, accepted 60/40, duplicate 0, rejected 0.
  Material check snapshot 27 Dec 2026 ~08:39 WIB: CODE_REVIEW_GENERAL
  17 admitted, 20 quarantine needs_review, 1 pending, 22 rejected off_intent;
  SMART_CONTRACT_AUDIT_GENERAL 1 admitted, 39 pending. States keep moving
  node-side; live view via /api/evalpool/submissions/mine.
- Details: https://github.com/sandi215/listingdesk/blob/main/part2/eval/README.md
- Upload receipts: part2/eval-state.json in repo.

## MCP evidence
- @telegraphprotocol/telegraph-protocol-mcp v2.4.4, wallet mode,
  Ethereum Sepolia (eip155:11155111), escrow funded 1 test USDC
  (txs 0x820dc12a0733329d31467527fc0b150365d4067ba0b02418bee4b65b6915c76d,
  0xca83a70007d1e612b3dc2a395b2e8962ed0cbe11aaabfcc99f5e97b03e9e8a26).
- telegraph_ask CRYPTO_PRICE_USD "current spot price of BTC in USD":
  answer BTC $49,183.95 from miner id 6601, cost 0.01 test USDC,
  receipt 0x073ca101277399b5b151ea87d18cc3ec4d761c0b7d0d6d0978a96a7ef3386097,
  signal 0x7ce9fd7c3eec193ca13b7c817922cf8afce65c3299e393939b88d17be049805f.
- Full reproducible evidence: part2/mcp-evidence.json in repo.

## Demo (2:21)
https://github.com/sandi215/listingdesk/blob/main/part2/demo-listingdesk-part2.mp4

## Reproducible instructions
- Miners: GET https://devnode.telegraphprotocol.com/api/miners/7320 (7321, 7322),
  validation at /api/miners/{id}/validation, YAML at repo link above.
- Eval: GET /api/evalpool/submissions/mine?submitter=0x83291a838d361a2cB73869EB26ED9Fa140F0256D&intent_id=CODE_REVIEW_GENERAL
- MCP: install package above, wallet mode, telegraph_ask as recorded.

## GitHub coordination
- Issue #189 Mission 01: /claim + Scope comment (device browser).
