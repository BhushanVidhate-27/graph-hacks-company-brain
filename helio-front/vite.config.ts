// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// Never set ssr.external or resolve.external: the Worker has no runtime module resolution, so
// the build fails. Never add compression (compressPublicAssets, vite-plugin-compression):
// hosting already compresses at the edge.
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

export default defineConfig({
  vite: {
    server: {
      proxy: Object.fromEntries(
        ["/api", "/ask", "/ready", "/health"].map((path) => [
          path,
          {
            target: process.env["HELIO_DEV_API_TARGET"] || "http://127.0.0.1:8081",
            changeOrigin: false,
          },
        ]),
      ),
    },
  },
  tanstackStart: {
    // FastAPI and the desktop launcher serve this shell and the hashed assets.
    spa: { enabled: true, prerender: { outputPath: "/_shell" } },
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
});
