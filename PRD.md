# Product Requirements — The Third Trade

## Product summary

The Third Trade is a campus item-swap planner for **Ash Mohaghegh**, a Babson student organizing swaps for a small group. It helps me compare what people have with what they want and understand exactly who would give and receive each item.

The original swap planner supports **up to 25 listings** in one browser. The name refers to the third person who can make a trade possible when a direct swap won’t work. An individual exchange involves **two or three people**, even when the pool is larger.

## User flow

1. Add a participant’s display name or label, one item they offer, and one item they want. Add optional offer details and any requirements for the requested item.
2. Once at least two listings exist, select **Suggest matches with AI**. The app compares offers with requests and explains each suggestion.
3. Review each suggestion. For a **Possible fit**, choose **Accept possible match** or **Not a fit**. For **Needs clarification**, keep it for follow-up or dismiss it. A clarification cannot be used to form a trade.
4. Read **Possible exchange circles**. The results update automatically when a review decision changes. There is no separate **Find Trades** button.
5. Edit or remove listings as needed. Changes invalidate previous suggestions and trades, so run a fresh comparison afterward.
6. Refresh to return to the saved pool in the same browser. To start over, select **Clear Pool** and confirm.

Accepting a suggestion means the organizer considers the descriptions compatible. It does not mean the participants have agreed to swap.

## Functional requirements

### Manage the pool

- Allow up to **25 listings**, with one offer and one request per participant.
- Require a nonblank participant label, offer, and request. Explain which field needs attention, preserve the other entered values, and don’t save an incomplete listing.
- Disable AI matching when there are fewer than two listings. Prevent a 26th listing from being added without losing existing listings or blocking edits to them.
- On **Clear Pool**, ask for confirmation first. Cancel must leave the pool unchanged. Confirm must remove the app’s saved listings and reviews, clear suggestions and exchanges, and return to the empty state.

### Suggest and review matches

- Request suggestions only when the organizer selects **Suggest matches with AI**. Show a loading message and prevent duplicate requests while the comparison runs.
- Evaluate each direction independently. Compare the giver’s offer with the receiver’s request and requirements. Another listing, the reverse direction, or the absence of a complete trade should not determine whether that pair fits.
- Recognize equivalent descriptions without requiring identical wording. A **fit** must satisfy the stated requirements. Use **Needs clarification** when a necessary fact is genuinely missing. Exclude an offer that explicitly contradicts a requirement.
- Ground the explanation in the listings. Don’t invent condition, availability, price, features, or participant agreement.
- Validate the structured response. Do not display a match with an unknown listing ID or a self-match. An unreadable or incomplete reply must not create a trade.
- If the request fails, keep the listings, explain the problem, and let the organizer retry using the matching button.

### Calculate complete exchanges

- Use JavaScript to find closed loops of two or three distinct participants from accepted **Possible fit** connections only.
- In a complete exchange, each participant gives their offered item once and receives an item that satisfies their request. Show each transfer as “giver gives item to receiver.”
- Show each cycle once, even if it could be displayed starting from multiple participants.
- If two exchanges share a participant or item, show them as alternatives and explain why they cannot both happen.
- An open chain is not a trade. Show a clear message when the accepted connections do not form a complete exchange.

### Save and restore the pool

- Store listings and review decisions in `localStorage` on the current browser. Recalculate exchanges when the saved pool is restored.
- On add, edit, or removal, invalidate outdated suggestions and trades without deleting unrelated listings.
- A response started before the pool was changed or cleared must not bring back old suggestions or trades.

## Data and API

Each listing contains a unique internal ID, a display name or label, an offered item, optional offer details, a wanted item, and optional requirements. The app also saves the organizer’s review decisions.

The matching request does not include display names. The browser sends listing IDs, item descriptions, and requirements to `/api/suggest-matches`. The Vercel function sends the item information and anonymous pair references to the OpenRouter model. For up to 30 candidate pairs, it sends explicit offer–request comparisons. For larger sets, it sends a compact list of listings and allowed pair references.

`OPENROUTER_API_KEY` is read from the Vercel environment and must not appear in browser code or the repository. Every `fetch` must be inside `try/catch` and check `response.ok`. The local planner does not require an account or use a shared database for its private pool. The separate shared board uses Supabase Auth for sign-in and Supabase Postgres for shared listings, conversations, and messages. Shared listing labels are stored in Supabase. Account emails and chat messages are not sent to OpenRouter.

## Acceptance tests

These are expected behaviors. Keep dated results, including failures and simulations, in [the README test log](README.md#tests).

| State or behavior | Test | Expected result |
| --- | --- | --- |
| Empty pool | Open the live app in a fresh private window. | The form is available, the pool is empty, and matching is disabled with a message explaining the two-listing minimum. |
| Invalid fields | Try a blank or whitespace-only label, offer, and request in turn. | The app identifies the missing field, preserves the other entries, and does not save the listing. |
| Minimum and maximum | Try matching at zero and one listing. Then add up to 25 and attempt to add a 26th. | Matching stays disabled below two. The 25th listing saves, the 26th is blocked, and the existing pool stays intact. |
| Loading | Slow the connection and request suggestions. | A comparison message appears, the listings remain visible, and the match button is disabled while the request runs. |
| Direct exchange | Add two people who want each other’s offers and accept both directions. | One two-person exchange appears. |
| Three-person exchange | Use the kettle, mirror, and desk-lamp example. Accept the three compatible connections. Repeat with an unrelated fourth listing. | One correct three-person exchange appears once. The fourth listing stays out of it. |
| Open chain | Accept two directions of a three-person exchange without accepting the closing connection. | The app says there is no complete trade. |
| Overlapping alternatives | Create two possible trades that use the same offered item. Undo one accepted connection. | The app presents the trades as alternatives. Undo removes only the trade that depends on that connection. |
| Edit and remove | Edit a request or remove a participant from a displayed exchange. | Old suggestions and trades disappear. Unrelated listings remain. |
| Outdated response | Edit a listing or clear the pool while matching is still running. | A response for the old pool cannot restore old suggestions or trades. |
| Offline and retry | Set the browser offline after opening the app, request suggestions, then go back online and retry. | The app shows an error, keeps the listings, and can request suggestions again. |
| Server key unavailable | Use an isolated test deployment with an unavailable key or a simulated upstream failure. | The app shows a service error and preserves the pool. Do not disable the live app’s key to run this test. |
| Unreadable, truncated, or invalid reply | Simulate malformed JSON, a truncated model reply, or a suggestion with an unknown ID at the appropriate layer. | The invalid reply or suggestion is rejected without creating a trade. The pool remains available for retry. A browser simulation does not verify server-side truncation handling. |
| Long explanation | Simulate a long suggestion on the deployed page at phone width. | The text wraps without sideways scrolling, and both review buttons remain usable. |
| Refresh and Clear Pool | Refresh with a saved pool and accepted matches. Then test **Cancel** and **Confirm** in Clear Pool and refresh again. | Saved state returns after the first refresh. Cancel changes nothing. Confirm returns to the empty state, which stays empty after refresh. |
| Phone and keyboard | Use the main workflow on a phone and review a suggestion using the keyboard. | Labels are readable, buttons are reachable, and keyboard focus is visible. |

## AI evaluation examples

Recheck these after changes to the model instructions or matching API. Evaluate the quality of the suggestions separately from whether JavaScript can form a trade.

| Input | Expected output |
| --- | --- |
| **Adjustable LED desk lamp** → **Table light for studying** | Possible fit when no stated requirement conflicts. Adding unrelated listings should not remove the match. |
| **Wired-only headphones** → **Bluetooth headphones** with wireless required | No suggestion for that pairing. |
| **Over-ear headphones with no active noise cancellation** → **Headphones requiring active noise cancellation** | No suggestion. If the offer simply doesn’t say whether the feature is present, ask for clarification. |
| **Storage box with unstated height** → **Box no taller than 15 cm** | Ask for the height. Exclude an offer that explicitly says the box is 20 cm tall. |
| **Waterproof raincoat**, **non-waterproof windbreaker**, and **jacket with unknown waterproofing** → **Jacket that must be waterproof** | Show the raincoat as a possible fit, exclude the windbreaker, and ask about the jacket with missing information. |
| **Desk mirror** → **Electric kettle** | No suggestion for that pairing. |

## Decision history

### Original scope and capacity change

The initial proposal and implementation supported **10 listings**. On November 30, the interface and API limits were expanded to **25** to accommodate larger student groups. The December 1 PRD update documented the change and moved the boundary test to the 26th listing. Each listing still has one offer and one request. Trade circles are still limited to two or three people. [Capacity change in the PRD (`b1cd150`)](https://github.com/ashmohaghegh05/campus-swap-finder/commit/b1cd1505d5c8b688096ee7d4f1871287881a05a8)

### December 1 — Reject explicit conflicts

In Yota Fukui’s user test, the model labeled headphones without active noise cancellation as **Needs clarification** even though the receiver required that feature. I changed the matching rule to exclude a known conflict and reserve follow-up questions for genuinely missing facts. [Matching fix (`0041864`)](https://github.com/ashmohaghegh05/campus-swap-finder/commit/00418641d407de19736c87757e3b688b5d28a9)

### December 2 — Protect the saved pool and improve AI comparisons

- Added the confirmed **Clear Pool** action and protection against older requests restoring invalid results after the pool changes. [Interface update (`1ef233c`)](https://github.com/ashmohaghegh05/campus-swap-finder/commit/1ef233c50720a2ffb4dcb4a24973edc6441be78c)
- The model found the desk lamp–table light match with two listings but missed it when two unrelated listings were added. I revised the instructions to judge each direction independently and put each offer and request side by side for small candidate sets. I kept the compatibility decision with the model rather than hard-coding a lamp match. The live retest returned the lamp match and excluded the wired-only headphones. [API revision (`8dd9d57`)](https://github.com/ashmohaghegh05/campus-swap-finder/commit/8dd9d57b6d331f8d39e0e151da28409811baf159)

### Scope change after instructor feedback

My instructor suggested using Supabase and adding direct chat so users can ask listing owners questions about their items. I added a shared swap board separately from the original planner.

- **Shared listings.** Signed-in users can publish their own listings, see active listings from other users across devices, and archive their own listings.
- **Private chat.** A signed-in user can select **Message lister** on someone else’s listing. The owner can reply from the **Private inbox**. Database access rules restrict reading and sending messages to the two participants.
- **Original planner stays the same.** The local planner still works without signing in. It keeps its 25-listing limit and two- or three-person exchange rules. Users can copy a shared listing into the private pool, but the private pool and review decisions do not sync across devices.

#### Acceptance checks for the shared board

- Account A publishes a listing and Account B can see it from a separate browser session.
- Account B messages Account A about that listing. Account A replies from the inbox and Account B can read the reply.
- An unrelated signed-in account cannot read or send messages in that conversation.
- A signed-out visitor can still add listings to the local planner and use AI matching once the pool has at least two listings.

## Later list

- Cross-device syncing for the organizer’s private pool and review decisions.
- Exchange circles with four or more participants.
