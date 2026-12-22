import { defineConfig } from "@playwright/test";
export default defineConfig({
  webServer: {
    command: "npm run preview -- --host 127.0.0.1 --port 4329 --ignore-lock",
    url: "http://127.0.0.1:4329",
    timeout: 30000,
  },
  use: {
    baseURL: "http://127.0.0.1:4329",
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
  },
  projects: [
    { name: "desktop", use: { viewport: { width: 1366, height: 850 } } },
    {
      name: "phone",
      use: {
        viewport: { width: 390, height: 844 },
        hasTouch: true,
        isMobile: true,
      },
    },
  ],
});
