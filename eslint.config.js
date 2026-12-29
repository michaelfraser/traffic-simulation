import js from "@eslint/js";
import prettierConfig from "eslint-config-prettier";
import { importX } from "eslint-plugin-import-x";
import perfectionist from "eslint-plugin-perfectionist";
import { defineConfig } from "eslint/config";
import globals from "globals";
import tseslint from "typescript-eslint";

export default defineConfig([
  { ignores: ["coverage/**", "dist", "node_modules", "vite.config.ts", "eslint.config.js"] },
  js.configs.recommended,
  ...tseslint.configs.strictTypeChecked,
  ...tseslint.configs.stylisticTypeChecked,
  perfectionist.configs["recommended-natural"],
  prettierConfig,
  {
    plugins: { "import-x": importX },
    languageOptions: {
      globals: { 
        ...globals.browser,
        ...globals.es2025
      },
      parserOptions: {
        projectService: {
          allowDefaultProject: ["eslint.config.js", "vite.config.ts"],
        },
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      // --- Performance & Strictness Rules for Simulations ---

      // Enforce consistent type imports (keeps bundle size lean for Vite/esbuild)
      "@typescript-eslint/consistent-type-imports": [
        "error",
        { fixStyle: "separate-type-imports", prefer: "type-imports" },
      ],
      "import-x/consistent-type-specifier-style": ["error", "prefer-top-level"],
      "import-x/no-duplicates": "error",
      "perfectionist/sort-imports": [
        "error",
        {
          type: "natural",
          order: "asc",
          groups: [
            "type-import",
            "value-builtin",
            "value-external",
            "value-internal",
            ["value-parent", "value-sibling", "value-index"],
            "unknown",
          ],
        },
      ],

      "@typescript-eslint/no-explicit-any": "error",

      // Catch floating promises or unawaited asynchronous logic
      "@typescript-eslint/no-floating-promises": "error",

      // Ban non-null assertions (!) to force proper optional handling in spatial lookups
      "@typescript-eslint/no-non-null-assertion": "error",

      // Disallow unused variables/parameters to keep math helper modules clean
      "@typescript-eslint/no-unused-vars": [
        "warn",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],

      // Enforce strict equality to avoid silent type-coercion bugs in physics/math checks
      eqeqeq: ["error", "always"],
    },
  },
  {
    files: ["**/*.test.ts", "**/*.spec.ts"],
    rules: {
      "@typescript-eslint/no-non-null-assertion": "off",
    },
  },
]);
