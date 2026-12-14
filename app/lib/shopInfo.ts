// 店舗の基本情報。
//
// 店名・代表者名・電話番号・住所は、コードに書かず環境変数から読む
// （公開リポジトリに個人の情報を置かないため。手元は .env.local、公開のときは GitHub Secrets から渡す。
// 渡し方は .github/workflows/deploy.yml）。環境変数が無いときは、仮の値を出す。
// .env.local は Git の管理外で、Claude Code にも開かせない。使う名前は README.md の「店の情報（個人の情報）の扱い」。
//
// 営業時間と休業日は個人の情報ではないので、下にそのまま書く（2026-12-14、各ファイルに書いていたのをここに集めた）。

export const SHOP_NAME =
  process.env.NEXT_PUBLIC_SHOP_NAME || "〇〇鍵屋";

export const OWNER_NAME =
  process.env.NEXT_PUBLIC_OWNER_NAME || "佐藤太郎";

export const SHOP_PHONE =
  process.env.NEXT_PUBLIC_SHOP_PHONE || "000-0000-0000";

export const SHOP_ADDRESS =
  process.env.NEXT_PUBLIC_SHOP_ADDRESS || "〇〇県〇〇市〇〇 1-2-3";

// 資格情報は「もし存在するなら」の任意項目。未設定時は空文字にし、
// 空なら店舗情報に行を出さない（components/home/ShopInfo.tsx）。
export const QUALIFICATIONS = process.env.NEXT_PUBLIC_QUALIFICATIONS || "";

// 電話番号のtel:リンク用（数字と+以外を取り除く）。ダミー値でもリンクとして機能する。
export const SHOP_PHONE_TEL_HREF = `tel:${SHOP_PHONE.replace(/[^0-9+]/g, "")}`;

// 公開しているURL（検索エンジン向けの店舗データに使う。app/components/home/StructuredData.tsx）
export const SITE_URL = "https://fg-lock.okinan.com/";

// 営業時間と休業日（2026-11-28のオーナーの記入：「不定休(年末年始も営業)」・祝日も営業）。
// 2026-12-14、サイトの中で書き方がばらばらだった（兄のAI「食い違っている」）ので、ここだけで決めて、各所はこれを使う。
//   短く書く所（ヘッダー・メイン・最後の帯・フッター・数字の帯）：HOURS と CLOSED_DAYS
//   詳しく書く所（店舗情報・よくあるご質問）：CLOSED_DAYS_DETAIL も添える
export const OPEN_TIME = "7:00";
export const CLOSE_TIME = "22:00";
export const HOURS = `${OPEN_TIME}〜${CLOSE_TIME}`;
export const CLOSED_DAYS = "不定休";
export const CLOSED_DAYS_DETAIL = "祝日・年末年始も営業";
