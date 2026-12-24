import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,

  globalIgnores([
    // Next.js generated files
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",

    // Generated test and report artifacts
    "playwright-report/**",
    "test-results/**",

    // Other generated output
    "coverage/**",
    "dist/**",
    "node_modules/**",
  ]),
]);

export default eslintConfig;
