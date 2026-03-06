import { Stagehand } from "@browserbasehq/stagehand";

const stagehand = new Stagehand();

await stagehand.init();

await stagehand.page.goto("https://example.com");

await stagehand.act("click the login button");

await stagehand.act("type test@test.com in the email field");

await stagehand.act("type password123 in the password field");

await stagehand.act("click sign in");