import type { NextConfig } from "next";

// GitHub Pagesで公開するための静的エクスポート設定。
// 公開URLは独自ドメイン（サブドメイン）の直下なので、basePath（/リポジトリ名 の下に置く設定）は付けない
const nextConfig: NextConfig = {
  output: "export",
  images: {
    unoptimized: true,
  },
  agentRules: false,
};

export default nextConfig;
