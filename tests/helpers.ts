// helpers.ts

// We avoid importing Stagehand at the top level because it is an ESM package
// and Playwright runs in a CommonJS environment. We dynamically import it.

let StagehandCtor: any = null;

// Lazy loader for Stagehand
async function getStagehandCtor() {
  if (!StagehandCtor) {
    const module = await import('@browserbasehq/stagehand');
    StagehandCtor = module.Stagehand || module.default || module;
  }
  return StagehandCtor;
}

/**
 * Creates and initializes a Stagehand instance
 */
export async function createStagehand(): Promise<any> {
  const Stagehand = await getStagehandCtor();

  const stagehand = new Stagehand({
    env: "LOCAL",
    verbose: 1,
    headless: false,
    logger: (msg: any) => console.log(msg)
  });

  await stagehand.init();

  if (!stagehand.page) {
    throw new Error("Stagehand failed to initialize page");
  }

  return stagehand;
}

/**
 * Utility wrapper so tests don't leave browsers open
 */
export async function withStagehand(fn: (sh: any) => Promise<void>) {
  const sh = await createStagehand();

  try {
    await fn(sh);
  } finally {
    if (sh?.browser) {
      await sh.browser.close();
    }
  }
}

/**
 * Login helper using AI actions
 */
export async function loginWith(stagehand: any, email: string, password: string) {

  const page = stagehand.page;

  await page.goto("http://localhost:3000/login");

  await stagehand.act(`type "${email}" in the email field`);
  await stagehand.act(`type "${password}" in the password field`);

  await stagehand.act("click the login button");

  await page.waitForLoadState("networkidle");
}

/**
 * Get current URL
 */
export async function currentUrl(stagehand: any): Promise<string> {
  return stagehand.page.url();
}