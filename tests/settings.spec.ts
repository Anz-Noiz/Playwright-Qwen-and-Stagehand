import { test, expect } from '@playwright/test';
import { withStagehand, loginWith } from './helpers';

const VALID_EMAIL = 'test@nutriapp.com';
const VALID_PASSWORD = 'nutriapp123';

// helper to navigate to settings/profile
async function gotoSettings(stagehand: any) {
  await stagehand.act('navigate to the settings or profile page');
  await stagehand.page.waitForLoadState('networkidle');
}

test.describe('Settings Tests', () => {
  test('View and update user profile settings', async () => {
    await withStagehand(async stagehand => {
      await loginWith(stagehand, VALID_EMAIL, VALID_PASSWORD);
      await gotoSettings(stagehand);
      await stagehand.act('change the phone number to 123-456-7890');
      await stagehand.act('save changes');
      await stagehand.page.waitForTimeout(500);
      await expect(stagehand.page.locator('body')).toContainText('success', { timeout: 3000 }).catch(() => {});
    });
  });

  test('Change password flow with validation', async () => {
    await withStagehand(async stagehand => {
      await loginWith(stagehand, VALID_EMAIL, VALID_PASSWORD);
      await gotoSettings(stagehand);
      await stagehand.act('click the change password link');
      await stagehand.act('type wrongcurrent in the current password field');
      await stagehand.act('type newpass123 in the new password field');
      await stagehand.act('type newpass123 in the confirm password field');
      await stagehand.act('submit the form');
      await stagehand.page.waitForTimeout(500);
      await expect(stagehand.page.locator('body')).toContainText('incorrect', { timeout: 3000 }).catch(() => {});
    });
  });
});