import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [vue()],
  // Relative asset paths, so the build works from any folder or sub-path (e.g. GitHub Pages).
  base: "./",
});
