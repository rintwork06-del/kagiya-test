import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

// コードの書き方の点検（npm run lint）の設定。Next.js が用意している決まりをそのまま使う。
const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // 点検しないフォルダ・ファイル（eslint-config-next の初期の設定を書き直している）
  globalIgnores([
    // 作られたもの（ビルドの結果など）は点検しない
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
