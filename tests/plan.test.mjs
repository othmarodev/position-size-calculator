import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

// Single index.html, no build: load only the pure <plan> block and run it in a sandbox.
const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const block = html.match(/\/\/ <plan>([\s\S]*?)\/\/ <\/plan>/)?.[1];
assert.ok(block, "index.html must keep the <plan> ... </plan> markers");
const ctx = vm.createContext({});
vm.runInContext(block + "\nthis.computePlan = computePlan;", ctx);
const { computePlan } = ctx;

// Units of each currency per 1 USD, fixed so the tests are deterministic.
const RATES = { USD: 1, EUR: 0.92, GBP: 0.79, CHF: 0.9, JPY: 150, AUD: 1.5, CAD: 1.35, NZD: 1.65 };
const SPECS = {
  EURUSD: { base: "EUR", quote: "USD", lotSize: 100000, pipSize: 0.0001 },
  USDJPY: { base: "USD", quote: "JPY", lotSize: 100000, pipSize: 0.01 },
  XAUUSD: { base: "XAU", quote: "USD", lotSize: 100, pipSize: 0.1 },
  US30: { base: "US30", quote: "USD", lotSize: 1, pipSize: 1 },
};
const plan = (over = {}) =>
  computePlan({
    spec: SPECS.EURUSD, balance: 10000, acctCurr: "USD", riskPct: 1, leverage: 100,
    stopMode: "pips", rrTarget: 2, manualLots: null, livePrice: 1.1, direction: "long",
    stopPips: 20, entryPrice: NaN, stopPrice: NaN, ...over,
  }, RATES);
const close = (a, b, eps = 1e-6) => assert.ok(Math.abs(a - b) < eps, `${a} != ${b}`);

test("EUR/USD long: $100 risk over 20 pips at $10/pip = 0.5 lots", () => {
  const p = plan();
  close(p.actualRisk, 100);
  close(p.lots, 0.5);
  close(p.units, 50000);
  close(p.slPrice, 1.098);
  close(p.tpPrice, 1.104);
  close(p.potentialProfit, 200);
  close(p.marginAcct, 550); // 50,000 EUR * 1.10 / 100
});

test("short flips SL above and TP below the entry", () => {
  const p = plan({ direction: "short" });
  close(p.slPrice, 1.102);
  close(p.tpPrice, 1.096);
});

test("USD/JPY pip value converts from JPY: 1000 JPY / 150 = $6.67", () => {
  const p = plan({ spec: SPECS.USDJPY, livePrice: 150, stopPips: 15, riskPct: 0.5, balance: 25000, rrTarget: 1.5 });
  close(p.pipValueAcct, 1000 / 150);
  close(p.actualRisk, 125);
  close(p.lots, 1.25);
  close(p.slPrice, 149.85);
  close(p.tpPrice, 150.225);
});

test("a non-USD account converts the pip value into its own currency", () => {
  const p = plan({ acctCurr: "EUR", balance: 5000, riskPct: 2, stopPips: 35, direction: "short", rrTarget: 3 });
  close(p.pipValueAcct, 9.2); // $10 * 0.92
  close(p.actualRisk, 100);
  close(p.potentialProfit, 300);
});

test("gold: 100 oz lots at 0.10 pip size = $10 per pip", () => {
  const p = plan({ spec: SPECS.XAUUSD, livePrice: 2400, stopPips: 80 });
  close(p.pipValueAcct, 10);
  close(p.lots, 0.125);
  close(p.slPrice, 2392);
  close(p.tpPrice, 2416);
});

test("index CFD: 1 point = $1 per lot", () => {
  const p = plan({ spec: SPECS.US30, livePrice: 42000, stopPips: 100, balance: 20000, leverage: 20 });
  close(p.lots, 2);
  close(p.marginAcct, 4200); // 2 units * 42,000 / 20
});

test("prices mode derives the stop distance and detects the direction", () => {
  const long = plan({ stopMode: "prices", entryPrice: 1.085, stopPrice: 1.083 });
  assert.equal(long.direction, "long");
  close(long.stopPips, 20);
  close(long.tpPrice, 1.089);
  const short = plan({ stopMode: "prices", entryPrice: 1.085, stopPrice: 1.088, direction: "long" });
  assert.equal(short.direction, "short");
  close(short.stopPips, 30);
  close(short.tpPrice, 1.079);
});

test("prices mode with no entry falls back to the live price", () => {
  const p = plan({ stopMode: "prices", entryPrice: NaN, stopPrice: NaN });
  assert.equal(p.entry, 1.1);
  assert.equal(p.stopPips, 0);
  assert.equal(p.autoLots, 0);
});

test("manual lots override auto sizing and recompute the real risk", () => {
  const p = plan({ manualLots: 1 });
  assert.equal(p.usingManual, true);
  close(p.lots, 1);
  close(p.actualRisk, 200); // 1 lot * 20 pips * $10
  close(p.actualRiskPct, 2);
});

test("risk never exceeds the target when sizing automatically", () => {
  for (const stopPips of [5, 13, 37, 250]) {
    const p = plan({ stopPips, riskPct: 1.5 });
    close(p.actualRisk, p.targetRisk);
  }
});

test("zero stop distance yields zero lots instead of Infinity", () => {
  const p = plan({ stopPips: 0 });
  assert.equal(p.lots, 0);
  assert.ok(Number.isFinite(p.marginAcct));
});
