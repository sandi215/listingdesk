// probe-miner.js — one exploratory paid ask straight to TxLens (id 9002)
// to see whether the named miner answers SMART_CONTRACT_AUDIT_GENERAL
// with a real audit instead of the engine's last-resort general model.
import { askEngine } from "./ask.js";

const receipt = await askEngine({
  route: "miner",
  miner: "9002",
  intent: "SMART_CONTRACT_AUDIT_GENERAL",
  message:
    "Audit the smart contract at 0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48 (USDC stablecoin on Ethereum) for reentrancy, access control issues, integer overflows, mint/burn controls, pausability, proxy/upgradability and blacklist functions. Report each finding with severity, or state clearly if no issues were found.",
  // No params: the miner route rejects params for this intent
  // ("no_input_schema ... send it as a free-form query").
});

console.log(JSON.stringify(receipt, null, 2));
