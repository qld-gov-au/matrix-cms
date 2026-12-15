import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [vue()],

  // Relative asset paths for portable deployments.
  base: "./",

  build: {
    outDir: "dist",
    emptyOutDir: true,

    rollupOptions: {
      output: {
        // Predictable JavaScript entry point.
        entryFileNames: "assets/index.js",

        // Retain hashing for dynamically imported chunks.
        chunkFileNames: "assets/[name]-[hash].js",

        // Predictable CSS and other static asset filenames.
        assetFileNames: "assets/[name][extname]",
      },
    },
  },
});