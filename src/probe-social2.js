// probe-social2.js — test whether the dedicated TradeWire social-bot miner
// (id 7457) answers SOCIAL_BOT_DETECTION_GENERAL with a real verdict,
// since TxLens returns null verdict/bot_score/signals for the same ask.
import { askEngine } from "./ask.js";

const receipt = await askEngine({
  route: "miner",
  miner: "7457",
  intent: "SOCIAL_BOT_DETECTION_GENERAL",
  message:
    "Is the X/Twitter account @circle (official account of Circle, issuer of USDC) a bot or a coordinated inauthentic account? Give a verdict HUMAN or BOT with a bot_score from 0 to 1 (1 = certainly a bot), and list the signals behind it: posting cadence, follower-graph clustering and coordination with other accounts.",
  params: { account: "@circle" },
});

console.log(JSON.stringify(receipt, null, 2));
