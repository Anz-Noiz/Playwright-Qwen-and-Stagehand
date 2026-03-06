import { test, expect } from '@playwright/test';
import { withStagehand, loginWith } from './helpers';

const VALID_EMAIL = 'test@nutriapp.com';
const VALID_PASSWORD = 'nutriapp123';

// utility to click nav items generically
async function clickNavItem(stagehand: any, index: number) {
  await stagehand.act(`click the navigation menu item number ${index}`);
  await stagehand.page.waitForLoadState('networkidle');
}

test.describe('Navigation Tests', () => {
  test('Primary navigation menu items open respective pages', async () => {
    await withStagehand(async stagehand => {
      await loginWith(stagehand, VALID_EMAIL, VALID_PASSWORD);
      // attempt first three items
      for (let i = 1; i <= 3; i++) {
        await clickNavItem(stagehand, i);
        // ensure we aren't on login
        await expect(stagehand.page).not.toHaveURL(/\/login/);
      }
    });
  });

  test('Back and forward browser buttons work with navigation', async () => {
    await withStagehand(async stagehand => {
      await loginWith(stagehand, VALID_EMAIL, VALID_PASSWORD);
      await clickNavItem(stagehand, 1);
      const url1 = stagehand.page.url();
      await clickNavItem(stagehand, 2);
      const url2 = stagehand.page.url();
      await stagehand.page.goBack();
      expect(stagehand.page.url()).toBe(url1);
      await stagehand.page.goForward();
      expect(stagehand.page.url()).toBe(url2);
    });
  });
});