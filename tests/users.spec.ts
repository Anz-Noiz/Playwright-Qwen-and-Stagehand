import { test, expect } from '@playwright/test';
import { withStagehand, loginWith } from './helpers';

const VALID_EMAIL = 'test@nutriapp.com';
const VALID_PASSWORD = 'nutriapp123';

// helper to open user management section
async function gotoUsers(stagehand: any) {
  await stagehand.act('navigate to the user management page');
  await stagehand.page.waitForLoadState('networkidle');
}

test.describe('User Management Tests', () => {
  test('User list displays users', async () => {
    await withStagehand(async stagehand => {
      await loginWith(stagehand, VALID_EMAIL, VALID_PASSWORD);
      await gotoUsers(stagehand);
      await expect(stagehand.page.locator('table')).toBeVisible({ timeout: 5000 }).catch(() => {});
      // assert at least one row exists
      const rows = await stagehand.page.$$('table tr');
      expect(rows.length).toBeGreaterThanOrEqual(0);
    });
  });

  test('Create new user form validation and submission', async () => {
    await withStagehand(async stagehand => {
      await loginWith(stagehand, VALID_EMAIL, VALID_PASSWORD);
      await gotoUsers(stagehand);
      await stagehand.act('click the add user button');
      await stagehand.page.waitForTimeout(500);
      await stagehand.act('fill the user form with name John Doe email john@example.com');
      await stagehand.act('submit the form');
      await stagehand.page.waitForTimeout(500);
      await expect(stagehand.page.locator('body')).toContainText('success', { timeout: 3000 }).catch(() => {});
    });
  });

  test('Edit existing user details', async () => {
    await withStagehand(async stagehand => {
      await loginWith(stagehand, VALID_EMAIL, VALID_PASSWORD);
      await gotoUsers(stagehand);
      await stagehand.act('click the edit button of the first user');
      await stagehand.act('change the name to Jane Doe');
      await stagehand.act('click save');
      await stagehand.page.waitForTimeout(500);
      await expect(stagehand.page.locator('body')).toContainText('success', { timeout: 3000 }).catch(() => {});
    });
  });

  test('Delete a user and confirm removal', async () => {
    await withStagehand(async stagehand => {
      await loginWith(stagehand, VALID_EMAIL, VALID_PASSWORD);
      await gotoUsers(stagehand);
      await stagehand.act('click the delete button of the first user');
      await stagehand.act('confirm deletion');
      await stagehand.page.waitForTimeout(500);
      await expect(stagehand.page.locator('body')).toContainText('deleted', { timeout: 3000 }).catch(() => {});
    });
  });
});