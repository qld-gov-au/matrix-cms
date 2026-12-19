import { fileURLToPath } from "node:url";
import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [vue()],

  build: {
    copyPublicDir: false,
    rolldownOptions: {
      input: fileURLToPath(new URL("./src/main.js", import.meta.url)),
      output: {
        entryFileNames: "digitaldashboard.js",
        codeSplitting: false,
      },
    },
  },
});