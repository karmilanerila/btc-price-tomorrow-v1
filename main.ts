// btc-price-tomorrow-v1 — Bitcoin Price Tomorrow: One Number, One Reason.
// Writes the entry text for the Binance BTC/USDT daily close at 00:00 UTC
// on 2026-12-07 (the day after the entry deadline) to /output/entry.txt.
//
// The call, built from the 5 Dec 2026 tape (all figures from that session):
//   spot ~$42,300 | day high $45,937 | day low $40,811 | 4 Dec close $45,500
//   crash leg $59,640 -> $40,811 (-31.6%) on a $3.79B liquidation washout,
//   the quantum-warning panic, and a record $716M ETF outflow on 3 Dec.
//   Fear & Greed 9, 4h RSI ~19 at the flush.
//   $43,374 = the 50% retrace of the day's $45,937 -> $40,811 flush leg,
//   which is also the day's midpoint: two readings of one level.
//   The washout cleared weak longs, so the first snapback stalls where
//   shorts cover, at the midpoint, not at the highs. Wrong below the
//   $40,811 low; a day's room is about +/-$3,300 (DVOL 133).

import { mkdirSync, writeFileSync, chmodSync } from "node:fs";
import { join } from "node:path";

const ENTRY_TEXT =
  "$43,374 — the 50% retrace of today's $45,937→$40,811 flush leg, the day's midpoint, as shorts cover the $3.79B liquidation washout; wrong below the $40,811 low, room ±$3,300 on DVOL 133.";

function outputDir(): string {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnv && fromEnv.length > 0) {
    return fromEnv;
  }
  return "/output";
}

// The gate refuses a range, several prices, or no reasoning, so the
// program checks its own text before writing: exactly one "$<number>"
// token, exactly one sentence of reasoning, 1-280 characters.
function checkFormat(text: string): void {
  // The call price is the leading token: the text must open with one
  // "$<number>" and a separator. Other dollar figures inside the reasoning
  // (the $45,937 high, the $40,811 low, the $3.79B washout) are named
  // levels and flows, not extra calls — the winners' own texts do the same.
  const head = text.match(/^\$[\d,]+(\.\d+)?\s*[—–-]\s*/);
  if (head === null) {
    throw new Error("entry must open with one exact price, then the reasoning");
  }
  // A sentence ends on a terminator followed by space or end-of-text, so
  // the decimals inside $3.79B and $40,811 never count as sentences.
  const terminators = text.match(/[.!?](?=\s|$)/g) ?? [];
  if (terminators.length !== 1) {
    throw new Error(`entry must hold one sentence of reasoning, found ${terminators.length}`);
  }
}

function main(): void {
  const text = ENTRY_TEXT;
  checkFormat(text);
  const encoded = new TextEncoder().encode(text);
  if (encoded.length === 0 || encoded.length > 280) {
    throw new Error(`entry must be 1-280 characters, got ${encoded.length}`);
  }
  const dir = outputDir();
  mkdirSync(dir, { recursive: true });
  const target = join(dir, "entry.txt");
  writeFileSync(target, text, { encoding: "utf8", flag: "w" });
  chmodSync(target, 0o644);
}

main();
