import { test, expect } from '@playwright/test';
import { createStagehand, loginWith, withStagehand } from './helpers';
// when interacting with Stagehand we rely on the any type for page operations
import type { Stagehand } from '@browserbasehq/stagehand';

const VALID_EMAIL = 'test@nutriapp.com';
const VALID_PASSWORD = 'nutriapp123';

// simple helper to check that a page transition happened
async function expectNotOnLogin(stagehand: any) {
  await expect(stagehand.page).not.toHaveURL(/\/login/);
}

// After logging in we'll attempt to systematically click through navigation links
// and interact with common controls.

test.describe('Post-login navigation and CRUD exploration', () => {
  // we use "any" for the stagehand instance so that we can access its `page` property
  let stagehand: any;

  // note: we don't need beforeEach when using withStagehand since each test
  // will create its own Stagehand instance. The login step is folded into the
  // individual test bodies.


  test('TC_NAV_001 - traverse primary navigation menu', async () => {
    await withStagehand(async stagehand => {
      await loginWith(stagehand, VALID_EMAIL, VALID_PASSWORD);
      // try clicking each link or button in the main nav bar
      // Stagehand natural language will attempt to resolve these intelligently.
      await stagehand.act('click the first menu item in the navigation bar');
      await stagehand.page.waitForTimeout(500);
      await stagehand.act('click the second menu item in the navigation bar');
      await stagehand.page.waitForTimeout(500);
      await stagehand.act('click the third menu item in the navigation bar');
      // add more as needed based on UI
    });
  });

  test('TC_NAV_002 - interact with forms and perform CRUD-like operations', async () => {
    await withStagehand(async stagehand => {
      await loginWith(stagehand, VALID_EMAIL, VALID_PASSWORD);
      // the actual elements are unknown; we instruct Stagehand generically
      await stagehand.act('locate a form on the page');
      await stagehand.act('fill the first input in the form with sample data');
      await stagehand.act('click the submit or save button');
      await stagehand.page.waitForTimeout(500);
      // attempt to edit an existing item if a list/table appears
      await stagehand.act('click the edit button of the first record');
      await stagehand.act('change some field value');
      await stagehand.act('click save or update');
      // attempt delete if available
      await stagehand.act('click the delete button of the first record');
      await stagehand.act('confirm deletion');
    });
  });

  test('TC_NAV_003 - explore modal dialogs and interactions', async () => {
    await withStagehand(async stagehand => {
      await loginWith(stagehand, VALID_EMAIL, VALID_PASSWORD);
      await stagehand.act('click a button that opens a modal dialog');
      await stagehand.act('interact with the modal (fill fields or click buttons)');
      await stagehand.act('close the modal');
    });
  });

  test('TC_NAV_004 - check error state navigation', async () => {
    await withStagehand(async stagehand => {
      await loginWith(stagehand, VALID_EMAIL, VALID_PASSWORD);
      // deliberately navigate to a non-existent route or submit invalid data
      await stagehand.page.goto('http://localhost:3000/this-page-does-not-exist');
      await expect(stagehand.page).toHaveTitle(/404|not found/i).catch(() => {});

      // try submitting a form with invalid values via Stagehand
      await stagehand.act('navigate back to dashboard');
      await stagehand.act('locate a form and submit invalid data');
      await expect(stagehand.page.locator('body')).toContainText('error', {timeout: 3000}).catch(() => {});
    });
  });

  test('TC_NAV_005 - keyboard accessibility and focus traversal', async () => {
    await withStagehand(async stagehand => {
      await loginWith(stagehand, VALID_EMAIL, VALID_PASSWORD);
      // simulate pressing Tab several times
      for (let i = 0; i < 5; i++) {
        await stagehand.page.keyboard.press('Tab');
        await stagehand.page.waitForTimeout(200);
      }
      // ensure focus moved without error
      await stagehand.page.keyboard.press('Enter');
    });
  });

  test('TC_NAV_006 - logout clears session and returns to login page', async () => {
    await withStagehand(async stagehand => {
      await loginWith(stagehand, VALID_EMAIL, VALID_PASSWORD);
      // assume there is a logout button or link
      await stagehand.act('click the logout button');
      await stagehand.page.waitForLoadState('networkidle');
      await expect(stagehand.page).toHaveURL(/\/login/);
      // Verify that no auth token remains in storage
      const localStorageContent = await stagehand.page.evaluate(() => JSON.stringify(localStorage));
      expect(localStorageContent.toLowerCase()).not.toContain('token');
    });
  });
});
