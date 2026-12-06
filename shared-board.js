const byId = (name) => document.getElementById("shared-" + name);
const { auth, authed, status, listings, threads, conversation, messages } =
  Object.fromEntries(["auth", "authed", "status", "listings", "threads", "conversation", "messages"]
    .map((name) => [name, byId(name)]));
const listingForm = byId("listing-form");
const messageForm = byId("message-form");
let db;
let userId = null;
let accountVersion = 0;
let boardVersion = 0;
let messageVersion = 0;
let threadId = null;
let recentThreads = [];
let messageSignature = "";
let polling = false;
const dateLabel = new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" });

function tell(text, error = false) {
  status.textContent = text;
  status.dataset.error = String(error);
}

function node(tag, text, className) {
  const element = document.createElement(tag);
  if (text != null) element.textContent = text;
  if (className) element.className = className;
  return element;
}

function button(text, action) {
  const element = node("button", text, "secondary-button");
  element.type = "button";
  element.addEventListener("click", () => run(element, action));
  return element;
}

async function run(element, action) {
  if (!element || element.disabled) return;
  const version = accountVersion;
  element.disabled = true;
  try {
    await action();
  } catch {
    if (version === accountVersion) tell("The shared board could not finish that action. Please try again.", true);
  } finally {
    element.disabled = false;
  }
}

async function result(operation) {
  const { data, error } = await operation;
  if (error) throw error;
  return data;
}

function changeAccount(id) {
  if (id === userId) return;
  accountVersion++;
  boardVersion++;
  messageVersion++;
  userId = id;
  threadId = null;
  recentThreads = [];
  messageSignature = "";
  conversation.hidden = true;
  listings.replaceChildren();
  threads.replaceChildren();
  messages.replaceChildren();
  listingForm.reset();
  messageForm.reset();
  auth.reset();
  auth.hidden = !!id;
  authed.hidden = !id;
  tell(id ? "Loading shared listings and your inbox…" : "Sign in to publish a listing or message a lister.");
  if (id) void loadBoard().catch(() => {
    if (userId === id) tell("Couldn’t load the board and inbox. Use Refresh board and inbox to retry.", true);
  });
}

function drawListings(rows) {
  if (!rows.length) {
    listings.replaceChildren(node("p", "No shared listings yet."));
    return;
  }
  listings.replaceChildren(...rows.map((listing) => {
    const item = node("article", null, "shared-item");
    item.append(node("h4", listing.offer), node("p", "Listed by " + listing.display_name),
      node("p", "Looking for " + listing.request));
    if (listing.offer_details) item.append(node("p", listing.offer_details));
    if (listing.requirements) item.append(node("p", "Needs " + listing.requirements));
    const actions = node("div", null, "shared-actions");
    actions.append(button("Copy to local swap pool", () => {
      tell(window.importThirdTradeListing(listing));
    }));
    if (listing.owner_id !== userId) {
      actions.append(button("Message lister", () => startThread(listing)));
    } else {
      actions.append(button("Archive listing", async () => {
        const current = accountVersion;
        const changed = await result(db.from("swap_listings").update({ active: false })
          .eq("id", listing.id).select("id").maybeSingle());
        if (current !== accountVersion) return;
        if (!changed) {
          tell("This listing is no longer active. Refresh the board.", true);
          return;
        }
        await loadBoard("Listing archived. Existing conversations are still available.");
      }));
    }
    item.append(actions);
    return item;
  }));
}

function threadTitle(thread) {
  const item = thread.listing?.offer || "Listing";
  return thread.owner_id === userId
    ? item + " · Inquiry " + thread.id.slice(0, 8)
    : item + " · " + (thread.listing?.display_name || "Lister");
}

function drawThreads() {
  if (!recentThreads.length) {
    threads.replaceChildren(node("p", "No conversations yet. Use Message lister to start one."));
    return;
  }
  threads.replaceChildren(...recentThreads.map((thread) => {
    const control = button(threadTitle(thread), () => openThread(thread));
    control.dataset.threadId = thread.id;
    control.setAttribute("aria-pressed", String(thread.id === threadId));
    return control;
  }));
}

const threadFields = "id, listing_id, owner_id, requester_id, created_at, listing:swap_listings(offer, display_name)";

async function loadBoard(success = "Shared board and inbox are up to date.") {
  const current = accountVersion;
  const request = ++boardVersion;
  if (!userId) return;
  const [items, inbox] = await Promise.all([
    result(db.from("swap_listings").select("id,owner_id,display_name,offer,offer_details,request,requirements")
      .eq("active", true).order("created_at", { ascending: false }).limit(100)),
    result(db.from("swap_threads").select(threadFields).order("created_at", { ascending: false }).limit(100))
  ]);
  if (current !== accountVersion || request !== boardVersion) return;
  recentThreads = inbox;
  drawListings(items);
  drawThreads();
  tell(success);
}

async function startThread(listing) {
  const current = accountVersion;
  const existingQuery = () => db.from("swap_threads").select(threadFields)
    .eq("listing_id", listing.id).eq("requester_id", userId).maybeSingle();
  let thread = await result(existingQuery());
  if (current !== accountVersion) return;
  if (!thread) {
    const response = await db.from("swap_threads").insert({
      listing_id: listing.id, owner_id: listing.owner_id
    }).select(threadFields).single();
    if (current !== accountVersion) return;
    if (response.error && response.error.code !== "23505") throw response.error;
    thread = response.data || await result(existingQuery());
  }
  if (current !== accountVersion || !thread) return;
  if (!recentThreads.some((row) => row.id === thread.id)) {
    ++boardVersion;
    recentThreads = [thread, ...recentThreads].slice(0, 100);
    drawThreads();
  }
  await openThread(thread);
}

async function openThread(thread) {
  if (threadId !== thread.id) {
    threadId = thread.id;
    messageSignature = "";
    messages.replaceChildren(node("li", "Loading messages…"));
    messageForm.reset();
  }
  for (const control of threads.querySelectorAll("button")) {
    control.setAttribute("aria-pressed", String(control.dataset.threadId === thread.id));
  }
  const title = byId("conversation-title");
  title.textContent = threadTitle(thread);
  conversation.hidden = false;
  title.focus();
  await loadMessages();
}

async function loadMessages() {
  if (!userId || !threadId) return;
  const current = accountVersion;
  const thread = threadId;
  const request = ++messageVersion;
  const rows = await result(db.from("swap_messages").select("id,sender_id,body,created_at")
    .eq("thread_id", thread).order("created_at", { ascending: false })
    .order("id", { ascending: false }).limit(100));
  if (current !== accountVersion || thread !== threadId || request !== messageVersion) return;
  const signature = JSON.stringify(rows.map((row) => row.id));
  if (signature === messageSignature) return;
  const shouldScroll = !messageSignature || messages.scrollHeight - messages.scrollTop - messages.clientHeight < 48;
  messageSignature = signature;
  messages.replaceChildren(...(rows.length ? rows.reverse().map((row) => {
    const item = node("li");
    const when = node("time", dateLabel.format(new Date(row.created_at)));
    when.dateTime = row.created_at;
    item.append(node("strong", row.sender_id === userId ? "You" : "Other participant"),
      node("p", row.body), when);
    return item;
  }) : [node("li", "No messages yet. Ask about the item below.")]));
  if (shouldScroll) messages.scrollTop = messages.scrollHeight;
}

auth.addEventListener("submit", (event) => {
  event.preventDefault();
  const submit = event.submitter || auth.querySelector("button");
  if (!db || auth.dataset.pending) return;
  auth.dataset.pending = "true";
  const fields = new FormData(auth);
  const email = String(fields.get("email")).trim();
  const password = String(fields.get("password"));
  void run(submit, async () => {
    try {
      if (submit.value === "signup" && password.length < 8) {
        tell("Choose a password of at least eight characters.", true);
        return;
      }
      tell(submit.value === "signup" ? "Creating your account…" : "Signing in…");
      const credentials = { email, password };
      const response = submit.value === "signup"
        ? await db.auth.signUp({ ...credentials, options: { emailRedirectTo: location.origin + "/" } })
        : await db.auth.signInWithPassword(credentials);
      if (response.error) {
        tell((submit.value === "signup" ? "Couldn’t create the account. " : "Couldn’t sign in. ") +
          response.error.message, true);
      } else if (!response.data.session) {
        tell("Check your email for a confirmation link, then return here to sign in.");
      } else {
        changeAccount(response.data.session.user.id);
      }
    } finally {
      delete auth.dataset.pending;
      byId("password").value = "";
    }
  });
});

byId("signout").addEventListener("click", (event) => {
  void run(event.currentTarget, async () => {
    await result(db.auth.signOut({ scope: "local" }));
    changeAccount(null);
  });
});

byId("refresh").addEventListener("click", (event) => {
  void run(event.currentTarget, () => Promise.all([loadBoard(), loadMessages()]));
});

listingForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!userId) return;
  const payload = Object.fromEntries([...new FormData(listingForm)].map(([key, value]) => [key, value.trim()]));
  if (!payload.display_name || !payload.offer || !payload.request) {
    tell("Enter a display label, an item you offer, and an item you want.", true);
    return;
  }
  const current = accountVersion;
  void run(event.submitter || listingForm.querySelector("button"), async () => {
    await result(db.from("swap_listings").insert(payload));
    if (current !== accountVersion) return;
    listingForm.reset();
    tell("Listing published.");
    try { await loadBoard("Listing published."); }
    catch { tell("Listing published. Refresh the board to see it.", true); }
  });
});

messageForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!threadId || !userId) return;
  const input = byId("message");
  const body = input.value.trim();
  if (!body) {
    tell("Enter a message before sending.", true);
    return;
  }
  const current = accountVersion;
  const thread = threadId;
  void run(event.submitter || messageForm.querySelector("button"), async () => {
    await result(db.from("swap_messages").insert({ thread_id: thread, body }));
    if (current !== accountVersion || thread !== threadId) return;
    if (input.value.trim() === body) input.value = "";
    tell("Message sent.");
    try { await loadMessages(); }
    catch { tell("Message sent. Refresh your inbox to see it.", true); }
  });
});

async function init() {
  try {
    const response = await fetch("/api/shared-config", { cache: "no-store" });
    if (!response.ok) throw new Error("Board unavailable");
    const config = await response.json();
    if (!config.enabled) {
      tell("Shared listings and chat are not configured yet. The local swap planner above still works.");
      return;
    }
    const { createClient } = await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.94.1/+esm");
    db = createClient(config.url, config.key);
    const session = await result(db.auth.getSession());
    auth.hidden = Boolean(session.session);
    tell("Sign in to publish a listing or message a lister.");
    changeAccount(session.session?.user.id || null);
    db.auth.onAuthStateChange((_event, newSession) => {
      if (!newSession) changeAccount(null);
      else setTimeout(() => changeAccount(newSession.user.id), 0);
    });
    setInterval(async () => {
      if (polling || !userId || !threadId || document.hidden) return;
      polling = true;
      try { await loadMessages(); }
      catch { /* The manual refresh control reports failures. */ }
      finally { polling = false; }
    }, 5000);
  } catch {
    tell("Couldn’t connect to the shared board. Refresh the page to retry. The local swap planner above still works.", true);
  }
}

void init();
