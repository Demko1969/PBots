import { defineConfig } from "vite";
import { fileURLToPath } from "node:url";
import tailwind from "@tailwindcss/postcss";

const path = relative => fileURLToPath(new URL(relative, import.meta.url));

const output = path("../../output/web-demo");

export default defineConfig({
  resolve: { alias: [
    { find: "next/image", replacement: path("./image.tsx") },
    { find: "../lib/app-request", replacement: path("./transport.ts") },
  ] },
  root: path("./"),
  base: "./",
  publicDir: false,
  oxc: { jsx: { runtime: "automatic" } },
  css: { postcss: { plugins: [tailwind({ base: path("../") })] } },
  build: { outDir: output, emptyOutDir: true },
});
