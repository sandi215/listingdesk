# SUBMIT PACKET — ListingDesk (Telegraph Season II, Mission 01)

Prepared 29 Nov 2026 ~08:25 WIB. Everything below is ready to paste the moment
the repo exists, the video is on YouTube, and X #3 is posted.
Claim safe until ~30 Nov 16:59 WIB. Hackathon deadline 1 Dec 23:59 UTC = 2 Dec 06:59 WIB.
Official form: https://anjoman.ai/dashboard/submit (LIVE, Guest, no login, no CAPTCHA).

## Links still pending (fill when they exist)

- REPO: https://github.com/sandi215/listingdesk (Aa creates empty public repo in app, then push via API)
- VIDEO: <YouTube link — Aa uploads listingdesk-demo.mp4 (2:12, 1280x720) as Public>
- X #3: <link — post draft below from @Aldixx07>

## X update #3 (submit day) — draft, ~140 chars + links

> ListingDesk Day 4: demo recorded, submitting today — 6 checks in parallel, one signed memo, $0.05 per token. Repo + demo below. @Telegraphprotoc

X #1 (25 Nov): https://x.com/aldixx07/status/2125437108986974362
X #2 (27 Nov): https://x.com/aldixx07/status/2126207965808259409

## /submit comment for issue #189 (post via device browser — PAT cannot comment)

```
/submit ListingDesk — autonomous listing review agent (Telegraph Season II, Mission 01 Exchange, Track 03 Apps & Agents).

Repo: https://github.com/sandi215/listingdesk
Demo video: <YouTube link>
X updates: https://x.com/aldixx07/status/2125437108986974362 | https://x.com/aldixx07/status/2126207965808259409 | <X #3 link>

6 checks in parallel — 5 paid Telegraph asks ($0.01 each: audit, on-chain, sanctions, social, code review) + free GoPlus mintability read — signed LIST/REVIEW/REJECT memo with verification hash, $0.05 per memo, ~21s wall. Real memos: USDC, DAI, MAGA + failure case; receipts in repo (epoch 53). Official Anjoman form submitted as well.
```

## Official Anjoman form — field answers (Track 3, App 1)

Step 1 — Your entry:
- Team or project name: ListingDesk
- Contact: sandixhunter@gmail.com (X @Aldixx07)
- GitHub username: sandi215 — MUST have starred github.com/telegraphprotocol/bounties (Aa: star it in the app; entry requirement, Section 5)
- What may Telegraph share publicly? Allow all: Text, Images, Recordings, Tutorials, Anjoman experiences (does not affect technical score)
- Buyer introductions: agree

App 1:
- Project name: ListingDesk
- GitHub repository: https://github.com/sandi215/listingdesk
- Working or reviewer-access link: https://github.com/sandi215/listingdesk (CLI tool — the repo is the access point; run instructions in README)
- Demo video link: <YouTube link> (form requires 2–5 min; ours is 2:12, screen recording allowed)
- Live app link: (leave empty — no hosted app; CLI only)
- Missions it serves: Exchange
- Who is it for? Exchange listings, surveillance and counterparty-risk desks — teams that must decide whether to list a token. The problem occurs on every listing decision.
- What does it improve? Listing reviews today are slow, opaque and priced per seat. ListingDesk buys 5 intelligence checks in parallel through Telegraph and emits a signed memo with the evidence, receipts and cost line: $0.05 per token, ~21s wall.
- What does it do today? A CLI that takes a token contract + treasury wallet, buys audit / on-chain / sanctions / social / code-review via Telegraph (TxLens 9002, TradeWire 7457) plus a free GoPlus mintability read, and emits a signed LIST / REVIEW / REJECT memo with verification hash. Verified live 25 Nov: memos for USDC, DAI, MAGA + a failure case, receipts in the repo. $0.05 per memo, median ~21s wall.
- Why would someone adopt it? A defensible listing decision with verifiable inputs at $0.05 per token instead of slow manual review. Remaining before production: a hosted API/endpoint, broader token coverage, and LIST verdicts on clean tokens (every real token tested so far carries at least one flag or inconclusive — itself an honest finding about testnet data quality).
- How can someone try it, and who maintains it? Clone the repo, Node ≥ 18, no dependencies: `node src/run.js --fixture legit` (USDC), `--fixture legit-clean` (DAI), `--fixture risky` (MAGA), `--fixture failure`; `node src/selftest.js` (21 cases, no spend). Full run instructions in README. Maintained by Sandi Supriatna (sandi215).
- Purchased intelligence and outcome: 5 paid asks via Telegraph Engine Ask (Anjoman escrow, test USDC): SMART_CONTRACT_AUDIT_GENERAL, ONCHAIN_METRIC_VERIFY_GENERAL, SANCTIONS_SCREENING_MATCH_GENERAL, SOCIAL_BOT_DETECTION_GENERAL, CODE_REVIEW_GENERAL — $0.01 each with a receipt per ask. Outcome: a signed memo with verdict, evidence per check, verification hash and cost line. 8 memo runs on 25 Nov; escrow $4.55 of $5.00 remaining.
- How to run it: `node src/run.js --token 0x... --treasury 0x... [--social @handle --name NAME]`; outputs `runs/<memoId>.md` (memo), `.receipts.json` (every ask's receipt), `.source.sol` (verified source sent to code review). Testnet only, no real money, no mainnet. The agent never touches an API key — asks go through the Anjoman connector.
- Evidence: receipts JSON in runs/ (receipt_hash, epoch 53, $0.01 each, escrow rail, Telegraph chain); memo SHA-256 hashes listed in README (USDC 2818a6b7…bed04; USDC re-run c1a67e43…43309); selftest 21 cases green.
- Short public summary: ListingDesk — autonomous listing review agent for Telegraph Mission 01 (Exchange): buys 5 intelligence checks in parallel via Telegraph plus a free mintability read, and emits a signed LIST / REVIEW / REJECT memo with verification hash and a $0.05 cost line. Real memos for USDC, DAI, MAGA + a failure case. Try it: https://github.com/sandi215/listingdesk — built by sandi215.
- Links to H2 updates: X #1, X #2, X #3 links (one per line) — count toward growth points.

## App steps for Aa (when he opens the Muse app)

1. github.com/new → `listingdesk`, Public, Create (no README/gitignore/license).
2. Star github.com/telegraphprotocol/bounties (entry requirement).
3. Upload listingdesk-demo.mp4 to YouTube (Public) — send Yua the link.
4. Post X #3 from @Aldixx07 (draft above) — send Yua the link.
5. Post the /submit comment on issue #189 (text above) — or let Yua do it via device browser.
6. Yua then pushes the local commit to the new repo via API + submits the Anjoman form.
