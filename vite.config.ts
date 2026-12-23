import { defineConfig } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import { cloudflare } from "@cloudflare/vite-plugin";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import tsconfigPaths from "vite-tsconfig-paths";

const androidOfflineBuild = process.env.DRAZON_ANDROID_BUILD === "1";

export default defineConfig({
  base: process.env.GITHUB_PAGES === "1" ? "/-drazon-journal/" : "/",
  plugins: [
    ...(!androidOfflineBuild ? [cloudflare({ viteEnvironment: { name: "ssr" } })] : []),
    tanstackStart(androidOfflineBuild ? { spa: { enabled: true } } : {}),
    viteReact(),
    tailwindcss(),
    tsconfigPaths(),
  ],
});

// Android builds use the local SPA shell; web builds retain Cloudflare SSR.
