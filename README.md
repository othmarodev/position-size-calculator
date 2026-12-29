<h1 align="center">Position Size Calculator + Trade Planner</h1>

<p align="center">
  <strong>Pro position-size calculator with full trade planner.<br/>
  Live FX, crypto, and metals prices. Multi-currency. Single HTML file.</strong>
</p>

<p align="center">
  <a href="https://othmarodev.github.io/position-size-calculator/"><img src="https://img.shields.io/badge/Live_Demo-Open_Calculator-D4A857?style=for-the-badge&logoColor=white" alt="Live demo"></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Live-FX_·_Crypto_·_Metals-22C55E?style=flat-square" alt="Live data" />
  <img src="https://img.shields.io/badge/Instruments-16-7C3AED?style=flat-square" alt="16 instruments" />
  <img src="https://img.shields.io/badge/Currencies-8-06B6D4?style=flat-square" alt="8 currencies" />
  <img src="https://img.shields.io/badge/Single_file-index.html-F87171?style=flat-square" alt="Single file" />
  <img src="https://img.shields.io/badge/License-MIT-737373?style=flat-square" alt="MIT" />
</p>

---

## ✦ What it does

Plans a complete trade order in one place — give it your **balance, risk %, direction, stop, and R:R target**, and it returns **Entry · SL · TP prices ready to paste into your broker**, plus risk metrics, lot breakdown, and a visual price ladder.

- 📡 **Live prices** — FX (Frankfurter ECB), Crypto (Binance + CoinGecko fallback), Metals (goldprice.org → Gemini → Kraken cascade)
- 💱 **Multi-currency accounts** — USD · EUR · GBP · CHF · JPY · AUD · CAD · NZD with automatic conversion
- 📊 **16 instruments** — 9 FX pairs, 2 metals (XAU, XAG), 3 indexes (US30, NDX, SPX500), 2 crypto (BTC, ETH)
- 🎯 **Two stop modes** — Pips distance OR explicit Entry/SL prices (direction auto-detected)
- ⚖️ **R:R target** — presets (1:1, 1:1.5, 1:2, 1:3, 1:5) + custom input
- 🛡️ **Manual lot override** — type any lot size and all metrics recalculate around it
- 📋 **Copy-to-clipboard** — one button copies the full order plan
- 📈 **Visual price ladder** — SL · Entry · TP positions at a glance
- 🌐 **Bilingual** — ES / EN toggle, full UI translation
- 📱 **Mobile-first** — responsive down to 360px
- ⏰ **Gold market awareness** — detects CME Globex closed hours, freezes price + warns

## ✦ Try it

**→ [Live demo on GitHub Pages](https://othmarodev.github.io/position-size-calculator/)**

Or clone and open `index.html` in any browser. No build, no install.

```bash
git clone https://github.com/othmarodev/position-size-calculator.git
cd position-size-calculator
open index.html
```

## ✦ The math

```
Risk $       = Balance × (Risk% / 100)
Entry        = Live market price (or your typed limit)
SL price     = Entry ∓ (Stop pips × Pip Size)         [- for Long, + for Short]
TP price     = Entry ± (Stop pips × Pip Size × R:R)   [+ for Long, - for Short]
Pip Value $  = Lot × Pip Size × Conv(quote → account ccy)
Lot Size     = Risk $ / (Stop pips × Pip Value $)
Margin       = (Units × Entry) / Leverage
Profit $     = Risk $ × R:R                            (if TP fills)
```

Currency conversion uses cross-rates from a single USD-based table refreshed daily from the ECB via Frankfurter.

## ✦ Live data sources

| Source | What | Refresh | Reliability |
|--------|------|---------|-------------|
| **Frankfurter** (ECB) | FX rates (`api.frankfurter.dev/v1`) | Daily | High — official central bank data |
| **Binance** | BTC, ETH | 10s polling | High — direct exchange ticker |
| **CoinGecko** | BTC, ETH fallback | 10s polling | Medium — aggregator |
| **goldprice.org** | XAU, XAG | 30s polling | Variable — often refuses browser requests (403 / no CORS header), so the cascade below takes over |
| **Gemini PAXG** | XAU fallback | 30s polling | Medium — tokenized gold ±0.5% |
| **Kraken XAUT** | XAU fallback 2 | 30s polling | Medium — tokenized gold ±0.3% |
| **CoinGecko PAXG/KAG** | Metals secondary | 10s polling | Medium |
| Indexes (US30, NDX, SPX500) | — | constant estimate | Low — verify with broker |

No source needs an API key, but not every one answers from a browser (see goldprice.org above), which is why metals fall back through Gemini and Kraken. **Indexes use constant estimates** because no good public API exists — for serious index sizing, verify your broker's contract specs.

## ✦ Tech

- **Pure vanilla** — single 1400-line `index.html`
- **One dependency** — Tailwind via CDN (for the dense styling). No npm, no build, no framework.
- **Custom canvas-free design** — pure HTML/CSS for the price ladder and all visual elements
- **Bilingual i18n** — embedded ES/EN dictionary, instant switching
- **Input limits** — balance, risk % and stop distance are clamped to their declared ranges
- **Accessibility** — language, direction, stop mode and R:R toggles expose `aria-pressed`
- **Pause when hidden** — `visibilitychange` pauses polling when the tab isn't active

## ✦ Tests

The sizing math lives in one pure function (`computePlan`, between the `<plan>` markers in `index.html`). The tests check it against hand-computed values: pip value conversion for JPY and non-USD accounts, gold and index contract sizes, SL/TP direction, prices mode, manual lots and margin. No browser, no dependencies:

```bash
node --test tests/*.test.mjs
```

They run in CI on every push and pull request.

## ✦ Browser support

ES2018+. Tested on Chrome, Safari, Firefox, Edge. Works on iOS Safari and Chrome mobile.

## ✦ Origin

Originally a tool inside [TraderLoft](https://traderloft.com) — a cinematic 3D hub for trading products. Extracted as a standalone open-source utility because position sizing is fundamental, and most online calculators are either bloated, ad-laden, or wrong about pip values across instruments.

## ✦ Disclaimer

This is a **planning tool**, not financial advice. Live prices have a slight delay vs your broker execution. Always verify specs and exact prices before sending an order. The author assumes no responsibility for trading losses.

## ✦ License

MIT — see [LICENSE](./LICENSE). Use it, fork it, embed it, ship it.

---

<sub>Built with code, curiosity, and ☕ — from 🇨🇷 San José, Costa Rica · by [Othmaro Fallas](https://othmaro.dev)</sub>
