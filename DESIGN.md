# Design — The Third Trade

## Design Vision

The Third Trade should feel like a beautifully organized campus swap board: warm, social, and clever. Its signature moment is revealing a trade that seemed impossible at first—especially a three-person cycle.

The interface should make the logic feel effortless. A student organizer must be able to answer these questions without guessing:

- Who offers each item?
- Whose request might it satisfy?
- Has that connection been reviewed?
- Does it form a complete trade?
- What does each person give and receive?

Use a refined editorial style with small playful details. Avoid a generic admin dashboard, a crowded marketplace look, or decoration that competes with the trade information.

## Visual Identity

### Color palette

Use a warm paper background with dark evergreen text and a vivid persimmon accent. Add soft colors to distinguish item cards and review states.

| Purpose | Color |
|---|---|
| Page background | `#F6F3EB` — warm paper |
| Main text | `#182C27` — deep evergreen |
| Primary action | `#1F5748` — forest green |
| Bright accent | `#F2764A` — persimmon |
| Soft green surface | `#E5EFE7` |
| Soft peach surface | `#FCE9DF` |
| Card background | `#FFFEFA` |
| Secondary text | `#65716A` |
| Border | `#D8DED7` |
| Error text | `#9B3434` |
| Error surface | `#FBE8E5` |

Use the palette consistently. Reserve persimmon for the main action, key highlights, and small moments of emphasis. Do not use color alone to communicate a status; pair it with a word or icon label.

### Typography

Use a strong, characterful serif or system-serif face for the project title and major section headings, paired with a clean system sans-serif for forms, item details, buttons, and explanatory text.

Headings should give the app personality; the practical information should remain highly readable. Use tabular or clearly separated labels for item transfers so a result is easy to scan.

### Shape and texture

Use generous whitespace, fine borders, soft corners, and restrained shadows. A faint paper-like background treatment is appropriate if it is made with CSS and does not reduce contrast or readability.

Cards should feel like carefully arranged swap cards—not floating dashboard tiles. Use a small numbered marker, label, or subtle edge accent to distinguish participants and steps in a trade.

## Page Structure

### 1. Header and introduction

At the top, show:

- The Third Trade wordmark
- A short line: **Find the exchange a direct swap would miss.**
- A brief explanation that the organizer enters a small group’s offers and requests to discover possible complete exchanges

Use a simple brand mark inspired by three connected dots or a circular exchange path. Build it from text or CSS; no external image library is needed.

The header should feel distinctive but compact so the participant form is visible quickly.

### 2. Swap pool

Make the participant pool the first useful working area.

Show the current count as **3 of 10 listings**, with a clear visual indicator of the limit. Do not imply that only three people can participate; the pool supports up to ten listings.

Each participant card should make the person’s two sides immediately distinguishable:

- **OFFERING** — the item and its details
- **LOOKING FOR** — the requested item and requirements

Use a two-column arrangement inside each card on wide screens and a stacked arrangement on phones. Give the offered and wanted sides different soft surface colors, while maintaining readable text contrast.

Keep **Edit** and **Remove** actions visible and clearly labeled. Editing should retain the participant’s existing information in the form.

### 3. Add or edit listing form

Use a clear heading such as **Add someone to the swap** or **Edit this listing**.

Group the fields into a logical sequence:

1. Participant name or label
2. Offered item
3. Details about the item
4. Wanted item
5. Requirements for an acceptable match

Use visible labels, short example text, and concise helper text. Make it clear that one offer and one request are supported per participant in this version.

The main button should say **Add listing** or **Save changes**. Place validation text beside the field that needs attention, and preserve all other entered values when validation fails.

### 4. AI match suggestions

Give this section its own heading: **Possible matches**.

Explain briefly that AI suggestions compare descriptions and requirements, and that the organizer must review them before they can form a trade.

Each suggestion should show the connection as a simple visual exchange:

**Person offering → item → person whose request may fit**

Include:

- The two participant labels
- The offered item
- The short AI explanation
- Missing information or conflicting requirements, when present
- A visible review label: **Needs review**, **Accepted**, **Rejected**, or **Needs clarification**
- Clearly labeled **Accept**, **Reject**, and **Needs clarification** actions

Do not make an uncertain suggestion look confirmed. Keep the model explanation visually secondary to the actual item and participant information.

When the organizer clicks **Suggest Matches**, use the loading label **Comparing offers and requests…** and prevent duplicate requests while the request is running.

### 5. Complete trade results

Make completed cycles the visual highlight of the app. Use a distinct, polished result card with a small **COMPLETE TRADE** label and an explicit **2-person** or **3-person** heading.

Show each transfer as a numbered step with the giver, the exact item, and the recipient. For example:

1. **A gives** the kettle **to C**.
2. **C gives** the desk lamp **to B**.
3. **B gives** the mirror **to A**.

On wider screens, a circular or triangular path may reinforce the cycle, but every transfer must also be written out in text. On phones, show the same steps as a vertical sequence. Never require a person to follow arrows alone to understand the exchange.

If two trades share a participant or item, show them under **Alternative trades** and explain that they cannot both happen at the same time.

### 6. Empty and no-trade messages

For a new pool, use an inviting but direct empty state:

**Start with two listings**  
Add what each person is offering and looking for. The app needs at least two participants before it can suggest a possible exchange.

When there are listings but no accepted cycle, say:

**No complete trade found yet**  
The accepted matches do not form a closed exchange. Review suggestions or update a listing and try again.

Do not present an incomplete chain as a trade.

### 7. Controls and saved pool

Keep **Suggest Matches**, **Find Trades**, and **Clear Pool** visually distinct. Explain why an action is unavailable rather than leaving the user to guess.

Make **Clear Pool** a quieter, clearly labeled action with a confirmation step. Keep the save location clear in a small note: the pool is saved in this browser and is not shared with another device.

## Component States

### Empty

Show the empty message, the participant form, and clear guidance. Explain that at least two participants are needed to request matches.

### In use

Show listing cards, match suggestions and their review states, and complete trade results when found. Keep each section visually separate.

### Invalid input

Show a concise message beside the field that needs attention. Preserve other typed values. Use an accessible error treatment with both text and color.

### Loading

Show **Comparing offers and requests…** near the match section. Keep listings visible and prevent duplicate requests.

### Error

Show a calm, specific message that suggestions could not be loaded. Keep the pool and review decisions intact and provide **Retry**.

### Invalid or incomplete AI response

Explain that the suggestions could not be read reliably. Do not create accepted matches. Provide a retry action.

### Long explanation

Allow text to wrap naturally. Keep review controls visible and prevent the explanation from causing horizontal scrolling or pushing important actions off-screen on a phone.

### Participant limit

When the pool contains ten listings, show **Swap pool full: 10 of 10 listings** and explain that a listing must be removed before another is added.

## Responsive Design

Design for a phone first, then expand for larger screens.

On narrow screens:

- Stack sections and participant card sides vertically.
- Keep form fields and primary actions comfortably tappable.
- Wrap trade steps without horizontal scrolling.
- Keep participant labels and item descriptions readable.
- Ensure buttons do not overlap or disappear.
- Keep error, loading, and review labels visible.

On wide screens, use a centered content width and a balanced two-column layout only where it helps compare listings. Keep complete trade results wide enough to show every transfer clearly.

## Accessibility

- Use semantic headings, forms, labels, buttons, and lists.
- Give each input a visible label.
- Make every action usable by keyboard.
- Show a clear focus indicator.
- Pair color-coded review states with text labels.
- Announce loading and error messages accessibly.
- Keep text contrast readable.
- Display user-entered text and AI output as text; do not inject them as HTML.

## Design Success Criteria

The design succeeds when a first-time organizer can:

1. Add a participant and understand the difference between an offer and a request.
2. Review an AI suggestion without mistaking it for an approved connection.
3. Accept connections and find a complete trade.
4. Explain who gives and receives each item by reading the result card.
5. Use the main workflow on a phone without horizontal scrolling or hidden controls.

## Scope

This design covers the first version in `PROPOSAL.md` and `PRD.md`: one organizer, up to ten participant listings, AI-assisted compatibility suggestions, manual review, and JavaScript-calculated two-person and three-person trade cycles.

Shared accounts, messaging, photos, payments, shipping, ratings, and longer trade cycles remain outside the first version.
