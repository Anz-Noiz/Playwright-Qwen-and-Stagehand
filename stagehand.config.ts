const stagehandConfig = {
  verbose: 1, // verbosity level for logging: 0 = silent, 1 = info, 2 = all

  model: {
    modelName: "google/gemini-2.5-flash",
    apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY,
  },

  env: "LOCAL",

  cacheDir: "./.stagehand-cache",

  localBrowserLaunchOptions: {
    headless: false,
    viewport: {
      width: 1280,
      height: 800,
      cache:false,
    },
    // userDataDir: "./.browser-data", // Opcional: para persistir sesión del navegador
  },
  
};

export default stagehandConfig;