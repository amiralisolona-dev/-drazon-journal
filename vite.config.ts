import { defineConfig } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import { cloudflare } from "@cloudflare/vite-plugin";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import tsconfigPaths from "vite-tsconfig-paths";

const androidOfflineBuild = process.env.DRAZON_ANDROID_BUILD === "1";

export default defineConfig({
  plugins: [
    ...(!androidOfflineBuild ? [cloudflare({ viteEnvironment: { name: "ssr" } })] : []),
    tanstackStart(androidOfflineBuild ? { spa: { enabled: true } } : {}),
    viteReact(),
    tailwindcss(),
    tsconfigPaths(),
  ],
});
