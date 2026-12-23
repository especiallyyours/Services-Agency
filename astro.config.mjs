import { defineConfig } from "astro/config";
import tailwind from "@tailwindcss/vite";
export default defineConfig({
  output: "static",
  devToolbar: { enabled: false },
  vite: { plugins: [tailwind()] },
});
