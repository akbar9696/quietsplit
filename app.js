(function () {
  "use strict";
  const Q = window.QuietSplit;
  const $ = (id) => document.getElementById(id);
  let mode = "public";

  function renderSplit() {
    const totalCents = Math.round(parseFloat($("total").value || "0") * 100);
    const people = Math.max(2, Math.min(12, parseInt($("people").value || "3", 10)));
    const shares = Q.splitBill(totalCents, Array(people).fill(1));
    const v = Q.visibility(mode);
    const field = (label, shown, value) =>
      `<div class="row"><span>${label}</span><span class="${shown ? "seen" : "hidden"}">${shown ? value : "hidden"}</span></div>`;
    $("splitOut").innerHTML =
      `<strong>${v.label}</strong>` +
      shares.map((s, i) => field(`Person ${i + 1} pays`, v.amount, Q.formatUSD(s))).join("") +
      field("Sender identity", v.sender, "visible to everyone") +
      field("Receiver identity", v.receiver, "visible to everyone") +
      field("Balance history", v.balanceHistory, "public forever") +
      (mode === "shielded"
        ? `<p>Same split. The chain sees a shielded transfer — not who, not how much.</p>`
        : `<p>Anyone with the link can read every amount above, forever.</p>`);
  }
  function setMode(m) {
    mode = m;
    $("modePublic").classList.toggle("on", m === "public");
    $("modeShielded").classList.toggle("on", m === "shielded");
    renderSplit();
  }
  $("splitBtn").addEventListener("click", renderSplit);
  $("modePublic").addEventListener("click", () => setMode("public"));
  $("modeShielded").addEventListener("click", () => setMode("shielded"));

  const rowsEl = $("rows");
  function addRow(name, amount) {
    const div = document.createElement("div");
    div.className = "payrow";
    div.innerHTML = `<input type="text" placeholder="Name / role" value="${name || ""}"><input type="number" min="0" step="0.01" placeholder="USD" value="${amount || ""}">`;
    rowsEl.appendChild(div);
  }
  addRow("Video editor", 150); addRow("Designer", 90); addRow("Moderator", 60);
  $("addRow").addEventListener("click", () => addRow("", ""));
  $("batchBtn").addEventListener("click", () => {
    const payouts = [...rowsEl.querySelectorAll(".payrow")].map((r) => {
      const [n, a] = r.querySelectorAll("input");
      return { name: n.value, cents: Math.round(parseFloat(a.value || "0") * 100) };
    });
    const b = Q.batchSummary(payouts);
    $("batchOut").innerHTML = b.count === 0
      ? "Add at least one person with an amount above $0."
      : `<strong>${b.count} people · ${Q.formatUSD(b.totalCents)} total</strong>` +
        b.rows.map((r) => `<div class="row"><span>${r.name}</span><span>${r.display} <span class="hidden">amount hidden on-chain</span></span></div>`).join("") +
        `<p>${b.atomicBatch ? "One atomic multi-receiver shielded transfer (SDK addReceiver)." : "Single shielded transfer."} Public chain: no names, no amounts, no price list for your rivals.</p>`;
  });

  $("leakBtn").addEventListener("click", () => {
    const answers = {};
    document.querySelectorAll("[data-leak]").forEach((c) => { answers[c.dataset.leak] = c.checked; });
    const r = Q.leakScore(answers);
    $("leakOut").innerHTML = `<strong>${r.level} — ${r.score}/${r.max}</strong><p>${
      r.score === 0 ? "Clean habits. Shielded payments keep it that way."
      : r.score <= 2 ? "A few leaks. Separate wallets and shielded sends close most of them."
      : "Your money life is basically a public feed. Start with a fresh wallet for income, stop posting hashes, and shield payments you don't need to prove."
    }</p>`;
  });

  renderSplit();
})();
