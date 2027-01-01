import { copyFile, mkdir } from "node:fs/promises"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { build } from "vite"

const root = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(root, "..")
const TYPE_FILES = ["window-stx.d.ts", "stx-client.ts"]

async function main() {
  // 1) Kit bundle: React app + compiled Tailwind/DaisyUI CSS.
  await build({ configFile: path.join(projectRoot, "vite.config.ts") })

  // 2) Runtime bundle: tiny, dependency-free client runtime (no CSS, no React).
  await build({
    root: projectRoot,
    configFile: false,
    base: "./",
    logLevel: "warn",
    define: {
      "process.env.NODE_ENV": JSON.stringify("production"),
    },
    build: {
      outDir: "dist",
      emptyOutDir: false,
      sourcemap: false,
      lib: {
        entry: path.resolve(projectRoot, "src/runtime.ts"),
        formats: ["es"],
      },
      rollupOptions: {
        output: {
          entryFileNames: "runtime-[hash].js",
        },
      },
    },
  })

  // 3) TypeScript declarations + helper for `stx typings` / browser projects.
  const distDir = path.join(projectRoot, "dist")
  await mkdir(distDir, { recursive: true })
  for (const name of TYPE_FILES) {
    await copyFile(path.join(projectRoot, "types", name), path.join(distDir, name))
  }
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
