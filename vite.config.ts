import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const backendTarget = "http://127.0.0.1:3000";

const proxyRoutes = {
  "/auth": { target: backendTarget, changeOrigin: true },
  "/products": { target: backendTarget, changeOrigin: true },
  "/uploads": { target: backendTarget, changeOrigin: true },
  "/cart": { target: backendTarget, changeOrigin: true },
  "/orders": { target: backendTarget, changeOrigin: true },
  "/admin": { target: backendTarget, changeOrigin: true },
  "/tax": { target: backendTarget, changeOrigin: true },
  "/health": { target: backendTarget, changeOrigin: true },
};

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: proxyRoutes,
  },
  preview: {
    proxy: proxyRoutes,
  },
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: "./src/test/setup.ts",
    css: false,
  },
});
