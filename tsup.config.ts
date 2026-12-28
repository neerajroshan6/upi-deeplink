import { defineConfig } from "tsup";

export default defineConfig({
  entry: {"index":"src/index.ts","qr":"src/qr.ts","web":"src/web.ts","react-native":"src/react-native.ts"},
  format: ["esm", "cjs"],
  dts: true,
  clean: true,
  external: ["react-native"],
});
