// Deterministic BotArena bidding strategy.
//
// Note on how a bid is chosen: the cost of an order is 3 points per
// capacity unit. When no valid bid exists -- the ceiling is not above
// the cost, or the order is larger than the capacity left -- the
// strategy passes. Otherwise it bids the cost plus one, plus a share
// of the room between cost and ceiling. The share grows when capacity
// is scarce against the orders still to come (protect the margin on
// the units that remain) and shrinks late in the duel when capacity
// would otherwise go unused. From seat 2, which loses ties, it bids
// one point lower when it can. The bid is always clamped to stay
// above the cost and at or below the ceiling. No randomness, no
// clock: the same moment always gets the same answer.

import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";

const inputDirectory = process.env.MAKEFUN_INPUT_DIR || "/input";
const outputDirectory = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const fileName = readdirSync(inputDirectory)[0];
const numbers = readFileSync(inputDirectory + "/" + fileName, "utf8")
  .split(/\s+/)
  .filter((part) => part.length > 0)
  .map(Number);

const answers = [];
const moments = numbers.length > 0 ? numbers[0] : 0;
for (let moment = 0; moment < moments; moment++) {
  const base = 1 + moment * 5;
  const order = numbers[base];
  const size = numbers[base + 1];
  const ceiling = numbers[base + 2];
  const capacity = numbers[base + 3];
  const seat = numbers[base + 4];
  const cost = 3 * size;
  if (size > capacity || ceiling <= cost) {
    answers.push("pass");
    continue;
  }
  const room = ceiling - cost;
  const ordersLeft = 31 - order;
  const scarcity = capacity / Math.max(1, ordersLeft);
  let share = 0.32;
  if (scarcity < 0.8) {
    share = 0.52;
  } else if (scarcity > 2.5) {
    share = 0.16;
  }
  let bid = cost + 1 + Math.floor(room * share);
  if (seat === 2 && bid > cost + 1) {
    bid -= 1;
  }
  if (bid > ceiling) {
    bid = ceiling;
  }
  if (bid <= cost) {
    bid = cost + 1;
  }
  answers.push(String(bid));
}

mkdirSync(outputDirectory, { recursive: true });
writeFileSync(
  outputDirectory + "/" + fileName.slice(0, -3) + ".out",
  answers.length === 0 ? "" : answers.join("\n") + "\n",
);
