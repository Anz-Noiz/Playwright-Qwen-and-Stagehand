// helpers.ts

import dotenv from "dotenv";
dotenv.config({ path: "./.env" });

let StagehandCtor: any = null;

async function getStagehandCtor() {
  if (!StagehandCtor) {
    const mod = await import("@browserbasehq/stagehand");
    StagehandCtor = mod.Stagehand || mod.default || mod;
  }
  return StagehandCtor;
}

export async function createStagehand(): Promise<any> {
  const Stagehand = await getStagehandCtor();

  const ollamaUrl = process.env.OLLAMA_API_URL || "http://localhost:11434";

  const stagehand = new Stagehand({
    env: "LOCAL",

    // 👇 USANDO QWEN CON OLLAMA
    model: "ollama/qwen2.5",

    ollamaServerUrl: ollamaUrl,

    headless: true,
    verbose: 1
  });

  const initPromise = stagehand.init();

  const timeoutPromise = new Promise((_, reject) =>
    setTimeout(() => reject(new Error("Stagehand init timeout (30s)")), 30000)
  );

  try {
    await Promise.race([initPromise, timeoutPromise]);
  } catch (err: any) {
    if (stagehand?.browser) {
      await stagehand.browser.close();
    }

    throw new Error(`Stagehand initialization failed: ${err?.message || err}`);
  }

  // asegurar page
  if (!stagehand.page) {
    const pages = stagehand.context?.pages?.() || [];
    if (pages.length > 0) {
      stagehand.page = pages[0];
    }
  }

  if (!stagehand.page) {
    throw new Error("Stagehand page was not created");
  }

  return stagehand;
}

export async function withStagehand(fn: (sh: any) => Promise<void>) {
  const sh = await createStagehand();

  try {
    await fn(sh);
  } finally {
    try {
      if (sh?.context) {
        await sh.context.close();
      }

      if (sh?.browser) {
        await sh.browser.close();
      }
    } catch (err: any) {
      console.error("Stagehand cleanup error:", err?.message || err);
    }
  }
}

export async function actWithTimeout(
  stagehand: any,
  instruction: string,
  timeout = 60000
) {
  const actPromise = stagehand.act(instruction);

  const timeoutPromise = new Promise((_, reject) =>
    setTimeout(
      () => reject(new Error(`Stagehand action timeout: ${instruction}`)),
      timeout
    )
  );

  try {
    return await Promise.race([actPromise, timeoutPromise]);
  } catch (err: any) {
    console.error("Action failed:", instruction);
    console.error(err?.message || err);
    throw err;
  }
}

export async function loginWith(
  stagehand: any,
  email: string,
  password: string
) {
  const page = stagehand.page;

  await page.goto("http://localhost:3001/login", {
    waitUntil: "domcontentloaded",
  });

  await actWithTimeout(
    stagehand,
    `find the email input and type "${email}"`,
    45000
  );

  await actWithTimeout(
    stagehand,
    `find the password input and type "${password}"`,
    45000
  );

  await actWithTimeout(
    stagehand,
    `click the login button`,
    45000
  );

  try {
    await page.waitForLoadState("networkidle", { timeout: 15000 });
  } catch {
    console.warn("networkidle timeout, using domcontentloaded fallback");
    await page.waitForLoadState("domcontentloaded");
  }
}

