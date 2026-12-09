# Design — The Third Trade

## Design vision

The Third Trade should feel like a well-organized campus swap board. Its most important moment is revealing a trade that looked impossible as a direct swap, especially when a third person closes the loop.

The organizer should be able to answer four questions at a glance:

- Who offers each item, and who might want it?
- Has the organizer reviewed the suggestion?
- Do the accepted connections form a complete trade?
- Who gives and receives each item?

Use a warm editorial style with small playful details. Keep the focus on the listings, review decisions, and exchange steps.

## Visual identity

| Purpose | Color |
| --- | --- |
| Page background | `#F6F3EB` — warm paper |
| Main text | `#182C27` — deep evergreen |
| Primary action | `#1F5748` — forest green |
| Accent and focus indicator | `#F2764A` — persimmon |
| Offer surface | `#E5EFE7` — soft green |
| Request surface | `#FCE9DF` — soft peach |
| Card background | `#FFFEFA` |
| Secondary text | `#64716B` |
| Border | `#D8DED7` |
| Error text | `#963B36` |
| Error surface | `#FBE8E5` |

Use serif headings for the title and major sections. Use a readable system sans-serif for forms, listing details, buttons, and explanations. Rounded cards, fine borders, and restrained shadows should help organize information without making the app feel like an admin dashboard. Pair status colors with text labels.

## Page structure

### 1. Header and introduction

Show the **The Third Trade** wordmark with a simple arrow mark. Lead with **Find the exchange a direct swap would miss.** Explain that the organizer adds offers and requests, then reviews suggestions to see whether the group can make a complete trade. Keep the header compact and make it clear that the pool is saved in the current browser.

### 2. Swap pool

Use **Your swap pool** as the heading. Show the count as `3 / 25 listings`, with a progress bar to reinforce the limit. The count describes the size of the pool, not the number of people in an individual trade.

Each listing shows the participant’s label and two clearly marked sides:

- **Offering** — the item and any details.
- **Looking for** — the requested item and any requirements.

Display the two sides next to each other on wider screens and stack them on narrow screens. Keep **Edit** and **Remove** visible. Editing opens the existing listing in the form without making the organizer retype it.

Place **Clear Pool** next to the count as a secondary action. Disable it when the pool is empty. Ask for confirmation before clearing saved listings and reviews. Cancel leaves everything unchanged. After confirming, show that the pool was cleared and return to the empty state.

### 3. Add or edit listing form

Use **Add someone to the swap** or **Edit this listing** as the heading. Keep the fields in this order:

1. Participant name or label
2. Offered item
3. Offer details
4. Requested item
5. Requirements

Give each field a visible label and mark optional fields. Use short examples to help the organizer describe a requirement. Use **Add listing** or **Save changes** for the primary action and show **Cancel edit** while editing. If a required field is missing, identify it in the feedback message and preserve the other entries.

### 4. AI match suggestions

Use the heading **AI match suggestions**. Explain that the organizer must review suggestions before they can form a trade.

Each card shows who offers the item, the item itself, and whose request it might satisfy. Keep the explanation short when possible and visually secondary to that information.

| Review state | What the organizer sees or can do |
| --- | --- |
| **Possible fit** | **Accept possible match** or **Not a fit** |
| **Needs clarification** | A question about the missing detail and the options **Keep for follow-up** or **Dismiss** |
| Reviewed suggestion | A visible decision label and an **Undo** action |

An unresolved suggestion must not look accepted. An explicitly incompatible pairing should not appear as something worth following up on.

### 5. Possible exchange circles

Use **Possible exchange circles** as the results heading. Update this section automatically when the organizer accepts or undoes a match. There is no separate **Find Trades** button.

Label each result as a **2-person** or **3-person** exchange. Show the transfers in a numbered list so the organizer can understand the trade without tracing arrows:

1. A gives the kettle to C.
2. C gives the desk lamp to B.
3. B gives the mirror to A.

When two options share a participant or item, show a notice that they are alternatives and cannot happen at the same time. When the accepted connections do not form a closed loop, say so explicitly. Do not display a partial chain as a trade.

## Component states

| State | Design behavior |
| --- | --- |
| Empty | Show **Your swap board starts here**, leave the form available, and explain that matching requires at least two listings. |
| In use | Keep listing cards, AI suggestions, and exchange results visually distinct. Show what has been reviewed. |
| Invalid input | Identify the missing field with readable feedback. Preserve the other values already entered. |
| Loading | Show that the app is comparing the pool, disable the matching button, and keep listings visible. |
| Request error | Explain that suggestions could not be loaded, keep the pool intact, and let the user retry using **Suggest matches with AI**. |
| Unreadable or invalid response | Show that the suggestions could not be read reliably. Do not present an invalid suggestion as a match. Leave the matching button available for retry. |
| Long explanation | Let long text and unbroken words wrap inside the card. Keep both review buttons reachable without horizontal scrolling. |
| Pool full | Show `25 / 25 listings`, disable **Add listing**, and explain that a listing must be removed before another can be added. Editing existing listings remains available. |

## Responsive design and accessibility

- On wider screens, place the pool and results beside the entry form. On narrow screens, stack the main sections and the two sides of each listing card.
- Keep labels legible, controls comfortably tappable, and exchange steps readable without scrolling sideways.
- Use semantic headings, labeled fields, native buttons, and numbered lists. Make controls usable with a keyboard and keep focus visible.
- Announce loading and feedback through status messages. Use words as well as color to distinguish review outcomes.
- Render listing content and AI explanations as text rather than HTML.

## Design success criteria

A first-time organizer can add a listing, distinguish an offer from a request, and understand the difference between a suggestion and an accepted match. They can read a complete trade and explain who gives each item to whom. They can also use the main workflow on a phone, recover from an error, and understand what will be removed before clearing the pool.

## Design changes and scope

The original design supported 10 listings and proposed a **Find Trades** action. The pool later expanded to 25, as recorded in `PRD.md`, and the live interface now updates exchanges automatically as review decisions change. Individual exchange circles remain limited to two or three people.

Shared accounts, cross-device syncing, messaging, photos, payments, shipping, ratings, and longer trade cycles are outside the current design.


## Shared board and private chat

My instructor suggested using Supabase and adding direct chat so users can ask listing owners about their items. I added a separate shared board below the original planner. A link near the top of the page takes users directly to it. The original planner layout, AI review controls, and exchange results stayed the same.

- **Signed out.** The shared board shows a sign-in form. Visitors can still use the original planner without an account.
- **Signed in.** Users can publish a listing, browse active listings, or open their private inbox. Each listing shows what the owner offers and what they are looking for.
- **Listing actions.** On another person’s listing, **Message lister** opens a conversation about that item. Owners see **Archive listing** on their own listings. **Copy to local swap pool** adds a copy without changing the shared listing.
- **Private inbox.** Each conversation is labeled with its item. Messages show who sent them, and the reply field stays below the conversation.
- **Empty and error states.** The board explains when there are no listings or conversations. If the connection fails, it shows an error and leaves the local planner available.
- **Password reset.** **Forgot password?** opens a separate page where users can request a reset link and choose a new password after opening a valid link.
- **Phone layout.** The listings and inbox sit side by side on wider screens and stack vertically on phones.
