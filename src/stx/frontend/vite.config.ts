import path from "node:path"
import { fileURLToPath } from "node:url"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

const root = path.dirname(fileURLToPath(import.meta.url))

export default defineConfig({
  root,
  base: "./",
  define: {
    "process.env.NODE_ENV": JSON.stringify("production"),
  },
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(root, "src"),
    },
  },
  build: {
    outDir: "dist",
    emptyOutDir: true,
    cssCodeSplit: false,
    sourcemap: false,
    lib: {
      entry: path.resolve(root, "src/kit.tsx"),
      formats: ["es"],
    },
    rollupOptions: {
      output: {
        entryFileNames: "kit-[hash].js",
        chunkFileNames: "chunk-[hash].js",
        assetFileNames: (assetInfo) => {
          const names = [assetInfo.name, ...(assetInfo.names ?? [])].filter(Boolean)
          return names.some((n) => String(n).endsWith(".css"))
            ? "style-[hash].css"
            : "asset-[hash][extname]"
        },
      },
    },
  },
})
