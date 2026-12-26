import type { NextConfig } from "next";

// GitHub Pagesで公開するための静的エクスポート設定。
// 公開URLは独自ドメイン（サブドメイン）の直下なので、basePath（/リポジトリ名 の下に置く設定）は付けない
const nextConfig: NextConfig = {
  output: "export",
  images: {
    unoptimized: true,
  },
  // next dev を動かしたときに、AI向けの案内のファイル（AGENTS.md・CLAUDE.md）を自動で作らない
  agentRules: false,
};

export default nextConfig;
