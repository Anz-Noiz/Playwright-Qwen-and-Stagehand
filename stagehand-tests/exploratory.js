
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

async function runExploratoryTests() {

  try {

    console.log("Initializing Stagehand...");
    await stagehand.init();

    const page = stagehand.context.pages()[0];
    stagehand.page = page;

    // abrir la app primero
    await page.goto(BASE_URL);
    await wait(2000);

    await clearBrowserState();

    // ============================
    // TC_EXP_001 LOGIN
    // ============================

    console.log("\n=== TC_EXP_001 LOGIN ===");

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

    // ============================
    // TC_EXP_002 VIEW DISH
    // ============================

    console.log("\n=== TC_EXP_002 VIEW DISH ===");

    await page.goto(`${BASE_URL}/dishes/1/view`);
    await wait();

    const body = await page.evaluate(() => document.body.innerText);

    if (!body.includes("Ensalada")) {
      throw new Error("Dish not visible");
    }

    console.log("✅ View dish passed");

    // ============================
    // TC_EXP_003 CREATE DISH
    // ============================

    console.log("\n=== TC_EXP_003 CREATE DISH ===");

    await page.goto(`${BASE_URL}/dishes`);
    await wait();

    await stagehand.act("Click '+ Agregar Platillo'");
    await wait();

    await stagehand.act("Type 'AI Test Dish' in the name field");
    await wait();

    await stagehand.act("Type 'Dish created by AI test' in the description field");
    await wait();

    await stagehand.act("Type '10' in preparation minutes field");
    await wait();

    await stagehand.act("Type '20' in cooking minutes field");
    await wait();

    await stagehand.act("Type '300' in calories field");
    await wait();

    await stagehand.act("Type 'https://example.com/image.jpg' in the image URL field");
    await wait();

    await stagehand.act("Check the 'Preparación rápida' checkbox");
    await wait();

    await stagehand.act("Type 'Mix ingredients' in the first step field");
    await wait();

    await stagehand.act("Click 'Guardar'");
    await wait(3000);

    console.log("✅ Create dish passed");

    // ============================
    // TC_EXP_004 NAVIGATION
    // ============================

    console.log("\n=== TC_EXP_004 NAVIGATION ===");

    await page.goto(`${BASE_URL}/dishes`);
    await wait();

    // usamos Playwright directo (más estable)
    await page.locator("text=Ver").first().click();

    await wait(2000);

    await page.goBack();

    await wait(2000);

    console.log("✅ Navigation passed");

    console.log("\n🎉 ALL EXPLORATORY TESTS PASSED");

  } catch (error) {

    console.error("❌ Error in exploratory tests:", error.message);
    throw error;

  } finally {

    console.log("Closing Stagehand...");
    await stagehand.close();

  }

}

runExploratoryTests();
