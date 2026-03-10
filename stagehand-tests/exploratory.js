import { Stagehand } from "@browserbasehq/stagehand";
import dotenv from "dotenv";

dotenv.config();

const BASE_URL = process.env.BASE_URL;
const LOGIN_EMAIL = process.env.LOGIN_EMAIL;
const LOGIN_PASSWORD = process.env.LOGIN_PASSWORD;
const MODEL = process.env.STAGEHAND_MODEL;
const API_KEY = process.env.GOOGLE_GENERATIVE_AI_API_KEY;

console.log("Using model:", MODEL);
console.log("Base URL:", BASE_URL);

const stagehand = new Stagehand({
  env: "LOCAL",
  model: MODEL,
  apiKey: API_KEY,
  headless: false,
  verbose: 1
});

async function runExploratoryTests() {

  try {

    console.log("Initializing Stagehand...");
    await stagehand.init();

    stagehand.page = stagehand.context.pages()[0];

    async function ensureLoggedIn() {

      const url = stagehand.page.url();

      if (url.includes("/dishes")) {
        return;
      }

      if (!url.includes("/login")) {
        await stagehand.page.goto(`${BASE_URL}/login`);
      }

      console.log("Performing login...");

      await stagehand.act(`Type '${LOGIN_EMAIL}' in the email field`);
      await stagehand.act(`Type '${LOGIN_PASSWORD}' in the password field`);
      await stagehand.act("Click the 'Iniciar sesión' button");

      await stagehand.page.waitForTimeout(2000);

      await stagehand.page.waitForLoadState("networkidle").catch(() => {});

    }

    console.log("\n=== TC_EXP_001: Inicio de Sesión Exitoso ===");

    console.log("Navigating to home page...");
    await stagehand.page.goto(BASE_URL);

    console.log("Clicking 'Go to Login' link...");
    await stagehand.act("Click on the 'Go to Login' link");

    await ensureLoggedIn();

    const currentUrl = stagehand.page.url();

    console.log(`Current URL after login: ${currentUrl}`);

    if (!currentUrl.includes("/dishes")) {
      throw new Error(`Login failed - expected /dishes, got ${currentUrl}`);
    }

    console.log("Verifying dish suggestions are displayed...");

    const suggestionsText = await stagehand.page.evaluate(() => document.body.innerText || "");

    if (!suggestionsText.toLowerCase().includes("ensalada")) {
      throw new Error("Dish suggestions not visible");
    }

    console.log("✅ TC_EXP_001 PASSED");



    console.log("\n=== TC_EXP_002: Visualización de Detalles de Platillo ===");

    await ensureLoggedIn();

    console.log("Navigating directly to a dish detail page...");

    await stagehand.page.goto(`${BASE_URL}/dishes/1/view`);

    await stagehand.page.waitForLoadState("networkidle").catch(() => {});

    let urlAfter = stagehand.page.url();

    console.log(`URL after direct goto: ${urlAfter}`);

    if (!urlAfter.includes("/dishes/1")) {

      console.log("direct goto failed, trying click fallback");

      await stagehand.page.evaluate(() => {

        const link = document.querySelector('a[href*="/dishes/1/view"]');

        if (link) link.click();

      });

      await stagehand.page.waitForTimeout(2000);

      urlAfter = stagehand.page.url();

      console.log(`URL after fallback click: ${urlAfter}`);

    }

    console.log("Verifying dish details via page evaluation...");

    const bodyText = await stagehand.page.evaluate(() => document.body.innerText || "");

    if (!bodyText.includes("Ensalada de Quinoa y Aguacate")) {
      throw new Error("Dish title not found");
    }

    if (!bodyText.includes("Pasos de preparación")) {
      throw new Error("Preparation steps header missing");
    }

    if (!bodyText.match(/\d+\s*kcal/)) {
      throw new Error("Calories information not visible");
    }

    console.log("✅ TC_EXP_002 PASSED");



    console.log("\n=== TC_EXP_003: Intento de Agregar Nuevo Platillo ===");

    await ensureLoggedIn();

    await stagehand.page.goto(`${BASE_URL}/dishes`);

    console.log("Clicking '+ Agregar Platillo'...");

    await stagehand.act("Click on '+ Agregar Platillo'");

    console.log("Filling the form...");

    await stagehand.act("Type 'Test Dish' in the name field");
    await stagehand.act("Type 'A test dish for exploratory testing' in the description field");
    await stagehand.act("Check the 'Preparación rápida' checkbox");
    await stagehand.act("Type '10' in the preparation minutes field");
    await stagehand.act("Type '20' in the cooking minutes field");
    await stagehand.act("Type '300' in the calories field");
    await stagehand.act("Type 'https://example.com/image.jpg' in the image URL field");
    await stagehand.act("Type 'Mix ingredients' in the first step field");

    console.log("Clicking 'Guardar'...");

    await stagehand.act("Click the 'Guardar' button");

    await stagehand.page.waitForTimeout(2000);

    const currentUrlAfterSave = stagehand.page.url();

    console.log(`URL after save attempt: ${currentUrlAfterSave}`);

    if (!currentUrlAfterSave.includes("/dishes/new")) {

      console.log("Dish created successfully");

      console.log("✅ TC_EXP_003 PASSED");

    } else {

      throw new Error("Unexpected: Add dish failed");

    }



    console.log("\n=== TC_EXP_004: Navegación entre Páginas ===");

    await ensureLoggedIn();

    await stagehand.page.goto(`${BASE_URL}/dishes`);

    console.log("Clicking 'Ver' on first dish...");

    await stagehand.act("Click the 'Ver' button of the first dish");

    await stagehand.page.waitForTimeout(2000);

    let currentUrlNav = stagehand.page.url();

    console.log(`URL after viewing dish: ${currentUrlNav}`);

    if (!currentUrlNav.includes("/dishes/")) {
      throw new Error("Failed to navigate to dish view");
    }

    console.log("Going back...");

    await stagehand.page.goBack();

    await stagehand.page.waitForTimeout(2000);

    currentUrlNav = stagehand.page.url();

    console.log(`URL after going back: ${currentUrlNav}`);

    if (!currentUrlNav.includes("/dishes")) {
      throw new Error("Failed to navigate back to dishes list");
    }

    console.log("Clicking 'Recetas' in navigation...");

    await stagehand.act("Click on 'Recetas' in the navigation");

    currentUrlNav = stagehand.page.url();

    console.log(`URL after clicking navigation: ${currentUrlNav}`);

    if (!currentUrlNav.includes("/dishes")) {
      throw new Error("Navigation to dishes via link failed");
    }

    console.log("✅ TC_EXP_004 PASSED");



    console.log("\n🎉 All exploratory tests completed!");

  } catch (error) {

    console.error("❌ Error in exploratory tests:", error.message);

    throw error;

  } finally {

    console.log("Closing Stagehand...");

    await stagehand.close();

  }

}

runExploratoryTests();