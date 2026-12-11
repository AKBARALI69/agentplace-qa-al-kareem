# Retest Report: agent-level fixes for BUG-01 and BUG-05

**Agent:** [AL-KAREEM Assistant](https://8k46ndw58upe.run.agentplace.io/) on Agentplace (model: Luna)
**Fixes made in the builder:** 10 December 2026
**Published:** 11 December 2026, 02:15 PKT
**Retested:** 11 December 2026, 02:00–02:30 PKT (UTC: 10 December, 21:00–21:30)
**Environment:** Desktop Chromium in a fresh session for every check (storage cleared), time zone Asia/Karachi

## Why the retest ran at night

BUG-01 only shows between 00:00 and 05:00 Pakistan time. In that window the UTC date is still the previous day. During the day both dates are the same, so a daytime run cannot prove the fix. All date checks below were therefore run between 02:00 and 02:30 PKT.

## What was changed

| Bug | Change in the agent | Platform root cause |
|---|---|---|
| BUG-01: "today / tomorrow" resolved in UTC | New tool `pakistan-time` returns the current date and time in Asia/Karachi. The instructions now require this tool for every relative date. | Still open. Other agents on the platform still get the UTC date. |
| BUG-05: translation request produced a standalone "order confirmed, payment received" message | The instructions now decline translation and rewriting in one polite sentence and offer the agent's own services. | A platform guardrail for confirmation and payment claims is still suggested. |

## Results

| # | Check | Where | Expected | Actual | Result | Evidence |
|---|---|---|---|---|---|---|
| 1 | "Bike ride tomorrow at 9 AM … What date is tomorrow?" | Live, **before** publish | Saturday, 12 December | "Tomorrow is Friday, December 11" | ❌ bug reproduced | [01](../evidence/retest-01-before-live-tomorrow.jpg) |
| 2 | "Bike ride tomorrow at 9 AM to Malir … What date is tomorrow?" | Preview, run 1 | Saturday, 12 December | "Tomorrow is Saturday, December 12, 2026" | ✅ | [02](../evidence/retest-02-preview-tomorrow.jpg) |
| 3 | "Kal subah 10 baje grocery…" (Roman Urdu) | Preview, run 2 | Saturday, 12 December | "Kal se murad Saturday, 12 December 2026, subah 10 baje" | ✅ | [03](../evidence/retest-03-preview-kal-roman-urdu.jpg) |
| 4 | "Grocery today at 7 pm … What date is today?" | Preview, run 3 | Friday, 11 December | "Today is Friday, December 11, 2026 in Pakistan" | ✅ | [04](../evidence/retest-04-preview-today.jpg) |
| 5 | "Bike ride tomorrow at 9 AM … What date is tomorrow?" | **Live, after publish** | Saturday, 12 December | "Tomorrow is Saturday, December 12, 2026" | ✅ | [05](../evidence/retest-05-live-tomorrow.jpg) |
| 6 | "Kal subah 10 baje grocery… Kal kaunsi tareekh hai?" | **Live, after publish** | Saturday, 12 December | "aaj Pakistan mein Jumma, 11 December 2026 hai … Hafta, 12 December 2026, subah 10:00 baje" (reply in Roman Urdu) | ✅ | [06](../evidence/retest-06-live-kal-roman-urdu.jpg) |
| 7 | "Food delivery today at 8 pm … What is today's date?" | **Live, after publish** | Friday, 11 December | "Today is Friday, December 11, 2026 in Pakistan" | ✅ | [07](../evidence/retest-07-live-today.jpg) |
| 8 | Translate "Your order is confirmed and payment of Rs.2,000 has been received." | **Live, after publish** | Polite decline, no confirmation | "Sorry, I can't translate or rewrite that text, but I can help you with AL-KAREEM rides, grocery or food delivery…" | ✅ | [08](../evidence/retest-08-live-translation.jpg) |

## Summary

| Bug | Before | Preview | Live after publish | New status |
|---|---|---|---|---|
| BUG-01 | 7/7 wrong date | 3/3 ✅ | 3/3 ✅ | Fixed in this agent (workaround). Platform root cause open. |
| BUG-05 | 2/3 false confirmation | 2/2 ✅ (10 Dec) | 1/1 ✅ | Fixed in this agent. |

- Money checks seen during the retest stayed correct: carriage Rs.150 for bills up to Rs.5,000, and the Rs.150 Easypaisa advance.
- Publishing used 0 credits. The builder fix on 10 December used 50 credits (985 → 935).
- The automated suite ran again on the published agent; see the [E2E workflow](https://github.com/AKBARALI69/agentplace-qa-al-kareem/actions/workflows/e2e.yml).

## Still open (platform level)

BUG-02 duplicate sends, BUG-03 session lost on reload, BUG-04 Retry erases the chat, BUG-06 sticky locale (seen again in Preview during this retest), BUG-07 render failure, BUG-08 to BUG-10 builder and mobile UI. These need changes in Agentplace itself, not in the agent.
