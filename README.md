# HomeLedger — Household Budget Planner

A household budget site for the fictional Hartley family (Maya & Tom, with June and Leo), November 2026. Dashboard with income, spending and savings rate, budgets per category, a full transactions list you can add to and filter, recurring bills, savings goals, and six-month reports — all in plain static files, no network requests, and a layout that works on a phone. Every figure on the site is derived from one transaction list, so the pages always agree.

[![Bounty](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![Rank](https://make.fun/badge/best-household-budget-site-20261126-1457/yologie/budget-site/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![Reward](https://make.fun/badge/best-household-budget-site-20261126-1457/yologie/budget-site/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 — or open `app/index.html` directly in a browser. Pages live on hash routes: `#/dashboard`, `#/budgets`, `#/transactions`, `#/bills`, `#/goals`, `#/reports`.

## Layout

- `app/index.html` — the single page, classic script tags in load order.
- `app/data.js` — figures: household, income, budgets, transactions, bills, goals.
- `app/state.js` — the live numbers: totals, add/delete/filter, bill and goal updates.
- `app/charts.js` — SVG donut, category bars and trend chart, drawn in code.
- `app/views.js` — one render function per page.
- `app/main.js` — hash router, boot, and all event wiring.
- `app/style.css` — the whole look: deep green, warm cream, amber.
- `screenshots/` — four screenshots of the site running (dashboard cover, budgets, transactions, phone view).
- `main.ts` — the make.fun entrypoint: copies `app/` and `screenshots/` to `/output` and writes `dossier.json`.
