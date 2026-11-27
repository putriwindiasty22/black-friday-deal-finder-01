# FridayFinds — Real Black Friday Deals, Checked Today

[![Black Friday Deal Finder](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/c/black-friday-deal-finder-01)
[![Rank](https://make.fun/badge/black-friday-deal-finder-01/putriwindiasty22/black-friday-deal-finder-01/rank.svg)](https://make.fun/c/black-friday-deal-finder-01)
[![Reward](https://make.fun/badge/black-friday-deal-finder-01/putriwindiasty22/black-friday-deal-finder-01/reward.svg)](https://make.fun/c/black-friday-deal-finder-01)

FridayFinds is a Black Friday deal finder for shoppers who want to know whether a sale is actually a deal. It lists **34 real Black Friday 2026 deals** across electronics, audio, TVs, home, kitchen, toys, fashion and beauty — every one read at its store or in a deals source that names the store on **27 November 2026**.

Each deal card shows the product, the store, a link to the product at that store, the sale price, the usual price, the discount, the money saved, when the price was checked, the source it was read from, and an honest verdict:

- **New low** — the lowest price the source had ever tracked
- **Strong price** — a deep cut worth acting on
- **Routine sale** — a small or ordinary discount

Search, filter by category, store and minimum discount, and sort by best deal score, biggest discount, price or money saved. The address bar follows the controls, so any filtered view can be shared as a link. Press `/` anywhere on the page to jump to the search box.

## The five best deals

| Deal | Store | Sale | Was | Off |
| --- | --- | --- | --- | --- |
| Hisense 98-inch QD5 Hi-QLED 4K TV | Best Buy | $800.00 | $2,500.00 | 68% |
| Beats Studio Pro wireless headphones | Target | $99.00 | $300.00 | 67% |
| Beats Solo 4 on-ear headphones | Target | $80.00 | $200.00 | 60% |
| Amazon Fire TV Stick 4K (2026) | Amazon | $25.00 | $60.00 | 58% |
| Sony WH-1000XM5 headphones | Best Buy | $169.00 | $398.00 | 58% |

All five were checked 27 November 2026; see the deal cards for their sources and verdicts.

## How the deals were checked

1. The price was read at the store or in a deals source that names the store, on 27 November 2026.
2. The discount is worked out from the two prices on the card — sale price against usual price.
3. The verdict compares the sale price with what the source had tracked before it.
4. Links go to the product search at that store, so you land on the live listing and can confirm the price before buying.

Prices move fast on Black Friday — always confirm the price at checkout.

## Run it locally

```sh
node serve.ts
# open http://localhost:8080
```

The site is plain static files under `app/` with no build step and no network requests: every script, style and deal is a file in the repo.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library.

## Competition

- Competition: [Black Friday Deal Finder — make.fun](https://make.fun/c/black-friday-deal-finder-01)
- Referral link: https://make.fun/r/j9d1a2d9
