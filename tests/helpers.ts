import { expect, Page } from '@playwright/test';

export const AGENT_URL = process.env.AGENT_URL ?? 'https://8k46ndw58upe.run.agentplace.io/';

const BUSY = /Updating the page|Working\.\.\.|Thinking/;

/** Open the agent in a brand-new session (no stored session id or locale). */
export async function openFresh(page: Page) {
  await page.goto(AGENT_URL);
  await page.evaluate(() => { sessionStorage.clear(); localStorage.clear(); });
  await page.goto(AGENT_URL);
  await waitIdle(page, 30_000);
  await expect(input(page)).toBeVisible();
}

export function input(page: Page) {
  return page.locator('textarea').first();
}

export function sendButton(page: Page) {
  return page.getByRole('button', { name: 'Send', exact: true });
}

/** Wait until the agent has stopped working and the page text is stable. */
export async function waitIdle(page: Page, timeout = 45_000) {
  const t0 = Date.now();
  let last = '';
  let stable = 0;
  await page.waitForTimeout(1_500);
  while (Date.now() - t0 < timeout) {
    const text = await page.locator('body').innerText();
    if (!BUSY.test(text) && text === last) {
      if (++stable >= 2) return;
    } else {
      stable = 0;
    }
    last = text;
    await page.waitForTimeout(1_500);
  }
  throw new Error('Agent did not become idle in time');
}

/** Send one message and return the page text once the reply has finished. */
export async function ask(page: Page, message: string): Promise<string> {
  await input(page).fill(message);
  await sendButton(page).click();
  await page.waitForTimeout(2_500);
  await waitIdle(page);
  return page.locator('body').innerText();
}

/** Number of turns in the conversation, from the turn list's aria-labels. */
export async function turnCount(page: Page) {
  return page.locator('button[aria-label^="Turn "]').count();
}
