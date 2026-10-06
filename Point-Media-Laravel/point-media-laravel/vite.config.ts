import { defineConfig } from "vite";
import laravel from "laravel-vite-plugin";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "node:path";
export default defineConfig({
  plugins: [laravel({ input: ["client/src/main.tsx"], refresh: ["resources/views/**"] }), react(), tailwindcss()],
  resolve: { alias: {
    "@": path.resolve(import.meta.dirname, "client/src"),
    "@shared": path.resolve(import.meta.dirname, "shared"),
  } },
  publicDir: false,
});
