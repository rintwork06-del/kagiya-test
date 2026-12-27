// 店舗の基本情報。
//
// 店名・代表者名・電話番号・住所は、コードに書かず環境変数から読む
// （公開リポジトリに個人の情報を置かないため。手元は .env.local、公開のときは GitHub Secrets から渡す。
// 渡し方は .github/workflows/deploy.yml）。
// 使う名前は README.md の「店の情報（個人の情報）の扱い」。
//
// 営業時間と休業日は個人の情報ではないので、下にそのまま書く。

// 値が空のとき、公開用のビルド（npm run build）はエラーで止める（仮の値のまま公開しないため）。
// 手元の表示（npm run dev）では、仮の値を出す。
function shopValue(name: string, value: string | undefined, sample: string): string {
  if (value?.trim()) return value;
  if (process.env.NODE_ENV === "production")
    throw new Error(`店の情報が入っていません：${name}（README.md の「店の情報（個人の情報）の扱い」）`);
  return sample;
}

// process.env.〇〇 は、名前をそのまま書く（Next.jsがビルドのときに値へ置き換えるため。変数で渡すと読めない）
export const SHOP_NAME = shopValue(
  "NEXT_PUBLIC_SHOP_NAME",
  process.env.NEXT_PUBLIC_SHOP_NAME,
  "〇〇鍵屋",
);

export const OWNER_NAME = shopValue(
  "NEXT_PUBLIC_OWNER_NAME",
  process.env.NEXT_PUBLIC_OWNER_NAME,
  "佐藤太郎",
);

export const SHOP_PHONE = shopValue(
  "NEXT_PUBLIC_SHOP_PHONE",
  process.env.NEXT_PUBLIC_SHOP_PHONE,
  "000-0000-0000",
);

export const SHOP_ADDRESS = shopValue(
  "NEXT_PUBLIC_SHOP_ADDRESS",
  process.env.NEXT_PUBLIC_SHOP_ADDRESS,
  "〇〇県〇〇市〇〇 1-2-3",
);

// 電話番号のtel:リンク用（数字と+以外を取り除く）。ダミー値でもリンクとして機能する。
export const SHOP_PHONE_TEL_HREF = `tel:${SHOP_PHONE.replace(/[^0-9+]/g, "")}`;

// 公開しているURL（検索エンジン向けの店舗データに使う。app/components/home/StructuredData.tsx）
export const SITE_URL = "https://fg-lock.okinan.com/";

// 営業時間と休業日。ここだけで決めて、各所はこれを使う。
//   短く書く所（ヘッダー・メイン・最後の帯・フッター・数字の帯）：HOURS と CLOSED_DAYS
//   詳しく書く所（店舗情報）：CLOSED_DAYS_DETAIL も添える
// 祝日・年末年始の営業は、よくあるご質問（content.ts）の文章にも書いてある。変えるときは合わせる。
export const OPEN_TIME = "7:00";
export const CLOSE_TIME = "22:00";
export const HOURS = `${OPEN_TIME}〜${CLOSE_TIME}`;
export const CLOSED_DAYS = "不定休";
export const CLOSED_DAYS_DETAIL = "祝日・年末年始も営業";
