const assert = require("node:assert");
const { splitBill, formatUSD, visibility, leakScore, batchSummary } = require("../logic.js");

// Equal split, exact cents, no cent lost
assert.deepStrictEqual(splitBill(9000, [1, 1, 1]), [3000, 3000, 3000]);
assert.deepStrictEqual(splitBill(10000, [1, 1, 1]), [3334, 3333, 3333]);
assert.strictEqual(splitBill(12345, [2, 1, 1]).reduce((a, b) => a + b, 0), 12345);
assert.deepStrictEqual(splitBill(0, [1, 2]), [0, 0]);
assert.throws(() => splitBill(-1, [1]));
assert.throws(() => splitBill(100, []));
assert.throws(() => splitBill(100, [1, 0]));

assert.strictEqual(formatUSD(438000), "$4,380.00");
assert.strictEqual(formatUSD(5), "$0.05");

assert.strictEqual(visibility("public").amount, true);
assert.strictEqual(visibility("shielded").amount, false);
assert.strictEqual(visibility("shielded").sender, false);
assert.throws(() => visibility("mixer"));

assert.deepStrictEqual(leakScore({}).score, 0);
assert.strictEqual(leakScore({ reuseAddress: true, postTxHash: true, publicSalaryWallet: true }).level, "High exposure");

const batch = batchSummary([
  { name: "Editor", cents: 15000 },
  { name: "Designer", cents: 9000 },
  { name: "", cents: 500 },
  { name: "Bad", cents: -1 },
]);
assert.strictEqual(batch.count, 2);
assert.strictEqual(batch.totalCents, 24000);
assert.strictEqual(batch.atomicBatch, true);

console.log("All QuietSplit logic tests passed.");
