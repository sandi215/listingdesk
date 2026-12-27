# ListingDesk — Telegraph Season II Part 2 contributions

Mission 01 Exchange (supporting: 14 Web3 Native & DeFi, 03 Institutional
Markets, 06 Resources & Agriculture). Tracks: Miners/Providers and
Evaluation Pool Material. Reusing ListingDesk Part 1 context and the same
Anjoman account; everything below is new work built during Part 2
(17 Dec 2026 – 1 Jan 2027).

## Miners (declarative YAML, keyless upstreams, tested live 27 Dec 2026)

| Slug | Intents | Upstream |
| --- | --- | --- |
| `listingdesk-fx` | FX_NOW_EUR, FX_NOW_CAD, FX_NOW_SEK, CURRENCY_EXCHANGE_CONVERT | Frankfurter / ECB reference rates |
| `listingdesk-weather` | WEATHER_CHECK_TEMPERATURE, WEATHER_FORECAST_GENERAL | wttr.in |
| `listingdesk-crypto` | CRYPTO_PRICE_USD | Coinbase public spot price |

YAML files live in `part2/miners/`. Registered on Ethereum Sepolia via the
Telegraph Diamond; registration ids and transaction hashes are recorded in
the final Anjoman submission.

## Evaluation Pool Material

100 synthetic preference-pair rows (provenance honestly labeled synthetic):
60 `CODE_REVIEW_GENERAL` + 40 `SMART_CONTRACT_AUDIT_GENERAL`, uploaded to the
Telegraph evaluation pool with an EIP-191 signed submission. Details in
`part2/eval/README.md`.
