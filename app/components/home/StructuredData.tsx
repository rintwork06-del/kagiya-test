// 検索エンジン向けの、サイト名と店舗のデータ（構造化データ）。
//
// 画面には何も出さない。ページの中に、店名・電話・住所・営業時間・対応エリアを、
// Googleなどの検索エンジンが読み取れる決まった形（JSON-LD）で埋め込む。
// 「この店は鍵屋で、群馬県で、何時から何時まで営業している」と検索エンジンに正しく伝え、
// 検索結果やGoogleマップで店の情報として扱われやすくするため（SEO・MEO の基本）。
//
// 形は schema.org の決まり（https://schema.org/Locksmith）。鍵屋には「Locksmith」という種類がある。
// 値はサイトに出しているものと同じ所（shopInfo.ts・content.ts）から取るので、画面と食い違わない。
// 書き方は Next.js の公式の案内どおり、<script type="application/ld+json"> で埋め込む。

import { SERVICE_CATEGORIES } from "../../lib/content";
import {
  SHOP_NAME,
  SHOP_PHONE,
  SHOP_ADDRESS,
  SITE_URL,
  OPEN_TIME,
  CLOSE_TIME,
} from "../../lib/shopInfo";

function toHHMM(time: string) {
  return time.padStart(5, "0");
}

// サイトの名前。Googleの検索結果で、ドメイン（okinan.com）ではなく店名を出してもらうため
const site = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: SHOP_NAME,
  url: SITE_URL,
};

// 店の情報
const shop = {
  "@context": "https://schema.org",
  "@type": "Locksmith",
  name: SHOP_NAME,
  url: SITE_URL,
  telephone: SHOP_PHONE,
  address: {
    "@type": "PostalAddress",
    streetAddress: SHOP_ADDRESS.replace(/^群馬県\s*/, ""),
    addressRegion: "群馬県",
    addressCountry: "JP",
  },
  areaServed: { "@type": "AdministrativeArea", name: "群馬県" },
  // 毎日同じ時間（祝日・年末年始も営業。休みは不定）
  openingHoursSpecification: {
    "@type": "OpeningHoursSpecification",
    dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
    opens: toHHMM(OPEN_TIME),
    closes: toHHMM(CLOSE_TIME),
  },
  // 料金の欄の一番安い金額（家の鍵開け）
  priceRange: `${SERVICE_CATEGORIES[0].items[0].price}`,
  paymentAccepted: "現金, クレジットカード",
};

export default function StructuredData() {
  return (
    <script
      type="application/ld+json"
      // 「<」をそのまま入れると、文の中身によってはHTMLとして読まれてしまうので、文字の番号に置き換える（Next.js の案内）
      dangerouslySetInnerHTML={{ __html: JSON.stringify([site, shop]).replace(/</g, "\\u003c") }}
    />
  );
}
