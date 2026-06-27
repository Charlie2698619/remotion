import { config } from "@remotion/eslint-config-flat";

const baseConfig = Array.isArray(config) ? config : [config];

export default [
  ...baseConfig,
  {
    files: ["tools/**/*.mjs", "tests/**/*.mjs"],
    languageOptions: {
      globals: {
        console: "readonly",
        process: "readonly",
      },
    },
    rules: {
      "@remotion/deterministic-randomness": "off",
    },
  },
];
