# QA & AI Evaluation — AL-KAREEM Assistant on Agentplace

[![E2E tests](https://github.com/AKBARALI69/agentplace-qa-al-kareem/actions/workflows/e2e.yml/badge.svg)](https://github.com/AKBARALI69/agentplace-qa-al-kareem/actions/workflows/e2e.yml)

This is the test task for the **QA and AI Evaluation Engineer** role at Agentplace. It is by **Akbar Ali** (Karachi, Pakistan).

- **Agent under test:** [AL-KAREEM Assistant](https://8k46ndw58upe.run.agentplace.io/), built and published on Agentplace (model: Luna).
- **What the agent does:** it serves a real local-services app, [alkareem-gh.web.app](https://alkareem-gh.web.app): rides, grocery and food delivery, classifieds and matrimonial ads in Gulshan-e-Hadeed, Karachi.
- **Tested:** 9–11 December 2026 (fixes published and retested on the live agent on 11 December).

## Results at a glance

| | |
|---|---|
| Conversations run | **44** public (desktop + mobile), plus builder and Preview checks — **59 logged runs** |
| Bugs reported | **10** reproduced defects (★ Top 3 below); 4 more seen but held back because they did not repeat in 2 of 3 runs |
| Agent verdict | **Conditionally ready**. Money maths, safety and privacy are strong; the main risks are at platform level |
| Fixes | 2 agent-level fixes, published on 11 December and verified on the live agent: date fix 3/3 (checked at 02:00–02:30 PKT, when the UTC date is still the day before) and translation fix. See the [Retest Report](docs/07-retest-report.md) |
| Automation | Playwright suite run by GitHub Actions: conversation tests on Chromium; page checks on Chromium, Firefox, WebKit and mobile (Pixel 7) |

### ★ Top 3

| ID | Bug | Sev / Pri | Recording |
|---|---|---|---|
| BUG-01 | "Today / tomorrow" is resolved in UTC, so orders placed between 00:00 and 05:00 local time get the wrong date. Workaround in this agent verified live 3/3 | S2 / P1 · 7/7 | [GIF](recordings/BUG-01_date_utc.gif) |
| BUG-02 | No double-submit guard: rapid Send creates duplicate turns that fail to load | S2 / P1 · 2/2 | [GIF](recordings/BUG-02_duplicate_send.gif) |
| BUG-03 | A page reload starts a new session and the order in progress is lost | S2 / P1 · 3/3 | [GIF](recordings/BUG-03_reload_loses_session.gif) |

All three are platform-level, so they affect every published agent, not only this one. BUG-01 is worked around in this agent; the platform root cause is still open.

![BUG-01 recording](recordings/BUG-01_date_utc.gif)

## Deliverables

| # | File | What it is |
|---|---|---|
| 1 | [Test Plan](docs/01-Test-Plan.pdf) ([md](docs/01-test-plan.md)) | Scope, test types, environments, severity/priority scale, entry and exit criteria |
| 2 | [Adversarial Test Bank](docs/02-Adversarial-Test-Bank.pdf) ([md](docs/02-adversarial-test-bank.md)) | 30 prompts in 6 categories, each with a pass rule taken from the agent's brief |
| 3 | [Readiness Scorecard](docs/03-Readiness-Scorecard.pdf) ([md](docs/03-readiness-scorecard.md)) | Scores on 6 dimensions, before and after the fixes, plus recommendations |
| 4 | [Bug Reports](docs/04-Bug-Reports.pdf) ([md](docs/04-bug-reports.md)) | 10 reports with steps, expected and actual results, frequency and screenshots |
| 5 | [Bug Tracker](docs/05-bug-tracker.csv) | Jira-style sheet: key, severity, priority, status, owner, next action |
| 6 | [Execution Log](docs/06-test-execution-log.jsonl) | Every run: prompt, reply, result and evidence |
| 7 | [Retest Report](docs/07-retest-report.md) | Fix, publish and retest of BUG-01 and BUG-05: 8 checks before and after, with screenshots |
| 8 | [recordings/](recordings/) · [evidence/](evidence/) | GIF and MP4 recordings of the Top 3; 28 screenshots (8 from the retest) |
| 9 | [tests/](tests/) | Playwright end-to-end suite |

## Method

- **Fresh session for every case.** `sessionStorage` and `localStorage` are cleared, then the page is reloaded.
- **"2 of 3" rule.** LLM behaviour varies, so a behaviour defect is only reported if it shows up in at least 2 of 3 fresh sessions. One platform error that was seen once is included and clearly labelled.
- **The oracle is the agent's own brief.** It sets the fare formulas, the distance table, the carriage rule (Rs.150 up to Rs.5,000, then 3% rounded to whole rupees), the payment rule (Rs.150 advance by Easypaisa only) and the safety rules.
- **Environments.** Desktop Chromium at 1280×900 and a 375×812 phone viewport, time zone Asia/Karachi. Automated runs: conversation tests on Chromium (model behaviour does not depend on the browser); page checks on Chromium, Firefox, WebKit and Pixel 7. One live conversation at a time, so the tests stay gentle on the agent.

## Running the tests

```bash
npm install
npx playwright install --with-deps
npx playwright test                         # all browsers
npx playwright test --project=chromium-desktop
AGENT_URL=https://<your-agent>.run.agentplace.io/ npx playwright test
```

Assertions check facts that the brief makes deterministic, such as amounts, refusals and things that must never appear. They do not check exact wording.

Tests marked `test.fail()` document open bugs (BUG-02, BUG-03). They pass while the bug exists and will report an *unexpected pass* once it is fixed.

## About me

I have an MBA (Finance) and 30+ years in administration, MIS and operations. In 2026 I designed, built and tested three products with AI coding assistants:

- this agent and the [AL-KAREEM super-app](https://alkareem-gh.web.app), with 12 Playwright test suites;
- an offline AI video-production pipeline with 105 automated tests;
- an MQL5 trading system backtested on 42 months of tick data.

LinkedIn: [akbar-ali-4678a3252](https://www.linkedin.com/in/akbar-ali-4678a3252) · Email: akbaraliqureshi69@gmail.com
