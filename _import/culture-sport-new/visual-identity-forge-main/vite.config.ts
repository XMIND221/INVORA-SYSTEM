import { defineConfig } from "@lovable.dev/vite-tanstack-config";

export default defineConfig({
  tanstackStart: {
    server: { entry: "server" },
  },
  vite: {
    resolve: {
      alias: {
        "react-native": "react-native-web",
      },
      extensions: [".web.tsx", ".web.ts", ".tsx", ".ts", ".jsx", ".js"],
    },
  },
});
