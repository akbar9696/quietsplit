// QuietSplit pure logic — shared by the browser demo and node tests.
// No wallet, no network, no real funds. Amounts are integer cents.
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.QuietSplit = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  function splitBill(totalCents, weights) {
    if (!Number.isInteger(totalCents) || totalCents < 0) throw new Error("totalCents must be a non-negative integer");
    if (!Array.isArray(weights) || weights.length === 0) throw new Error("weights must be a non-empty array");
    if (weights.some((w) => typeof w !== "number" || !(w > 0))) throw new Error("every weight must be > 0");
    const sum = weights.reduce((a, b) => a + b, 0);
    const raw = weights.map((w) => (totalCents * w) / sum);
    const shares = raw.map(Math.floor);
    let remainder = totalCents - shares.reduce((a, b) => a + b, 0);
    // Largest-remainder method: leftover cents go to the largest fractional parts.
    const order = raw.map((r, i) => [r - Math.floor(r), i]).sort((a, b) => b[0] - a[0]);
    for (let k = 0; remainder > 0; k = (k + 1) % order.length) { shares[order[k][1]] += 1; remainder -= 1; }
    return shares;
  }

  function formatUSD(cents) {
    const sign = cents < 0 ? "-" : "";
    const abs = Math.abs(cents);
    return sign + "$" + Math.floor(abs / 100).toLocaleString("en-US") + "." + String(abs % 100).padStart(2, "0");
  }

  // What a public transfer reveals vs. a shielded AnomaPay transfer.
  // Based on Anoma docs: shielded transfer hides amount and parties on-chain.
  function visibility(mode) {
    if (mode === "public") return { sender: true, receiver: true, amount: true, balanceHistory: true, label: "Public transfer" };
    if (mode === "shielded") return { sender: false, receiver: false, amount: false, balanceHistory: false, label: "Shielded transfer (AnomaPay)" };
    throw new Error("mode must be public or shielded");
  }

  // Privacy-leak self-check: answers are booleans, true = risky habit.
  function leakScore(answers) {
    const keys = ["reuseAddress", "postTxHash", "publicSalaryWallet", "sameWalletEverything", "shareScreenshots"];
    const hits = keys.filter((k) => answers && answers[k] === true);
    const score = hits.length; // 0..5, higher = more exposed
    const level = score === 0 ? "Low exposure" : score <= 2 ? "Medium exposure" : "High exposure";
    return { score, max: keys.length, level, hits };
  }

  function batchSummary(payouts) {
    if (!Array.isArray(payouts)) throw new Error("payouts must be an array");
    const clean = payouts.filter((p) => p && typeof p.name === "string" && p.name.trim() && Number.isInteger(p.cents) && p.cents > 0);
    return {
      count: clean.length,
      totalCents: clean.reduce((a, p) => a + p.cents, 0),
      // Anoma App SDK supports multi-receiver transfers in one atomic transaction.
      atomicBatch: clean.length > 1,
      rows: clean.map((p) => ({ name: p.name.trim(), cents: p.cents, display: formatUSD(p.cents) })),
    };
  }

  return { splitBill, formatUSD, visibility, leakScore, batchSummary };
});
