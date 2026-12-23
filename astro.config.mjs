import { defineConfig } from "astro/config";
import tailwind from "@tailwindcss/vite";
export default defineConfig({
  output: "static",
  devToolbar: { enabled: false },
  vite: {
    plugins: [tailwind()],
    define: {
      "import.meta.env.HEADER_PREVIEW": JSON.stringify(
        process.env.VERCEL_ENV === "preview" &&
          process.env.VERCEL_GIT_COMMIT_REF === "feature/header-refinement",
      ),
    },
  },
});
