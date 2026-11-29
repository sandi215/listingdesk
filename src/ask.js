// ask.js — one paid Engine Ask through the Anjoman connector (client.py).
// The connector owns the API key (Secure Vault); this module only shells
// out to it and parses the result. No keys, no direct API calls, no x402.
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

export const CLIENT_PY =
  "/home/hatch/workspace/custom-connectors/custom.anjoman/bin/client.py";

// client.py waits up to ~115s for an answer, then polls a job up to 5 min.
// Give the child process a hard ceiling above that.
const CHILD_TIMEOUT_MS = 420_000;

function digAnswer(body) {
  if (body == null) return "";
  if (typeof body === "string") return body;
  if (typeof body !== "object") return String(body);
  // Known shapes (the engine has returned several across versions).
  for (const key of [
    "answer",
    "result",
    "response",
    "text",
    "content",
    "message",
    "output",
    "data",
  ]) {
    const v = body[key];
    if (typeof v === "string" && v.trim()) return v;
    if (v && typeof v === "object") {
      const nested = digAnswer(v);
      if (nested) return nested;
    }
  }
  // Fallback: whole body as JSON text (still evidence, still classifiable).
  const s = JSON.stringify(body);
  return s && s !== "{}" ? s : "";
}

function digString(body, keys) {
  if (!body || typeof body !== "object") return null;
  for (const key of keys) {
    const v = body[key];
    if (typeof v === "string" && v.trim()) return v;
    if (typeof v === "number") return String(v);
  }
  return null;
}

/**
 * Run one Engine Ask for a single intent.
 * @param {{intent: string, message: string, params?: object, route?: 'engine'|'miner', miner?: string}} opts
 * @returns {Promise<object>} receipt
 */
export async function askEngine({ intent, message, params, route = "engine", miner }) {
  const startedAt = new Date().toISOString();
  const startedMs = Date.now();
  const args = [];
  if (route === "miner") {
    args.push("ask-miner", "--miner", String(miner));
  } else {
    args.push("ask-engine");
  }
  args.push("--message", message);
  if (intent) args.push("--intent", intent);
  if (params) args.push("--params", JSON.stringify(params));

  let stdout = "";
  let stderr = "";
  let exitCode = 0;
  try {
    const { stdout: out, stderr: err } = await execFileAsync(
      "python3",
      [CLIENT_PY, ...args],
      { timeout: CHILD_TIMEOUT_MS, maxBuffer: 10 * 1024 * 1024 }
    );
    stdout = out;
    stderr = err;
  } catch (err) {
    stdout = err.stdout || "";
    stderr = err.stderr || "";
    exitCode = err.code ?? 1;
  }
  const finishedAt = new Date().toISOString();
  const latencyMs = Date.now() - startedMs;

  let parsed = null;
  let parseError = null;
  try {
    parsed = JSON.parse(stdout);
  } catch (e) {
    parseError = String(e);
  }

  const status = parsed?.status ?? (exitCode === 0 ? 200 : 500);
  const body = parsed?.body ?? null;
  const ok = status < 400 && body != null && !parseError;

  // Engine shape (official Telegraph MCP src/tools.ts keyEngineAnswer):
  // body = { result: { result, intent, miner_name, miner_id, result_shape,
  //   field_status, fulfillment, cost_usd, warnings }, receipt }.
  // Agent-chat shape: body = { status, answer, sources, costUsd, jobId }.
  const eng = body && typeof body === "object" ? body.result : null;
  const engObj = eng && typeof eng === "object" ? eng : null;

  let answerText = "";
  if (ok) {
    if (typeof eng === "string" && eng.trim()) answerText = eng;
    else if (engObj && typeof engObj.result === "string" && engObj.result.trim()) {
      answerText = engObj.result;
    } else if (engObj && engObj.result != null) {
      answerText = JSON.stringify(engObj.result);
    } else if (typeof body?.answer === "string" && body.answer.trim()) {
      answerText = body.answer;
    } else {
      answerText = digAnswer(body);
    }
  }

  // Cost: engine nests it as result.cost_usd; agent chat as costUsd.
  // Only miners whose answers are used are billed (~$0.01 each).
  const costRaw =
    (engObj && engObj.cost_usd) ??
    body?.costUsd ??
    digString(body, ["price", "cost", "amount", "totalCost"]) ??
    null;
  const costUsd = costRaw != null ? Number(costRaw) : null;

  return {
    intent,
    route: route === "miner" ? `ask-miner:${miner}` : "ask-engine",
    ok,
    status,
    exitCode,
    startedAt,
    finishedAt,
    latencyMs,
    jobId: digString(body, ["jobId", "job_id", "id"]) ?? null,
    minerId:
      (engObj && (engObj.miner_id || engObj.miner_name)) ??
      digString(body, ["minerId", "miner_id", "miner", "minerName"]) ??
      null,
    minerName: (engObj && engObj.miner_name) || null,
    fulfillment: (engObj && engObj.fulfillment) || null,
    fieldStatus: (engObj && engObj.field_status) || null,
    costUsd: Number.isFinite(costUsd) ? costUsd : null,
    receipt: body?.receipt ?? null,
    answerText,
    errorText: ok ? "" : (body?.error || stderr || parseError || "unknown error").toString().slice(0, 2000),
    rawBody: body,
  };
}
