# The Third Trade — Campus Swap Finder

**OIM3690 Final Project · Babson College · Ash Mohaghegh**

[Open the live app](https://campus-swap-finder.vercel.app/) · [GitHub repository](https://github.com/ashmohaghegh05/campus-swap-finder)

## What it does and who it is for

I built The Third Trade for myself, **Ash Mohaghegh**, as a Babson student organizing item swaps for a small group. Someone might have the desk lamp I want without wanting the mini fridge I can offer. A third person can make the exchange work if they want my fridge and have something the lamp owner wants.

The app uses AI to suggest which offers might satisfy other participants’ requests. The organizer reviews those suggestions, and JavaScript uses the accepted connections to find complete two- or three-person exchanges. Each result shows who gives which item to whom.

The original swap planner is designed for one organizer using one browser. It does not sync the private pool across devices or record trade agreements. After instructor feedback, I added a separate shared swap board where signed-in users can publish listings and message listing owners.

## How to use it

1. Open the [live app](https://campus-swap-finder.vercel.app/). No account or API key is required to use the local swap planner.
2. Enter a participant’s name or label, what they offer, and what they want. Add details and any must-have requirements, such as a size limit or active noise cancellation.
3. Select **Add listing**. Add at least two listings before requesting suggestions. The pool supports up to 25 listings.
4. Select **Suggest matches with AI**. For a **Possible fit**, choose **Accept possible match** or **Not a fit**. A **Needs clarification** card can be kept for follow-up or dismissed. It cannot be used in a trade.
5. Check **Possible exchange circles**. Results update automatically as you accept or undo matches. If two options share a participant’s item, treat them as alternatives.
6. Use **Edit** or **Remove** to change the pool. Changes invalidate the old suggestions and circles. Request fresh suggestions afterward. Without changes, refreshing restores the saved listings and review decisions.
7. Select **Clear Pool** and confirm to remove all listings and reviews saved by the local planner in the current browser.

## How it is built

| Technology | Role |
| --- | --- |
| HTML and CSS | Structure the form, listings, review controls, and exchange results. Adapt the layout for narrow screens. |
| Vanilla JavaScript | Validates listings, manages review decisions, and finds complete two- and three-person exchange circles. |
| Browser `localStorage` | Saves the original planner’s pool and reviews in the current browser. |
| Vercel | Hosts the app and the `/api/suggest-matches` and `/api/shared-config` functions. |
| Supabase Auth and Postgres | Handle sign-in, shared listings, conversations, and messages. |
| `@supabase/supabase-js` 2.94.1 | Connects the shared board and password-reset page to Supabase. |
| OpenRouter API | Runs the matching model, configured as `deepseek/deepseek-v4.1-flash-1017`. |

The app uses no front-end framework. Its explicit `fetch` calls check `response.ok` and handle errors. The Vercel matching function reads `OPENROUTER_API_KEY` from its server environment. The matching request sends offers, requests, details, and requirements without participant names. Account emails and chat messages are not sent to OpenRouter.

The AI compares one person’s offer with another person’s request in a specific direction. When the number of candidate pairs is small enough, the API puts the relevant offer, request, and requirements together for each comparison. The model decides whether the descriptions are compatible, whether a required detail is missing, or whether they conflict. JavaScript then checks if the connections the organizer accepted form a closed loop.

## Update after instructor feedback

My instructor suggested two improvements: use Supabase and add direct chat so users can ask listing owners questions about their items. I used Supabase to build a shared swap board with private conversations. The original local planner, AI matching, and exchange rules stayed the same.

1. Open the [shared swap board](https://campus-swap-finder.vercel.app/#shared-board) and sign in. The local swap planner remains available without an account.
2. Select **Publish listing** to share an item with other signed-in users. **Copy to local swap pool** adds a copy to the planner without syncing the private pool or its review decisions.
3. Select **Message lister** to ask about an item. The listing owner can open the conversation and reply from the **Private inbox**. Database access rules restrict each conversation to its two participants.
4. Select [**Forgot password?**](https://campus-swap-finder.vercel.app/reset-password.html) to request a reset link. The page is deployed, but live email delivery was not verified.

## What I learned

- **A similar item isn’t always a suitable item.** Headphones can be the right category and still fail a must-have requirement. An explicitly absent feature rules out a match. An unstated feature calls for a question.
- **How I present the data affects what the AI finds.** A desk lamp matched a request for a table light in a two-listing test, but the same match disappeared when I added two unrelated listings. Giving the model each offer and request side by side fixed the observed case without hard-coding a lamp match.
- **A match is not a trade.** AI can interpret descriptions, but JavaScript should enforce the exchange rules. An open chain can contain valid matches and still not form a complete exchange.

## Tests

The [proposal](PROPOSAL.md#what-i-do-not-know-yet) records eight early checks of the isolated exchange logic. The results below separate early checks, live app tests, and simulated failures. The December 3 results are the baseline from before the shared-board update.

### Earlier live regression — December 1, 2026

These checks ran on the public Vercel app after the active noise-cancellation fix in [`0041864`](https://github.com/ashmohaghegh05/campus-swap-finder/commit/00418641d407de19736c87757e3b688b5d28a9). They are historical results, not a full rerun after the later API revision.

| Test | Observed result |
| --- | --- |
| Empty state and minimum pool size | The site opened without signing in. The empty pool and form were visible, and matching was disabled at zero and one listing. |
| Required fields | A whitespace-only name, offer, or request produced a message identifying the missing field. No incomplete listing was saved. |
| Loading | The comparison message appeared, listings stayed visible, and the match button was disabled during the request. Network requests were not counted separately. |
| Open chain and initial kettle scenario | The model returned two usable connections but missed the kettle connection. Accepting the two returned matches correctly produced no complete trade. The full three-person scenario did not pass on this run. |
| Eight-listing compatibility regression | Six compatible suggestions appeared. The headphones that explicitly lacked the required noise cancellation were excluded. |
| Two- and three-person cycles | One direct swap and one three-person circle appeared. The three-person circle wasn’t duplicated, and a one-way match outside it didn’t become a trade. |
| Undo and saved reviews | Undoing a required connection removed its circle without affecting the other trade. Reaccepting the connection restored the circle. Refreshing restored listings, reviews, and both trades. |
| Editing a listing | Editing cleared the previous suggestions and exchange results and prompted a fresh comparison. |

### Follow-up live tests — December 2–3, 2026

| Test | Observed result |
| --- | --- |
| Clear Pool | Confirming Clear Pool removed the listings and reset the count to `0 / 25`. The pool also cleared when the action was used during AI matching. |
| Offline recovery | Requesting matches offline showed an error without removing either listing. After reconnecting, retrying worked. |
| Pool capacity and persistence | The 25th listing saved, **Add listing** was disabled at `25 / 25`, and all 25 listings remained after refresh. |
| Phone and keyboard | The main workflow was checked on a phone and with keyboard navigation. The controls were reachable and keyboard focus was visible. |
| Editing while AI matching was running | Changing Maya’s request from mirror to bookshelf invalidated the old comparison. A fresh comparison did not show the outdated exchange. |
| Three-person kettle rerun | The kettle, mirror, and desk-lamp connections formed one complete three-person exchange. The unrelated notebook listing stayed out of the circle. |
| Deleting a listing | Removing Leo removed the old exchange. The other listings stayed, and the deleted listing did not return after refresh. |
| Overlapping trades | Two trades that shared Maya’s lamp appeared as alternatives. Undoing one connection removed only the option that depended on it. |
| Missing detail versus explicit conflict | A storage box with no stated height was marked **Needs clarification**. A 20 cm box was excluded because the request required a box no taller than 15 cm. |
| Lamp and headphones, before the API revision | **Failed in the four-listing pool.** The API returned no suggestions even though a desk lamp matched the request for a table light. With only those two listings, the lamp match appeared. |
| Lamp and headphones, after the API revision | **Passed on the live API.** The same four listings returned exactly one match, Leo’s lamp → Maya. Omar’s wired-only headphones were not suggested for Nina’s request, which required wireless. [API revision (`8dd9d57`)](https://github.com/ashmohaghegh05/campus-swap-finder/commit/8dd9d57b6d331f8d39e0e151da28409811baf159) |
| Rain-jacket compatibility | A waterproof raincoat was a **Possible fit** for a jacket for heavy rain. A jacket with unstated waterproofing prompted a follow-up question. The explicitly non-waterproof windbreaker was excluded. |

### Simulated API responses — December 3, 2026

These checks ran on the deployed page. I used the browser Console to temporarily replace one matching response at a time. The override restored normal requests automatically and did not change the deployment or call the model for the simulated response.

| Test | Recorded result |
| --- | --- |
| Unreadable JSON and retry | Test completed using a deliberately broken JSON response, followed by a retry through the real API. A detailed pass or fail result was not recorded. |
| Unknown listing ID | **Passed.** The page rejected the suggestion, displayed an error with a way to retry, and kept both listings. No match card was created from the invalid ID. |
| Long explanation | **Passed.** The explanation and a long unbroken string wrapped inside the card on desktop and in a phone-sized view. There was no sideways scrolling in the phone-sized view, and both review buttons remained usable. |

### Original planner verification — December 3, 2026

The checks below targeted the deployed original planner and matching API at commit [`8dd9d57`](https://github.com/ashmohaghegh05/campus-swap-finder/commit/8dd9d57b6d331f8d39e0e151da28409811baf159).

| Test | How it was run | Observed result |
| --- | --- | --- |
| Required fields and loading | Live browser | Blank names and offers and a whitespace-only request were blocked. During matching, all eight saved listings stayed visible and the suggestion button was disabled. |
| Eight-listing regression, trade review, and refresh | Live browser | Six compatible suggestions appeared and the incompatible headphone offer stayed out. The accepted matches produced one direct swap and one three-person circle. Undoing one connection removed only the three-person circle. Reaccepting it and refreshing restored both trades. |
| Direct, three-person, and overlapping matches | Live API | The direct swap returned both directions. The kettle, mirror, and lamp case returned the three expected connections and none for the unrelated fourth listing. The overlapping case returned all four connections needed for the two alternatives. These were checks of suggestions, not the UI’s trade grouping. |
| Required details, synonyms, and unrelated items | Live API | The box with no height prompted a question, and the 20 cm box was excluded. The desk lamp matched the table-light request, and wired-only headphones did not match the wireless request. An explicit active noise-cancellation conflict and an unrelated-item case returned no suggestions. The raincoat fit, the jacket with unstated waterproofing prompted a question, and the non-waterproof offer was excluded. Across all eight live API cases, suggestions used known IDs and never matched a listing to itself. |
| Pool controls, saved state, and request timing | Local UI simulation using the deployed page’s HTML | The empty and one-listing control states behaved as expected. Cancel kept the pool, reviews, and draft. Confirm cleared only this app’s saved data and stayed clear after reload. A storage failure did not report success. The 25th listing saved and the 26th was blocked. Late replies after edits or clearing could not restore obsolete results or unlock a newer request. The matching request did not include display names. |
| Unreadable JSON and unknown IDs | Local UI simulation using the deployed page’s HTML | Broken JSON and an unknown-only reply produced no suggestion cards and kept the listings. Retrying with a valid **simulated** reply worked. |
| Missing key, rejected key, and truncated answer | Local server simulation using the final API source | A missing key returned `503`. A simulated upstream `401` and a simulated truncated model reply each returned `502` with a retry message. No partial suggestion was shown for the truncated reply. The live key was not changed for these checks. |

These results don’t establish a full private-window rerun of every proposal test after the shared-board update.

### Verification after instructor feedback

| Check | Result |
| --- | --- |
| Shared board and Supabase configuration | The deployed page included the shared board, and the configuration endpoint identified the intended Supabase project. |
| Private chat and access rules | Local tests passed for exchanging messages between two accounts and blocking unrelated accounts. A live two-account test was not recorded. |
| Password recovery | The reset page and its link were verified on the live site. A simulated reset flow passed locally. The live email request returned `429` (rate limited), so email delivery and a complete live reset were not verified. |

## User test

**Tester** — Yota Fukui  
**Date** — December 1, 2026  
**Tested on** — [The live Vercel app](https://campus-swap-finder.vercel.app/)

Yota tried the eight-listing swap scenario and reviewed the AI suggestions. The app returned seven cards. One of them suggested following up on Taylor’s over-ear headphones for Chris. Taylor’s listing explicitly said the headphones **did not have active noise cancellation**, and Chris’s request explicitly required it.

The card was labeled **Needs clarification**. It couldn’t form part of a trade, but it still gave Yota a follow-up to consider when the listings already ruled out the match.

I changed the matching logic to exclude offers that explicitly contradict a requirement. The live retest returned six compatible suggestions, excluded the headphones, and still produced both expected trades. [Change made after the user test (`0041864`)](https://github.com/ashmohaghegh05/campus-swap-finder/commit/00418641d407de19736c87757e3b688b5d28a9)

## AI output I did not accept as-is

**What the AI gave me.** It labeled Taylor’s headphones **Needs clarification** for Chris, even though its own explanation acknowledged the headphones lacked active noise cancellation.

**How I knew it needed changing.** I compared the offer and the request. If the offer doesn’t mention noise cancellation, it makes sense to ask. If the offer explicitly says there is none and the request says it is required, the answer is already known. There’s nothing to clarify.

**What I changed and how I checked it.** I separated `fit`, `unknown`, and `incompatible` verdicts and added a server-side check to exclude pairs when active noise cancellation is required and the listing explicitly says it is absent. A genuinely missing fact can still produce a follow-up question. In the live retest, the incompatible card disappeared and the six valid suggestions remained. [Matching fix (`0041864`)](https://github.com/ashmohaghegh05/campus-swap-finder/commit/00418641d407de19736c87757e3b688b5d28a9)

## Project documents and development history

- [Proposal and original test plan](PROPOSAL.md)
- [Product requirements](PRD.md) · [Capacity increase from 10 to 25 (`b1cd150`)](https://github.com/ashmohaghegh05/campus-swap-finder/commit/b1cd1505d5c8b688096ee7d4f1871287881a05a8)
- [Design notes](DESIGN.md) · [No-complete-trade message (`095bc64`)](https://github.com/ashmohaghegh05/campus-swap-finder/commit/095bc644baaa629987a26ed8875abb2c3af74f96)
- [Project-specific agent instructions](AGENTS.md)
- [Clear Pool and protection against outdated responses (`1ef233c`)](https://github.com/ashmohaghegh05/campus-swap-finder/commit/1ef233c50720a2ffb4dcb4a24973edc6441be78c)
- [Independent AI comparisons (`8dd9d57`)](https://github.com/ashmohaghegh05/campus-swap-finder/commit/8dd9d57b6d331f8d39e0e151da28409811baf159)
- [Full commit history](https://github.com/ashmohaghegh05/campus-swap-finder/commits/main/)
