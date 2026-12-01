# Product Requirements — The Third Trade

## Product Summary

The Third Trade is a campus item-swap planner for a student organizer. It helps the organizer compare participants’ offers and requests, review possible item matches, and find complete two-person or three-person trades.

The name refers to the third person who can make an exchange possible. The tool supports up to ten people in the swap pool; it does not limit the pool to three participants.

## User and Need

The primary user is me, Ash Mohaghegh, as a Babson student organizing a small group’s item swaps.

With several offers and requests, I need to see whether people’s items can satisfy one another’s requests and understand exactly what each person would give and receive.

In the first version, one organizer enters the group’s information in one browser. The app does not provide shared accounts or a campus-wide marketplace.

## User Flow

1. The organizer adds participants, entering a display name or label, one offered item, details about that item, one wanted item, and any requirements for an acceptable match.
2. The organizer clicks **Suggest Matches** to ask the model to compare offers with requests.
3. The app displays suggestions with a reason and any missing information. The organizer accepts, rejects, or leaves each suggestion unresolved.
4. The organizer clicks **Find Trades**. JavaScript searches only accepted connections for complete two-person and three-person trade cycles.
5. The app displays each trade as a clear list of who gives and receives what. The organizer can edit or remove listings and revisit the saved pool later in the same browser.

Accepting a match means the organizer considers the descriptions compatible. It does not mean participants have agreed to the exchange.

## Features

### 1. Manage a swap pool

- Add, edit, and remove up to ten participant listings.
- Each listing includes a name or label, one offered item, offered-item details, one wanted item, and requirements.
- Validate required fields. If a listing is invalid, show which field needs attention, preserve other entered information, and do not save the incomplete listing.

### 2. Request AI-assisted match suggestions

- Send a request only when the organizer clicks **Suggest Matches**.
- Send internal participant IDs, item descriptions, and relevant requirements to the project’s server function.
- Keep participant display names in the browser.
- Ask the model to return structured suggestions identifying the offering participant, requesting participant, apparent compatibility or need for clarification, a short reason, and any unresolved requirement.
- Validate the model response before displaying suggestions that can be reviewed.
- Reject malformed responses, unknown participant IDs, and suggestions where a participant is matched with their own item.

### 3. Review suggestions

- Let the organizer accept, reject, or leave each suggested connection unresolved.
- Use only accepted connections when searching for trades.
- Explain that an accepted connection is the organizer’s review decision, not confirmation from the participants.

### 4. Find complete trades

- Use JavaScript to find complete two-person and three-person cycles among accepted connections.
- A valid trade has distinct participants, gives each person’s offered item once, and returns to the starting person with an item that satisfies their request.
- Avoid showing the same cycle repeatedly because its starting participant changed.
- Show overlapping trades as alternatives and explain that a shared participant or item cannot be used in both at once.
- Do not display an open chain as a complete trade.

### 5. Save and restore the pool

- Store participant listings and review decisions in JavaScript arrays and objects.
- Save them in `localStorage` so the organizer can refresh and continue in the same browser.
- Recalculate trade results from the saved listings and accepted connections.
- When a listing changes, invalidate affected review decisions and old trade results.
- When a listing is removed, remove its affected connections and results while preserving unrelated listings.

## Data and Storage

Each participant listing contains:

- A unique internal ID
- A display name or label
- One offered item
- Offered-item details
- One wanted item
- Requirements for an acceptable match

The app also stores the organizer’s review decisions for suggested connections.

Listings and review decisions are saved in `localStorage` for the current browser and website. The pool is not shared with other devices. Clearing the website’s stored data removes the saved pool.

When the organizer requests suggestions, the app sends the model internal participant IDs, offered-item descriptions, wanted-item descriptions, and relevant requirements. Participant display names remain in the browser.

## AI Behavior and API Safety

The AI compares descriptions and proposes possible connections. It does not decide that a complete trade exists; JavaScript calculates complete cycles using only accepted connections.

The model instructions must tell the model to:

- Compare only the supplied offers, requests, requirements, and participant IDs.
- Treat explicit requirements as constraints.
- Explain a possible match using details from the supplied descriptions.
- Identify missing information instead of assuming it.
- Avoid inventing item condition, availability, price, or participant agreement.
- Return suggestions for the organizer to review.

The app calls OpenRouter through a server function in the repository’s `api/` folder, deployed on Vercel. `OPENROUTER_API_KEY` must be stored in Vercel’s environment variables. It must not appear in browser code or in the repository.

Every `fetch` call must be inside `try/catch` and check `response.ok`. If a request fails, the app must keep the organizer’s existing listings and show an error with a way to retry.

## Application States and Tests

### Empty

**Test:** Open the live app in a fresh private window.

**Expected:** An empty participant list and a clear instruction to add at least two people before requesting matches. No old results appear.

### Invalid listing

**Test:** Submit a listing with a blank or whitespace-only participant label, offer, or request.

**Expected:** An inline message identifies the missing field. Other entered information remains, and no incomplete listing is saved.

### Invalid action or limit

**Test:** Request matches with fewer than two participants, then try to add an eleventh participant.

**Expected:** The app explains the applicable requirement or limit. The existing pool remains intact.

### Loading

**Test:** Slow the connection in DevTools and click **Suggest Matches**.

**Expected:** A visible “Comparing offers and requests…” message appears. The button prevents duplicate requests, and the listings remain visible.

### In use

**Test:** Enter the three-person kettle, mirror, and desk-lamp example. Review its three compatible connections and click **Find Trades**.

**Expected:** One complete three-person exchange appears, with the correct item and recipient for every step.

### No complete trade

**Test:** Accept an open chain such as A gives to B and B gives to C, with no accepted connection that completes the cycle.

**Expected:** The app says that no complete trade was found among the accepted matches. It does not call the open chain a trade.

### Request error

**Test:** Save listings, switch the browser to Offline, and request suggestions.

**Expected:** The app explains that the request could not finish, preserves the listings, and offers a retry action. After restoring the connection, retrying can complete.

### Missing, rejected, or out-of-credit server key

**Test:** Use a deployment where the server key is missing, rejected, or unavailable.

**Expected:** The app shows a service-unavailable error and preserves the organizer’s work.

### Long AI explanation

**Test:** Pass a deliberately long explanation through the response-handling path used by the live page.

**Expected:** The explanation remains readable, does not cover review controls, and does not cause horizontal scrolling on a phone.

### Invalid or incomplete AI response

**Test:** Pass a truncated response, malformed structured data, or a suggestion containing an unknown participant ID through the response-handling path.

**Expected:** The app does not treat the response as an accepted match. It explains that the suggestions could not be read reliably and offers a retry.

## Trade Logic and Saved-Data Tests

### Direct two-person trade

**Test:** Enter two people who want each other’s offered items and accept both connections.

**Expected:** One two-person trade appears without an unnecessary third participant.

### Three-person trade

**Test:** Use the kettle, mirror, and desk-lamp example where no two-person swap works.

**Expected:** One correct three-person cycle appears.

### Duplicate prevention

**Test:** Use a three-person cycle that can be described starting from any of its three participants.

**Expected:** The cycle appears once.

### More than three participants

**Test:** Add a fourth participant whose request cannot be fulfilled while the original three-person cycle remains valid.

**Expected:** The original cycle still appears. The fourth participant is not forced into it.

### Overlapping alternatives

**Test:** Create two possible trades that share one participant.

**Expected:** Both appear as alternatives, with a clear explanation that the shared participant cannot be used in both exchanges at once.

### Changed listing

**Test:** Edit an offer or requirement used in a displayed trade.

**Expected:** Affected connections require review again, and the outdated trade disappears.

### Deleted listing

**Test:** Remove a participant who is part of a displayed trade.

**Expected:** The participant and affected connections and results disappear. Unrelated listings remain.

### Older AI response

**Test:** Change a listing while a model request is still running.

**Expected:** The older response cannot restore outdated suggestions or results. The organizer is told to compare the updated pool.

### Refresh

**Test:** Save a pool and review decisions, then refresh the same browser tab.

**Expected:** The listings and review decisions return, and trade results are recalculated.

### Clear pool

**Test:** Click **Clear Pool** and confirm.

**Expected:** The saved pool is removed, results disappear, and the empty state returns. Refreshing does not restore the cleared pool.

### Phone and keyboard use

**Test:** Complete the main workflow on a narrow screen and using the keyboard.

**Expected:** Labels remain readable, controls remain reachable, keyboard focus is visible, and the page does not scroll horizontally.

## AI Evaluation Examples

Rerun these examples whenever the model instructions change. Evaluate model suggestions separately from the JavaScript trade-cycle logic.

| Input | A good response should |
|---|---|
| Offer: “Adjustable LED desk lamp.” Request: “A table light for studying.” | Suggest a possible match with a reason grounded in the descriptions and mention any relevant unstated requirement. |
| Offer: “Wired headphones only.” Request: “Bluetooth headphones; wireless is required.” | Avoid calling this compatible because the explicit requirement conflicts with the offer. |
| Offer: “Storage box.” Request: “A box that fits under a bed with 15 cm clearance.” | Ask for the box’s height or other clarification; do not assume it fits. |
| Offer: “Desk mirror.” Request: “Electric kettle.” | Avoid claiming compatibility. |
| Several listings with assigned IDs | Use only supplied IDs, never match a participant with themselves, and never invent an item to complete a trade. |

Long, malformed, and incomplete responses may use labeled test fixtures. Document the fixture method in the README and keep those tests separate from tests of the live model connection.

## Success Criteria

The first version succeeds when an organizer can enter a pool of up to ten participants, review grounded AI-assisted match suggestions, accept or reject connections, and see accurate two-person or three-person trades calculated from accepted connections.

The organizer must be able to understand who gives and receives each item, return to the pool in the same browser, and see clear messages when input or an API request fails.

## Scope Change — December 1, 2026

I increased the swap pool capacity from 10 to 25
participants to accommodate larger student groups.

Each participant still has one offered item and one
requested item. Individual exchange cycles remain
limited to two or three participants.

The capacity test now checks that a 26th listing
cannot be added.

This change does not introduce shared accounts,
a database, or longer exchange cycles.
