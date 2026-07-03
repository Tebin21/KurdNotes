// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require("eslint-config-expo/flat");
const prettierConfig = require("eslint-config-prettier");

module.exports = defineConfig([
  expoConfig,
  prettierConfig,
  {
    ignores: ["dist/*"],
  },
  {
    rules: {
      // The React Compiler's immutability check doesn't recognize Reanimated's
      // SharedValue.value mutation, which is the documented, intended API for
      // driving UI-thread animations — not a violation of React state rules.
      "react-hooks/immutability": "off",
    },
  },
]);
