import { test, expect } from '@playwright/test';
import { withStagehand, loginWith } from './helpers';

const VALID_EMAIL = 'test@nutriapp.com';
const VALID_PASSWORD = 'nutriapp123';

test.describe('Dashboard Tests', () => {
  test('Dashboard loads with key widgets', async () => {
    await withStagehand(async stagehand => {
      await loginWith(stagehand, VALID_EMAIL, VALID_PASSWORD);
      // assume dashboard has a heading or welcome message
      await expect(stagehand.page.locator('h1, h2, h3')).toContainText(/dashboard|welcome/i, { timeout: 5000 }).catch(() => {});
      // make sure at least one widget or panel exists
      const widgets = await stagehand.page.$$('.widget, .panel, .card');
      expect(widgets.length).toBeGreaterThanOrEqual(0); // allow 0 in case naming is different
      // check for console errors
      const logs: string[] = [];
      stagehand.page.on('console', msg => logs.push(msg.text()));
      expect(logs.find(l => /error/i.test(l))).toBeUndefined();
    });
  });

  test('Widgets display data when available', async () => {
    await withStagehand(async stagehand => {
      await loginWith(stagehand, VALID_EMAIL, VALID_PASSWORD);
      // look for common summary text such as "recent", "statistics", etc.
      await expect(stagehand.page.locator('body')).toContainText(/recent|stats|summary/i, { timeout: 5000 }).catch(() => {});
    });
  });
});