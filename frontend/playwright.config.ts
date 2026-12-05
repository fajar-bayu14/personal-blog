import { defineConfig, devices } from "@playwright/test";
import path from "node:path";

const backendPort = process.env.E2E_BACKEND_PORT ?? "8080";
const frontendPort = process.env.E2E_FRONTEND_PORT ?? "3000";
const backendUrl = `http://127.0.0.1:${backendPort}`;
const frontendUrl = `http://localhost:${frontendPort}`;
const root = path.resolve(__dirname, "..");

export default defineConfig({
  testDir: "./e2e",
  outputDir: "test-results",
  timeout: 60_000,
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: frontendUrl,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: [
    {
      command: `bash ${path.join(root, "scripts", "e2e-setup.sh")} && php spark serve --host 127.0.0.1 --port ${backendPort}`,
      cwd: path.join(root, "backend"),
      url: `${backendUrl}/api/v1/health`,
      reuseExistingServer: false,
      timeout: 120_000,
      env: {
        E2E_DATABASE: "e2e/blog.db",
        CI_ENVIRONMENT: "development",
        JWT_SECRET: "e2e-only-jwt-secret-0123456789abcdef",
        JWT_ISSUER: "e2e",
        JWT_AUDIENCE: "e2e",
        FEEDBACK_SECRET: "e2e-only-feedback-secret-0123456789",
        FRONTEND_REVALIDATE_URL: `http://127.0.0.1:${frontendPort}/api/revalidate`,
        REVALIDATE_SECRET: "e2e-only-revalidate-secret-0123456789",
      },
    },
    {
      command: `until curl -fsS ${backendUrl}/api/v1/health >/dev/null; do sleep 1; done; npm run start -- --port ${frontendPort}`,
      cwd: __dirname,
      url: frontendUrl,
      reuseExistingServer: false,
      timeout: 120_000,
      env: {
        BACKEND_API_URL: backendUrl,
        NEXT_PUBLIC_API_URL: backendUrl,
        NEXT_PUBLIC_SITE_URL: frontendUrl,
        REVALIDATE_SECRET: "e2e-only-revalidate-secret-0123456789",
      },
    },
  ],
});
