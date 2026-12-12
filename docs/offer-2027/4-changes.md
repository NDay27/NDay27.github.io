# What changes when the new plans go live

> **On hold (Dec 10).** Nolan's Day One Web Design plan replaces the storefront with a new site that prints no website prices (each company gets a quote) and shows three ad plans: $299, $499 and $750 a month. The list below stays as a record and as the source for quotes; don't apply it to the current storefront unless Nolan asks.

Nothing in this list is live. Each item waits on Nolan's yes. Shops that were already quoted keep the offer they were given (see "Honor old quotes" below).

## 1. Storefront (index.html, also nolan-day-studio.pages.dev)
- Pricing section: replace Essential $300 / Signature $750 / Immersive $1,250+ with Launch / Pro / Partner from `2-plans.md` (one-time price and the $0 down monthly line on each card).
- Remove the 3D / Immersive sample tab and any "3D" or "real-time" wording.
- Add the line "Nothing down. After 12 payments the site is yours." under the plan cards.
- FAQ: rewrite the price, ownership and "what if I stop paying" answers to match the 12-payment payoff and Partner's 6-month minimum.
- Sample links: point the Pro card at the R.W. Stoneworks Pro sample (`p/2e8e4a/r-w-stoneworks-washington/pro/`) once Ryan's facts are confirmed, or at a non-client demo until then.
- Monthly ladder section (Launch $297, Growth $697, Autopilot $1,497) and its Offer entries in the page's schema data: apply the two picks in `2-plans.md` ("How this fits"): rename the new one-time plan, and Partner takes monthly Launch's place under Growth and Autopilot. Also remove the "Starter Site $99/month" card and the "$300 one-time" box above it.
- Ads: add Ads Starter ($299/mo), Ads Growth ($499/mo) and Ads Ultra ($750/mo, per the Day One site words) as an add-on block below the plans, with "ad money goes to Meta on your own card" and no results promised. Prices come from `rabbits-present/js/store.js`; keep both places in step.
- 42 price mentions in index.html to update; run the storefront QA (`storefront-update-qa` skill) after.

## 2. Care plans page (/care/)
- Keep It Running drops from $49 to $29 a month and becomes the optional plan after a site is paid off.
- Get Found ($99) and Grow ($149) fold into Partner ($249, then $149 after month 12). Replace the three-column table with one Partner card plus the $29 Keep It Running row.
- Update the "Do I need this?" answers and the plan picker values in the form.

## 3. Pitch rooms (/meet/?s=<slug> and the 1,575 `p/2e8e4a/*/room/` pages)
- `meet/index.html`: the plan switcher data (Starter $300, Signature $750, Immersive $1,250) becomes Launch $450, Pro $1,100, Partner $249/mo. Remove the Immersive row and its "real-time 3D" copy. Rewrite the "$300 option is one payment and done" and "$99 plan is month to month" answers.
- Room generators: `_build/flagship/room.py`, `meetdata.py`, `tiers2.py`, `t1250.py`, `_build/tiers/build.py`, `_build/studio/gen.py`, `_build/gen_pages.py`, `_build/extra_pages.py`. Change the tier data once, then regenerate every room so all 1,575 match.
- Tier preview folders (`/750`, `/1250` under each slug): stop generating new ones. Existing folders stay up for shops already sent a link; new leads get a Launch preview and a Pro preview built to the new build standard.
- Added on main after Dec 3 (check again at switch time): the daily lead run adds `/750` and `/1250` previews for about 40 leads a day (Dec 4 and Dec 5 runs), and two hand-built sets use the old $300 / $750 / $1,250 tiers: The Confectionery (`_build/handbuilt/confectionery`, `p/2e8e4a/the-confectionery-morton`) and Rabbit's Sports Cards (`_build/handbuilt/rabbits`, `p/2e8e4a/rabbits-sports-cards-morton`). The daily run's tier data changes with the generators above; the two hand-built rooms need their price rows edited by hand.

## 4. Business HQ (artifact "Business HQ")
- Proposals screen: plan picker and price math to Launch / Pro / Partner with the 12-payment payoff.
- Brecklin's proposal ($0 down, $99/mo): leave as quoted.
- Money board: monthly revenue math uses $49 / $99 / $249 for new deals; old deals keep their numbers.
- Call desk script card: swap the close line for the new one in `2-plans.md`.

## 5. Sales material
- Call sheets in `/mnt/project-files/sales-blitz/` and the call script: new close line ("Nothing down. It's $49 a month for the one-page site or $99 for the full site, and after 12 payments it's yours.").
- Close kits (`growth/brecklin-kit/1-offer.html`, `growth/rw-stoneworks-kit/1-offer.html`): keep for those two shops as quoted; new kits use the new plans.
- Landing pages with prices: `for/*` trade pages, `websites/*` town pages, `proposal/`, `yes/` (plan ids and amounts), `start/`.
- Cold email templates that mention a price (Overnight build run thread): new emails only, after the switch date.

## 6. Delivery docs
- `delivery/6-care-plan-monthly.md` and `delivery/4-scope-and-agreement.md`: new scope per plan, 12-payment payoff terms, Partner minimum, revision rounds (Launch 1, Pro 2).

## Honor old quotes
Anyone already sent a price keeps it: Don Brandenburg (drafting; paid $500 by Venmo on Dec 6, the first paid build; deliver what was agreed with him), Brecklin's ($0 down, $99/mo), Rabbit's Sports Cards (signed for Ads Starter at $299 a month, due once the ads are running; if they also take the site, the $800 website add-on in their deck stands), R.W. Stoneworks (Starter / Signature / Immersive as offered in his kit), and every shop that got a pitch room link before the switch date. The new plans apply to new conversations from the switch date on.

## Order to do it in (after the yes)
1. Tier data in the generators, then regenerate rooms, then QA a sample of rooms.
2. Storefront and /care/ in one PR, QA, merge.
3. HQ proposals and close line.
4. Call sheets, landing pages and email templates.
