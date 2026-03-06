import { test, expect } from '@playwright/test';
import { createStagehand, loginWith } from './helpers';

// we treat the Stagehand instance as an any type when we need to access the underlying Playwright page


// credentials used throughout the suite
const VALID_EMAIL = 'test@nutriapp.com';
const VALID_PASSWORD = 'nutriapp123';

// helper to assert login failure message (generic)
async function expectLoginError(stagehand: any, messageFragment: string) {
  // wait briefly for error to appear
  await stagehand.page.waitForTimeout(500);
  const body = await stagehand.page.content();
  expect(body.toLowerCase()).toContain(messageFragment.toLowerCase());
}

// wrapper that creates a Stagehand instance, passes it to the callback, and
// always closes the browser when the block completes.
async function withStagehand(fn: (sh: any) => Promise<void>) {
  const sh: any = await createStagehand();
  try {
    await fn(sh);
  } finally {
    if (sh && sh.browser) {
      await sh.browser.close();
    }
  }
}

// group login-related tests
test.describe('Login page validations and flows', () => {
  test('TC_LOGIN_001 - successful login with valid credentials', async () => {
    await withStagehand(async stagehand => {
      await loginWith(stagehand, VALID_EMAIL, VALID_PASSWORD);
      // after a successful login we expect to leave /login
      await expect(stagehand.page).not.toHaveURL(/\/login/);
      // optionally assert dashboard or welcome text
      await expect(stagehand.page.locator('body')).toContainText('dashboard', {timeout: 5000}).catch(() => {});
    });
  });

  test('TC_LOGIN_003 - login fails with invalid email', async () => {
    await withStagehand(async stagehand => {
      await stagehand.page.goto('/login');
      await stagehand.act('type invalid@example.com in the email field');
      await stagehand.act(`type ${VALID_PASSWORD} in the password field`);
      await stagehand.act('click the login button');
      await expectLoginError(stagehand, 'invalid');
      await expect(stagehand.page).toHaveURL(/\/login/);
    });
  });

  test('TC_LOGIN_004 - login fails with invalid password', async () => {
    await withStagehand(async stagehand => {
      await stagehand.page.goto('/login');
      await stagehand.act(`type ${VALID_EMAIL} in the email field`);
      await stagehand.act('type wrongpassword123 in the password field');
      await stagehand.act('click the login button');
      await expectLoginError(stagehand, 'invalid');
      await expect(stagehand.page).toHaveURL(/\/login/);
    });
  });

  test('TC_LOGIN_005 - login fails with empty email field', async () => {
    await withStagehand(async stagehand => {
      await stagehand.page.goto('/login');
      await stagehand.act(`type ${VALID_PASSWORD} in the password field`);
      await stagehand.act('click the login button');
      await expectLoginError(stagehand, 'email');
    });
  });

  test('TC_LOGIN_006 - login fails with empty password field', async () => {
    await withStagehand(async stagehand => {
      await stagehand.page.goto('/login');
      await stagehand.act(`type ${VALID_EMAIL} in the email field`);
      await stagehand.act('click the login button');
      await expectLoginError(stagehand, 'password');
    });
  });

  test('TC_LOGIN_008 - invalid email format (missing @)', async () => {
    await withStagehand(async stagehand => {
      await stagehand.page.goto('/login');
      await stagehand.act('type testnutriapp.com in the email field');
      await stagehand.act(`type ${VALID_PASSWORD} in the password field`);
      await stagehand.act('click the login button');
      await expectLoginError(stagehand, 'email');
    });
  });

  test('TC_LOGIN_011 - password field masks input', async () => {
    await withStagehand(async stagehand => {
      await stagehand.page.goto('/login');
      await stagehand.act('click the password field');
      await stagehand.act('type secretpass in the password field');
      // verify that the field has type="password"
      const typeAttr = await stagehand.page.getAttribute('input[type=password]', 'type');
      expect(typeAttr).toBe('password');
    });
  });
});
