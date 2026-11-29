// probe.js — one exploratory paid ask to learn the engine's answer shape
// before the classifier is written. Cost ~$0.01 test USDC from escrow.
import { askEngine } from "./ask.js";

const receipt = await askEngine({
  intent: "SMART_CONTRACT_AUDIT_GENERAL",
  message:
    "Audit the smart contract at 0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48 (USDC stablecoin on Ethereum) for reentrancy, access control issues, integer overflows, mint/burn controls, pausability, proxy/upgradability and blacklist functions. Report each finding with severity, or state clearly if no issues were found.",
  params: {
    contract_address: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
    chain: "ethereum",
  },
});

console.log(JSON.stringify(receipt, null, 2));
