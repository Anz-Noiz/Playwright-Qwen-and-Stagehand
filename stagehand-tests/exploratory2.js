import { Stagehand } from "@browserbasehq/stagehand";
import dotenv from "dotenv";
import stagehandConfig from "../stagehand.config.ts";

dotenv.config();

const BASE_URL = process.env.BASE_URL;
const LOGIN_EMAIL = process.env.LOGIN_EMAIL;
const LOGIN_PASSWORD = process.env.LOGIN_PASSWORD;

console.log("Base URL:", BASE_URL);

const stagehand = new Stagehand(stagehandConfig);

async function wait(ms = 1500) {
  await stagehand.page.waitForTimeout(ms);
}

async function clearBrowserState() {
  try {
    await stagehand.context.clearCookies();
    await stagehand.page.evaluate(() => {
      try {
        localStorage.clear();
        sessionStorage.clear();
      } catch (e) {}
    });
  } catch (e) {
    console.log("Storage clear skipped");
  }
}

async function runExploratory2() {
  try {
    console.log("Initializing Stagehand...");
    await stagehand.init();

    const page = stagehand.context.pages()[0];
    stagehand.page = page;

    // Start on the base page
    await page.goto(BASE_URL);
    await wait(2000);

    await clearBrowserState();

    // ------------------------
    // TC2_001 - Login
    // ------------------------
    console.log("\n=== TC2_001 - Login ===");

    await stagehand.act("Click on 'Go to Login'");
    await wait();

    await stagehand.act(`Type '${LOGIN_EMAIL}' in the email field`);
    await wait();

    await stagehand.act(`Type '${LOGIN_PASSWORD}' in the password field`);
    await wait();

    await stagehand.act("Click the 'Iniciar sesión' button");
    await wait(3000);

    const loginUrl = page.url();
    if (!loginUrl.includes("dishes")) {
      throw new Error("Login failed");
    }

    console.log("✅ Login passed");

    // ------------------------
    // TC2_002 - Edit a product (must be on /dishes)
    // ------------------------
    console.log("\n=== TC2_002 - Edit product ===");

    await page.goto(`${BASE_URL}/dishes`);
    await wait(1500);

    // Click the first "Editar" button if exists
    const editButton = page.locator("text=Editar").first();
    if (await editButton.count()) {
      await editButton.click();
      await wait(1500);

      // Attempt to modify name and cancel
      await stagehand.act("Type 'Edited by AI' in the name field").catch(() => {});
      await wait(500);
      await stagehand.act("Click the cancel button").catch(() => {});
      await wait(1500);

      console.log("✅ Edit product flow exercised");
    } else {
      console.log("⚠️ No 'Editar' button found; skipping edit flow");
    }

    // ------------------------
    // TC2_003 - Delete a product (must be on /dishes)
    // ------------------------
    console.log("\n=== TC2_003 - Delete product ===");

    await page.goto(`${BASE_URL}/dishes`);
    await wait(1500);

    const deleteButton = page.locator("text=Eliminar").first();
    if (await deleteButton.count()) {
      await deleteButton.click();
      await wait(1500);

      // Confirm if a confirmation dialog appears
      const confirmButton = page.locator("text=Confirmar, text=Yes, text=Delete").first();
      if (await confirmButton.count()) {
        await confirmButton.click();
        await wait(1500);
      }

      console.log("✅ Delete product flow exercised");
    } else {
      console.log("⚠️ No 'Eliminar' button found; skipping delete flow");
    }

    // ------------------------
    // TC2_004 - Logout
    // ------------------------
    console.log("\n=== TC2_004 - Logout exploration ===");

    await stagehand.act("Click the logout button").catch(() => {});
    await wait(2000);

    const afterLogoutUrl = page.url();
    console.log("Post-logout URL:", afterLogoutUrl);

    if (!afterLogoutUrl.includes("/login")) {
      console.warn("Logout did not navigate to /login; current URL:", afterLogoutUrl);
    }

    console.log("\n🎉 Exploratory2 script completed");
  } catch (error) {
    console.error("Exploratory2 script failed:", error);
    throw error;
  } finally {
    console.log("Closing Stagehand...");
    await stagehand.close();
  }
}

runExploratory2();
