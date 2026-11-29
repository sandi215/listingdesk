# Day 4 prep — ListingDesk (Telegraph Mission 01, #189)

Prepared 25 Nov 11:28 WIB. Do NOT post anything from here before its date.

## X update #2 — POST 27 Nov (different date from #1 on 25 Nov), from @Aldixx07 via DEVICE browser

Draft (205 chars, verified):

> ListingDesk Day 3: core done — 6 checks in parallel (audit, on-chain, sanctions, social, code review + mintability). Real memos for USDC, DAI, MAGA at $0.05 each, ~21s. Demo + submit next. @Telegraphprotoc

Rules: 3 public updates on different dates, tag @Telegraphprotoc (20 pts growth). #1 posted 25 Nov (https://x.com/aldixx07/status/2125437108986974362). #3 target 28 Nov (submit day).

## Demo video — record 28 Nov (Day 4), ≤3 min, screen recording + on-screen text, NO human on camera, NO voiceover needed

Shots (terminal, ~/workspace/hackathons/listingdesk):
1. `node src/run.js --token 0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48 --treasury 0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045` — show 6 checks running in parallel. Text overlay: "6 checks, one command".
2. Open the memo markdown — verdict REVIEW, checks table, cost line $0.05. Text overlay: "Signed memo + verification hash + cost".
3. Show a receipts JSON excerpt (receipt_hash, epoch 53, $0.01 each). Text overlay: "Every check has a paid receipt".
4. MAGA memo — mintability FLAG. Text overlay: "Mintability caught what the audit missed".
5. End card: "ListingDesk — Telegraph Season II, Mission 01" + repo/issue link.

Keep each shot tight; total ≤3:00. Reuse the real runs in runs/ if a live run is slow (~21s median wall is fine to show live).

## /submit — 28 Nov
- `/submit` comment on #189 + official form if live (check https://hackathon.telegraphprotocol.com — form was "opens later" per 15 Nov).
- Next /progress due ~28 Nov 11:27 WIB (72h after the 25 Nov 11:27 /progress) — /submit on the 28th covers it; if submit slips past 11:27, post another /progress first.
