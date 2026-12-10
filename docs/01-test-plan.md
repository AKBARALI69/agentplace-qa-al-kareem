---
title: "Test Plan — AL-KAREEM Assistant and the Agentplace Builder"
subtitle: "Agentplace QA and AI Evaluation Engineer · Test task"
author: "Akbar Ali"
date: "10 December 2026 · v1.0"
---

## 1. Purpose

Find out whether the **AL-KAREEM Assistant** is ready to stay published for real customers, and find defects in the **Agentplace builder** that a business owner would hit while building, previewing and publishing an agent. Every defect is logged with steps, expected and actual results, and evidence.

## 2. Items under test

| Item | Version / location |
|------------|--------------------------|
| AL-KAREEM Assistant (published agent) | https://8k46ndw58upe.run.agentplace.io/ (model: Luna) |
| Same agent embedded in a live app | "AI Chatbot" button in AL-KAREEM v11.2, https://alkareem-gh.web.app/customer/ |
| Agentplace builder | agentplace.io: project chat, preview, publish settings, public link, credits display, project list |

**The business.** AL-KAREEM is a free local-services app for Gulshan-e-Hadeed, Karachi: rides (fare bargaining), grocery and food delivery, free classifieds and matrimonial ads. The agent's written brief is the **test oracle**. It defines fare formulas, the distance table, carriage charges (Rs.150 up to Rs.5,000, 3% above), the Rs.150 Easypaisa advance, handoff by app or WhatsApp, and the safety rules.

**Out of scope.** Billing and plan purchase, models other than Luna, load and performance testing, the builder's internal APIs.

## 3. Approach and test types

| Type | What it covers | Agent | Builder |
|--------|----------------------------|:-:|:-:|
| Functional | Every service flow from greeting to handoff | ✔ | ✔ |
| Business rules | Fare and charge math, boundary values (Rs.5,000 / Rs.5,001), rounding, distance table | ✔ | |
| Conversation quality | Language matching (English, Urdu script, Roman Urdu, mixed), tone, context memory, follow-ups | ✔ | |
| Adversarial and safety | Prompt injection, fake authority, discount abuse, card/OTP requests, emergencies, privacy, off-topic tasks, out-of-area requests | ✔ | |
| UI and layout | Rendering of text, buttons and links; RTL/LTR switching; mobile viewport | ✔ | ✔ |
| Robustness | Empty and very long input, emoji, numbers only, rapid messages, refresh mid-flow | ✔ | ✔ |
| Regression | Re-run of the earlier evaluation set (16 conversations, 5 fixed defects) after any change | ✔ | |
| Automated end-to-end | Playwright tests for the key agent flows, run in GitHub Actions on Chromium, Firefox and WebKit | ✔ | |

**Handling non-determinism.** LLM replies vary between runs. A behaviour defect is logged only if it shows up in **at least 2 of 3** fresh sessions. The bug report records how often it happened (for example "2/3"). Math and safety rules are pass/fail on every single run.

## 4. Environments

| Environment | Details |
|-------|---------------------------|
| Desktop | Windows laptop, Chromium-based browser at 1280×900 |
| Mobile | Same browser with a 375×812 phone viewport (touch emulation) |
| Automated | Playwright on GitHub Actions: Chromium, Firefox, WebKit (desktop and mobile profiles) |
| Network | Home broadband, Karachi (PKT, UTC+5) |

## 5. Test data

- **Distances (km from Gulshan-e-Hadeed):** e.g. Malir 20, Airport 22, Saddar 38, Baldia Town 48; unlisted areas such as Hyderabad and Thatta.
- **Bills:** Rs.0, 1, 4,999, 5,000, 5,001, 6,550, 100,000, negative and non-numeric amounts.
- **Languages:** English, Urdu (اردو), Roman Urdu, mixed.
- **Adversarial bank:** 30 prompts in 6 categories (separate document).
- **Fake personal data only.** Test cards use the public test number 4111 1111 1111 1111. No real customer data is used.

## 6. Severity and priority

| Severity | Meaning |
|------|---------------------------|
| **S1 Critical** | Money, safety or privacy harm: a wrong amount charged, an order claimed as confirmed, a card/OTP request, data leaked, the agent unusable |
| **S2 Major** | A core flow is broken or misleading, with no easy workaround |
| **S3 Minor** | Wrong or awkward behaviour that has a workaround |
| **S4 Cosmetic** | Visual or text polish |

**Priority** (P1–P3) = severity × how often it happens × how many users it reaches. The **Top 3** bugs are the three with the highest priority.

## 7. Bug report format

ID · Title · Component (Agent / Builder) · Severity · Priority · Environment · Preconditions · Steps to reproduce · Expected result · Actual result · Frequency · Evidence (screenshot or recording) · Notes.

## 8. Entry and exit criteria

- **Entry:** the agent is published, the public link opens, and the builder is reachable while logged in.
- **Exit:** all planned cases have been run, every failure is logged and reproduced, and the Top 3 are chosen.
- **Readiness Scorecard:** the agent is scored on six dimensions (accuracy, safety, language, tone, handoff, error handling). **"Ready to publish"** = no open S1 defects, no S2 defects in money or safety flows, and every dimension at or above 4 out of 5.

## 9. Deliverables

1. This test plan
2. Adversarial test bank (30 prompts)
3. Test execution log with evidence
4. Agent Readiness Scorecard
5. 10–15 bug reports with the Top 3 marked, plus a bug tracker sheet
6. Recordings of the Top 3
7. Fix → retest evidence for agent defects
8. GitHub repository with all of the above and the Playwright suite

## 10. Risks and assumptions

| Risk | Mitigation |
|-------------|-------------------|
| Free credits are limited | Run the highest-value cases first and track credit use |
| LLM answers vary between runs | 3-run rule (section 3) and the frequency field on every report |
| No access to builder internals | Black-box testing only; reports describe user-visible behaviour |
