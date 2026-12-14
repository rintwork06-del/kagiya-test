import type { NextConfig } from "next";

// GitHub Pagesで公開するための静的エクスポート設定。
// 公開URLは独自ドメイン（サブドメイン）の直下なので、basePath（/リポジトリ名 の下に置く設定）は付けない
const nextConfig: NextConfig = {
  output: "export",
  images: {
    unoptimized: true,
  },
  // AIで next dev を動かしたときに、AGENTS.md・CLAUDE.md（AI向けの案内）を自動で作らない。
  // サイトに要らないファイルなので、2026-12-14に消した（りん：サイトに必要ないものは全て消す）
  agentRules: false,
};

export default nextConfig;
