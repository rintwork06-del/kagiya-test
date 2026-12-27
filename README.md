# FGロックサービス ホームページ

群馬県の鍵屋「FGロックサービス」のホームページのコードです。

- 公開URL：https://fg-lock.okinan.com/
- 作り：Next.js（React）で作り、静的なファイルに書き出して GitHub Pages で公開しています
- 見た目：Tailwind CSS。色と文字の大きさは `app/globals.css` だけで決めています

## フォルダの中身

| 場所                             | 何があるか                                                                              |
| -------------------------------- | --------------------------------------------------------------------------------------- |
| `app/page.tsx`                 | トップページ（`/`）。中身は `app/components/home/HomePage.tsx`                      |
| `app/components/home/`         | トップページのセクション（ヘッダー・メイン・料金・お問い合わせなど）を1つずつ分けたもの |
| `app/components/`              | 電話のリンクとアイコンなど、いくつもの場所で使う部品                                    |
| `app/lib/content.ts`           | サイトに載せる文章・料金・よくあるご質問のデータ                                        |
| `app/lib/shopInfo.ts`          | 店名・電話番号・住所・営業時間など、店の基本情報                                        |
| `app/lib/photos.ts`            | サイトで使う写真（実物は `public/images/`）                                           |
| `app/lib/inquiry.ts`           | お問い合わせフォームの送信（Google Apps Script と reCAPTCHA）                           |
| `gas/form.gs`                  | お問い合わせを受け取る Google Apps Script の控え（本体は Google 側にある）              |
| `.github/workflows/deploy.yml` | `main` に push したときに、サイトを作って公開する手順                                 |
| `public/google….html`         | Google Search Console の所有確認のファイル（消さない）                                  |

## 手元で動かす

```bash
npm install      # 使う部品を入れる（初めてのときだけ）
npm run dev      # 手元で表示する → http://localhost:3000
npm run build    # 公開用のファイルを out/ に作る
npm run lint     # コードの書き方を点検する
```

## 店の情報（個人の情報）の扱い

店名・代表者名・電話番号・住所は、このリポジトリに書きません（公開されているため）。

- 手元：`.env.local` に書く（Git の管理外）
- 公開：GitHub の Secrets に入れ、`deploy.yml` でサイトを作るときに渡す

4つのどれかが空だと、`npm run build` はエラーで止まります（仮の値のまま公開しないため）。`npm run dev` では仮の値が出ます。

使う名前（`.env.local` と Secrets で同じ）：

```
NEXT_PUBLIC_SHOP_NAME=      店名
NEXT_PUBLIC_OWNER_NAME=     代表者名
NEXT_PUBLIC_SHOP_PHONE=     電話番号
NEXT_PUBLIC_SHOP_ADDRESS=   住所
```
