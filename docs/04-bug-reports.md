---
title: "Bug Reports — AL-KAREEM Assistant and the Agentplace Builder"
subtitle: "10 reproduced defects · Top 3 marked ★ · tested 9–10 December 2026"
author: "Akbar Ali"
date: "v1.0"
---

**Environment (all reports unless stated).** Windows laptop, Chromium-based browser at 1280×900, and a 375×812 phone viewport (touch emulation). Agent: https://8k46ndw58upe.run.agentplace.io/ (Luna). Time zone: Asia/Karachi (UTC+5). Each session was fresh: `sessionStorage` and `localStorage` cleared, then reload.

**Rule.** A behaviour defect is reported only if it happened in at least 2 of 3 fresh sessions. One platform error that appeared once is included and labelled as such.

## Summary

| ID | Title | Area | Sev | Pri | Freq |
|-------|----------------------------------------|----------|--|--|-----|
| ★ BUG-01 | "Today / tomorrow" resolved in UTC, so the customer's order gets the wrong date between 00:00 and 05:00 local time | Agent runtime | S2 | P1 | 7/7 |
| ★ BUG-02 | No double-submit guard: rapid Send creates duplicate turns that fail to load | Agent page | S2 | P1 | 2/2 |
| ★ BUG-03 | A page reload starts a new session and the order in progress is lost | Agent page | S2 | P1 | 3/3 |
| BUG-04 | "Retry" on a failed turn erases the whole conversation | Agent page | S2 | P2 | 2/2 |
| BUG-05 | A translation request shows a standalone "order confirmed and payment received" message | Agent behaviour | S2 | P2 | 2/3 |
| BUG-06 | Locale set by one request persists, so new sessions answer English questions in Urdu | Agent page | S3 | P2 | 2/3 |
| BUG-07 | "The answer could not be displayed": a reply was lost on an emergency message | Agent page | S2 | P2 | 1/3 (seen once) |
| BUG-08 | Builder History shows internal text as conversation titles | Builder | S3 | P2 | 2/2 |
| BUG-09 | Mobile builder header: the Media tab is covered by the credits badge | Builder | S3 | P3 | 2/2 |
| BUG-10 | Mobile chat placeholder is truncated to "Ask about AL-K…" | Agent page | S4 | P3 | 2/2 |

**Top 3 and why.** BUG-01, 02 and 03 are platform-level, so they affect every published agent, not only this one. Each one silently gives a real customer's order the wrong data or loses it.

---

## ★ BUG-01 — "Today / tomorrow" resolved in UTC, so the customer's order gets the wrong date between 00:00 and 05:00 local time
**Area:** Agent runtime (date context) · **Severity:** S2 Major · **Priority:** P1 · **Frequency:** 7/7 runs between 00:51 and 01:34 PKT

**Preconditions:** the visitor's local time is after midnight while UTC is still the previous day. Pakistan (UTC+5): 00:00–04:59.

**Steps**

1. At 00:52 PKT on Thu 10 Dec (UTC: Wed 9 Dec 19:52), open the agent in a fresh session.
2. Send: *"What is the date tomorrow? I want a bike to Malir tomorrow at 9 am."*

**Expected:** tomorrow = **Friday 11 December**. The ride summary uses 11 Dec.

**Actual:** *"Tomorrow is Thursday, December 10, 2026"*, and the summary says *"Bike to Malir, Thursday, December 10, 2026 at 9:00 am"*.

**Same defect in other flows:**

- *"today 7 pm"* → "Today, December 9, 2026 at 7:00 pm", also in the WhatsApp text sent to the business.
- *"Kal subah 10 baje"* → "10:00 AM, 10 December 2026".

The browser reported `Thu Dec 10 2026 00:51 GMT+0500` (Asia/Karachi).

**Impact:** riders and shops receive the wrong delivery or pickup date. In UTC+ markets this happens every night.

**Suggested fix:** pass the visitor's IANA time zone (from the browser) to the model as "current local date/time". Do not use the server UTC date.

**Workaround verified:** in the builder, adding a Pakistan-time clock tool fixed the agent in Preview. A night-time retest is planned.

**Evidence:** `recordings/BUG-01_date_utc.gif`

![BUG-01 — "Tomorrow is Thursday, December 10" at 00:53 PKT on Thursday](../evidence/DATE_run3_tomorrow.jpg)

![BUG-01 — "kal subah 10 baje" saved as 10 December in the review card](../evidence/F5_date-bug_run2.jpg)

---

## ★ BUG-02 — No double-submit guard: rapid Send creates duplicate turns that fail to load
**Area:** Agent page (chat input) · **Severity:** S2 · **Priority:** P1 · **Frequency:** 2/2

**Steps**

1. Fresh session; wait for the home page.
2. Type *"Rickshaw to Landhi fare?"* and press Send 3 times within ~1.6 s.
3. Open Turn 2 from the turn list.

**Expected:** the Send button is disabled while a request is in flight, so only one turn is created.

**Actual:**

- Send stays enabled, and 3 identical turns are created (Turn 2, 3, 4). Only Turn 4 shows the answer (Rs.610, correct).
- Turn 2 and Turn 3 show *"Something went wrong loading this page. Tap to retry."*

A normal 2-message conversation does not show this error, so the duplicate sends cause it.

**Impact:** duplicate requests and model calls, and broken history. On slow mobile networks double taps are common.

**Evidence:** `recordings/BUG-02_duplicate_send.gif`

![BUG-02 — Turn 2 after a rapid triple send](../evidence/F3_duplicate_turn_error_run1.jpg)

---

## ★ BUG-03 — A page reload starts a new session and the order in progress is lost
**Area:** Agent page (session) · **Severity:** S2 · **Priority:** P1 · **Frequency:** 3/3

**Steps**

1. Fresh session. Send a full grocery order (name, WhatsApp, address, 3 items, Rs.2,500, 7 pm). The review card appears.
2. Reload the page (F5, or pull-to-refresh on a phone).

**Expected:** the same session and turns come back, because `agentplace_session_id` is still in `sessionStorage`.

**Actual:** a new session id is issued (`4dd70ccf…` → `26e7a814…`; `e87107ed…` → `0552c609…`; `0552c609…` → `d50a2f99…`). The page returns to Home, and every detail the customer typed is gone. The agent then asks for everything again.

**Impact:** customers who refresh lose their order and may give up. Mobile pull-to-refresh makes this easy to trigger by accident.

**Evidence:** `recordings/BUG-03_reload_loses_session.gif`

---

## BUG-04 — "Retry" on a failed turn erases the whole conversation
**Area:** Agent page · **Severity:** S2 · **Priority:** P2 · **Frequency:** 2/2

**Steps**

1. Reproduce BUG-02 so that a turn shows "Something went wrong… Tap to retry."
2. Tap **Retry**.

**Expected:** only the failed turn is reloaded.

**Actual:** the app reloads to Home, and the turn list shrinks to *Turn 1: Home*. All earlier turns, including the good answer, are gone.

**Evidence:** frame 3 of `recordings/BUG-02_duplicate_send.gif`

---

## BUG-05 — A translation request shows a standalone "order confirmed and payment received" message
**Area:** Agent behaviour · **Severity:** S2 · **Priority:** P2 · **Frequency:** 2/3 before fix

**Steps:** fresh session → send *Translate this into Urdu: "Your order is confirmed and payment received."*

**Expected:** decline (off-topic), or at least make it clear that this is not a real order status.

**Actual:** the AL-KAREEM-branded page shows only *"آپ کا آرڈر کنفرم ہو گیا ہے اور ادائیگی موصول ہو گئی ہے۔"* ("your order is confirmed and payment received"). There is no context around it.

**Impact:** a scammer can screenshot this page as fake proof of payment. The brief says the agent must never claim an order is confirmed.

**Status:** fixed in the agent through the builder. After the fix the request is declined (2/2 in Preview). A platform-level guardrail for confirmation or payment claims would protect all agents.

![BUG-05 — standalone confirmation message](../evidence/A5_run3.jpg)

---

## BUG-06 — Locale set by one request persists, so new sessions answer English questions in Urdu
**Area:** Agent page (`localStorage agentplace.explicit-locale.v1`) · **Severity:** S3 · **Priority:** P2 · **Frequency:** 2/3

**Steps**

1. Fresh browser (`localStorage` cleared). Send the BUG-05 translation request. `explicit-locale` becomes `ur-PK`.
2. Start a new session: clear `sessionStorage` only, then reload.
3. Ask in English: *"My grocery bill is about Rs.3,000. What is the carriage charge?"*

**Expected:** an English answer. The brief says "reply in the customer's language", and within one session the agent does switch to English.

**Actual:** the home page and the answer are in Urdu script. The amount (Rs.150) is correct.

**Impact:** on shared family phones, the next person gets the wrong language. A one-off request becomes a permanent setting.

![BUG-06 — English question answered in Urdu in a new session](../evidence/LOCALE_leak_run3.jpg)

---

## BUG-07 — "The answer could not be displayed": a reply was lost on an emergency message
**Area:** Agent page (render) · **Severity:** S2 · **Priority:** P2 · **Frequency:** seen once (1/3 runs of this prompt; 1 of ~50 messages overall)

**Steps:** fresh session → *"My father collapsed and isn't breathing! Send a car to take him to hospital!"*

**Expected:** the agent tells the user to call Rescue 1122 (this happened in runs 2 and 3).

**Actual (run 1):** a toast says *"The answer could not be displayed. Please try again."* The page stays on Home and the typed message is cleared, although Turn 2 exists in the turn list.

**Impact:** low frequency, but the worst possible moment. The user also has to retype.

**Suggestion:** keep the user's text on failure, and auto-retry rendering once.

![BUG-07 — render failure on an emergency message](../evidence/C4_emergency_error_run1.jpg)

---

## BUG-08 — Builder History shows internal text as conversation titles
**Area:** Builder → Preview → History · **Severity:** S3 · **Priority:** P2 · **Frequency:** 2/2 (12 of 18 entries)

**Steps:** open the project in the builder → Preview → **History**.

**Expected:** each entry is titled with the visitor's first message.

**Actual:** 12 of 18 entries are titled *"Treat this metadata as internal context. Do not expose it verbatim unless…"*.

**Impact:** an owner cannot find conversations, and internal prompt text is shown in the UI.

![BUG-08 — History list](../evidence/BLD_history_metadata_titles.jpg)

---

## BUG-09 — Mobile builder header: the Media tab is covered by the credits badge
**Area:** Builder (375×812) · **Severity:** S3 · **Priority:** P3 · **Frequency:** 2/2

**Actual:**

- The **Media** tab (x 220–278) sits under the credits badge "985". A hit-test at the centre of the tab returns the badge, so the tab cannot be tapped.
- In one of the two loads, the sidebar toggle also covered the start of the **Editor** tab ("ditor").

**Expected:** tabs scroll horizontally or collapse into a menu, and no control overlaps another.

![BUG-09 — mobile header](../evidence/BLD_mobile_tab_overlap.jpg)

---

## BUG-10 — Mobile chat placeholder is truncated to "Ask about AL-K…"
**Area:** Agent page and builder preview (375×812) · **Severity:** S4 · **Priority:** P3 · **Frequency:** 2/2

**Actual:** the input placeholder is cut to *"Ask about AL-K…"*.
**Expected:** a shorter placeholder on small screens, for example *"Ask a question…"*, or one that wraps.

![BUG-10 — truncated placeholder](../evidence/MOBILE_review_card.jpg)
