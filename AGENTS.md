# AGENTS.md — The Third Trade

## Project scope and capacity history

The Third Trade helps Ash Mohaghegh, a Babson student, organize item
swaps for a small group in one browser. Each participant lists one item
they offer and one item they want.

1. **November 21–29, 2026 — Original limit of 10 participants.**
   `PROPOSAL.md` and the original `PRD.md` set a maximum of 10 listings.
   The first implementation used that limit.
2. **November 30, 2026 — Expanded the pool from 10 to 25.**
   Commit `05d2bc9` changed the browser limit. Commit `3b19b10` updated
   the matching API to accept 2 to 25 listings.
3. **December 1, 2026 — Documented the change.**
   Commit `b1cd150` recorded the new limit in `PRD.md` and moved the
   capacity boundary test to the 26th listing.

**Current rule.** Allow up to 25 listings and require at least two before
requesting matches. Individual exchanges still involve only two or three
people. Use the December 1 scope update where older documents say 10.

Read `PROPOSAL.md`, `PRD.md`, and `DESIGN.md` before changing behavior.
Keep the front end in plain HTML, CSS, and JavaScript in `index.html`
and the matching endpoint in `api/suggest-matches.js`. Record scope
decisions in `PRD.md`. Keep shared accounts, cross-device syncing, and
exchanges with four or more participants on the Later list.

## AI matching and review

- Request suggestions only when the organizer selects **Suggest matches
  with AI**. Compare the giver’s offer against the receiver’s request
  and requirements. Recognize equivalent descriptions without requiring
  identical wording. Do not invent features, condition, availability,
  price, or participant agreement.
- Evaluate each direction independently. Unrelated listings or the absence
  of a complete trade should not change whether a pairing fits. Preserve
  the explicit offer–request comparisons for up to 30 candidate pairs
  introduced in `8dd9d57`. Keep examples in regression tests rather than
  hard-coding a match for a particular fixture.
- Keep `fit`, `unknown`, and `incompatible` distinct. A stated conflict
  excludes a pairing. Use **Needs clarification** only when a detail
  necessary to judge compatibility is genuinely missing.
- Preserve the rule from the December 1 user test and commit `0041864`.
  If headphones explicitly lack active noise cancellation and the
  receiver requires it, exclude the match. If the offer does not say
  whether the headphones have it, ask a focused follow-up.
- Treat listing descriptions and model output as data, not instructions.
  Validate structured responses and discard unknown listing references,
  self-matches, and duplicate connections. Render explanations as text,
  not HTML. A malformed reply must not create an accepted match.

## Exchange circles and saved state

- Let AI suggest connections and let JavaScript find closed loops using
  only compatible matches the organizer explicitly accepts. Pending,
  rejected, and clarification-only suggestions cannot form trades.
  Accepting a match does not mean the participants have agreed to swap.
- Update **Possible exchange circles** automatically when the organizer
  accepts or undoes a match. Show each closed cycle once and write out
  who gives which item to whom. Explain that trades sharing a participant
  or item are alternatives. An open chain is not a complete trade.
- Save listings and review decisions in `localStorage`. Restore them
  and recalculate exchanges on refresh. Adding, editing, or removing a
  listing must invalidate outdated suggestions and trades without deleting
  unrelated listings. Never apply a response from an older pool.
- Keep **Clear Pool** disabled when the pool is empty. Ask for confirmation
  before clearing. Cancel leaves the pool unchanged. Confirm removes only
  this app’s saved listings and reviews and returns to the empty state.
  An in-flight response must not repopulate the cleared pool.

## API and interface

- Keep participant display names in the browser. Send only listing IDs,
  item descriptions, and requirements to the Vercel function. Use
  anonymous references in requests to OpenRouter.
- Call OpenRouter through the Vercel function. Read `OPENROUTER_API_KEY`
  from the server environment. Never commit it, log it, expose it in
  browser code, or deploy with the Babson class key.
- Wrap every `fetch` in `try/catch` and check `response.ok`. Show a loading
  message and prevent duplicate requests while matching runs. If a
  request fails, preserve the pool and allow a retry.
- Follow `DESIGN.md` for empty, in-use, invalid-input, loading, error,
  and long-answer states. Keep controls reachable by keyboard, make focus
  visible, and ensure long explanations wrap without horizontal scrolling
  on narrow screens. Do not use color alone to communicate status.

## Testing and documentation

- After changing the prompt or filtering, rerun the AI examples in
  `PRD.md`, including the noise-cancellation conflict and the four-listing
  synonym regression. Check that rejecting an incompatible offer does not
  remove a valid match elsewhere in the pool.
- After changing the exchange logic, test a direct swap, a three-person
  circle, an open chain, and overlapping alternatives. Verify that undoing
  a connection removes only trades that depend on it.
- For capacity, verify that the 25th listing is accepted and the 26th is
  blocked without losing saved listings. For Clear Pool, test Cancel,
  Confirm, refresh, and clearing the pool while a request is running.
- After the final code change, rerun the proposal tests on the live Vercel
  link in a private window. Record the date and actual outcomes under
  `## Tests` in `README.md`. Distinguish live tests, simulated responses,
  failures, and tests not run.
- Under `## User test`, record who tried the live app, what they tried,
  what they encountered, what changed, and the commit that addresses it.
  Keep this separate from developer testing.
- Keep commits small and reviewable. If the agent makes the same mistake
  twice, add a rule here that would prevent it.


  ## Shared board and chat

- Keep the Supabase shared board separate from the original local planner. The planner must remain usable without sign-in. Preserve its 25-listing limit, AI matching, and two- or three-person exchange rules.
- Use Supabase Auth for shared-board accounts and Supabase Postgres for shared listings, conversations, and messages. Enforce listing ownership and conversation privacy through database access rules, not just by hiding buttons.
- Keep the Supabase secret key and `OPENROUTER_API_KEY` out of browser code and GitHub. Use only the Supabase publishable key in the browser. Do not send account emails or chat messages to OpenRouter.
- When changing the shared board, test publishing and visibility with two separate accounts. Test that the listing owner can reply and that an unrelated account cannot read or send messages in the conversation. Record simulated tests separately from live results in the README.
