# The Third Trade — Campus Swap Finder

**OIM3690 Final Project · Babson College · Ash Mohaghegh**

[Live app](https://campus-swap-finder.vercel.app/) · [GitHub repository](https://github.com/ashmohaghegh05/campus-swap-finder)

## What it does and who it is for

I built The Third Trade for myself, **Ash Mohaghegh**, as a Babson student organizing item swaps for a small group. Someone may have the desk lamp I want without wanting the mini fridge I can offer. A third person can make the exchange work if they want the fridge and have something the lamp owner wants.

The app uses AI to suggest which offered items might meet other participants’ requests. The organizer reviews those suggestions, and JavaScript turns accepted connections into complete two- or three-person exchanges. Each result shows who gives which item to whom.

The app is designed for one organizer using one browser. It does not contact participants, record their agreement, or share listings across devices.

## How to use it

1. Open the [live app](https://campus-swap-finder.vercel.app/). You do not need an account or an API key.
2. Enter a participant’s name or label, the item they offer, and the item they want. Add optional descriptions and any requirements that matter, such as a size limit or active noise cancellation.
3. Select **Add listing**. Add at least two listings before requesting suggestions. The pool supports up to 25 listings.
4. Select **Suggest matches with AI**. Review each **Possible fit** and choose **Accept possible match** or **Not a fit**. A **Needs clarification** suggestion can be kept for follow-up or dismissed, but it cannot be used in a trade.
5. Look at **Possible exchange circles**. The section updates automatically as you accept or undo matches. If two options use the same item, choose one before arranging the swap.
6. Use **Edit** or **Remove** to update the pool. Changing a listing clears previous suggestions and exchange results, so request fresh suggestions afterward. Refreshing without changing the pool restores the saved listings and review decisions in the same browser.

## How it is built

| Technology | Role |
| --- | --- |
| HTML and CSS | Structure the form, listing cards, review controls, and exchange results, with a responsive layout for narrower screens. |
| Vanilla JavaScript | Validates input, manages review decisions, and finds complete exchange circles from accepted connections. |
| Browser `localStorage` | Saves listings and review decisions in the organizer’s browser. There is no shared database or login. |
| Vercel | Hosts the public page and the `/api/suggest-matches` serverless function. |
| OpenRouter API | Runs the matching model, configured as `deepseek/deepseek-v4.1-flash-1017`. |

The project does not use a third-party framework or package library, so there are no package versions to pin. The browser and server each wrap their `fetch` call in `try/catch` and check `response.ok`. The server reads `OPENROUTER_API_KEY` from its environment. The browser calls the Vercel function, which sends item descriptions, requirements, and listing indexes to the model without sending participant names.

The model’s instructions are specific to a campus swap organizer. For each possible direction, it compares one person’s offer with another person’s request and distinguishes a fit, an explicit mismatch, and a case where a required detail is missing. JavaScript then checks whether the organizer’s accepted connections form a closed loop. A plausible suggestion on its own is not a completed trade.

## What I learned

- **A similar item is not always a suitable item.** An offer can match the requested category but still fail a must-have requirement. It matters whether the listing is silent about a feature or explicitly says the item does not have it.
- **AI and JavaScript work best here when they have separate jobs.** The model interprets descriptions written in different ways. JavaScript enforces the rule that everyone in a trade must give and receive through an accepted connection.
- **No result is still a result.** When no accepted connections form a trade, a visible message explains why nothing appeared and tells the organizer what to do next.

## Tests

The [proposal](PROPOSAL.md#what-i-do-not-know-yet) records eight early checks on the isolated exchange logic. Those covered direct and three-person swaps, open chains, self-matches, repeated cycle rotations, repeated or unknown connections, removal of a connection, and overlapping trade options. They were logic checks, separate from testing the deployed app.

### Live tests — December 1, 2026

The initial eight-listing user test returned seven suggestions, including one that should have been excluded. That failure and the resulting code change are documented under [User test](#user-test).

The regression checks below were run on the [public Vercel site](https://campus-swap-finder.vercel.app/) with a fresh browser pool after [the matching fix in `0041864`](https://github.com/ashmohaghegh05/campus-swap-finder/commit/00418641d407de19736c87757e3d3b688b5d28a9). The eight-listing retest used test labels and simplified descriptions while preserving the explicit noise-cancellation conflict.

| Test | Observed result |
| --- | --- |
| Empty state and minimum pool size | The site opened without signing in. The empty pool and form were visible, and matching was disabled with zero or one listing. |
| Required fields | Submitting a whitespace-only name, offer, or request produced a message identifying the missing field. The app did not save an incomplete listing. |
| Loading and repeated clicks | The comparison message appeared, all four listings in the test pool remained visible, and the match button was disabled while the request ran. The number of network requests was not measured separately. |
| Open chain and no complete trade | In the kettle, mirror, lamp, and notebook test, the model returned the mirror and lamp connections but omitted the compatible kettle connection. Accepting both returned suggestions displayed the no-complete-trade message instead of treating the open chain as a swap. This run did not pass the full kettle–mirror–lamp matching example. |
| Eight listings and compatibility | The app returned six possible fits: A → E, B → A, C → D, D → C, E → B, and E → F. It excluded H → G because the headphones explicitly lacked features the request required. |
| Three-person trade and duplicate cycles | Accepting the compatible matches produced A → E → B → A once. E → F was a valid one-way connection but did not become a separate trade. |
| Direct two-person trade | The app showed C ↔ D as one exchange without adding a third person. |
| Accepted matches only | Undoing E → B removed the three-person circle without removing the two-person trade. Reaccepting E → B restored the three-person circle. |
| Refresh and saved review | Refreshing restored the listings, review decisions, and both complete exchange circles. |
| Editing a listing | Editing a listing cleared the previous suggestions and exchange results. The app invited the organizer to run a fresh comparison. |

### Eight-listing regression data

An arrow in the test results points from the person giving the item to the person receiving it.

| Label | Offers | Wants |
| --- | --- | --- |
| A | Mini fridge | Desk lamp |
| B | Desk lamp | Dorm fan |
| C | Intro economics textbook bundle | TI-84 calculator |
| D | TI-84 graphing calculator | Intro economics textbook bundle |
| E | Dorm fan | Mini fridge |
| F | Floor mirror | Dorm fan |
| G | Unopened notebook set | Over-ear headphones with active noise cancellation |
| H | Over-ear headphones explicitly without active noise cancellation | Portable whiteboard |

The three-person trade gave the mini fridge to E, the dorm fan to B, and the desk lamp to A. The two-person trade exchanged C’s economics textbooks for D’s TI-84.

### Remaining proposal checks

These checks are listed separately because they were not recorded as passing on the latest live build.

| Check | Status |
| --- | --- |
| 25-listing boundary | The app is configured for 25 listings. Eight were tested together, but filling slot 25 and attempting slot 26 were not recorded. |
| Offline error and recovery | Not rerun on the live build. The regular matching button is used to try again. There is no separate **Retry** button. |
| Long, truncated, or malformed AI responses and unknown IDs | Not exercised with controlled responses on the live build. |
| Other AI matching examples | The full proposal set still needs a dated live retest, including equivalent wording, wired versus required Bluetooth, and a storage box with missing dimensions. |
| Overlapping complete trades | Checked in the isolated logic tests. Two complete trades sharing a participant were not verified on the latest live build. |
| Deleting a listing | The code clears old match results on removal. A live deletion test was not recorded in this run. |
| Editing while an AI request is in progress | Not verified live. The current code clears results on edit but does not check whether a returning response was generated for an older version of the pool. |
| Clear Pool | The current interface does not have a dedicated **Clear Pool** control. Listings can be removed individually. |
| Phone and keyboard | The layout has responsive breakpoints, but a complete phone and keyboard walkthrough was not recorded in this run. |

## User test

**Tester** — Yota Fukui  
**Date** — December 1, 2026  
**Tested on** — [The live Vercel app](https://campus-swap-finder.vercel.app/)

Yota tried the eight-listing campus swap scenario and reviewed the AI’s suggestions. The app returned seven cards. One card suggested following up on Taylor’s over-ear headphones for Chris, even though Taylor’s listing explicitly said they had **no active noise cancellation** and Chris’s request explicitly required it.

The card was labeled **Needs clarification**, so it could not become part of an exchange. The issue Yota encountered was that the app still presented it as something worth investigating. There was nothing to clarify. The two listings already ruled out the match.

I changed the matching logic so a known conflict is excluded instead of being shown as a follow-up. The live retest returned six compatible suggestions, left out the incompatible headphones, and still produced the expected two-person and three-person exchanges. [Change made after the user test (`0041864`)](https://github.com/ashmohaghegh05/campus-swap-finder/commit/00418641d407de19736c87757e3d3b688b5d28a9)

## AI output I did not accept as-is

**What the AI gave me.** It returned Taylor’s headphones as a **Needs clarification** suggestion for Chris. Its own explanation acknowledged that the headphones did not have the required feature.

**How I knew it needed changing.** I compared the suggestion with the original offer and request. If an offer does not mention active noise cancellation, it makes sense to ask about it. If the offer says there is none and the request says it is required, the answer is already known. Treating those cases the same makes the organizer review a match that cannot work.

**What I changed and how I checked it.** I separated the model’s verdicts into `fit`, `unknown`, and `incompatible`. I also added a server-side check that excludes the pairing when the request requires active noise cancellation and the offer explicitly says it is absent. A genuinely missing detail can still produce a follow-up question. In the live retest, the incompatible suggestion disappeared and all six legitimate connections remained. [Matching fix (`0041864`)](https://github.com/ashmohaghegh05/campus-swap-finder/commit/00418641d407de19736c87757e3d3b688b5d28a9)

## Project documents and development history

- [Project proposal and original test plan](PROPOSAL.md)
- [Product requirements](PRD.md) · [Capacity increase documentation (`b1cd150`)](https://github.com/ashmohaghegh05/campus-swap-finder/commit/b1cd1505d5c8b688096ee7d4f1871287881a05a8)
- [Design notes](DESIGN.md) · [No-complete-trade interface change (`095bc64`)](https://github.com/ashmohaghegh05/campus-swap-finder/commit/095bc644baaa629987a26ed8875abb2c3af74f96)
- [Earlier AI matching instructions and validation (`6e06f77`)](https://github.com/ashmohaghegh05/campus-swap-finder/commit/6e06f773f7f0937fc03b9453ec61d18fd83c76d6)
- [Full commit history](https://github.com/ashmohaghegh05/campus-swap-finder/commits/main/)
