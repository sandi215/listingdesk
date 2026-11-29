// probe-social.js — test whether SOCIAL_BOT_DETECTION answers with the
// account passed WITHOUT the "@" prefix.
import { askEngine } from "./ask.js";

const receipt = await askEngine({
  route: "miner",
  miner: "9002",
  intent: "SOCIAL_BOT_DETECTION_GENERAL",
  message:
    "Is the X/Twitter account circle (official account of Circle, issuer of USDC) a bot or a coordinated inauthentic account? Give a verdict HUMAN or BOT with a bot_score from 0 to 1 (1 = certainly a bot), and list the signals behind it.",
  params: { account: "circle" },
});

console.log(JSON.stringify(receipt, null, 2));
