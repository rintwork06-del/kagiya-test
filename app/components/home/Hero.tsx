// メイン（ページを開いて最初に見える所。2026-11-09）。
// 職人の写真を全面に敷き、左側に文字を載せる。写真の左側には白を重ねて、文字が読めるようにしている。
//
// 載せるのは、兄の言う「お客さんがまず知りたい2つ」＝ 来てくれる地域 と いくらか（2026-11-08）。
// 金額は料金表（content.ts）の家の鍵の1行目「鍵開け」から取る（2026-11-30、オーナーの記入の 8,800円〜）。
// 2026-11-09、参考サイトに似すぎていた所（丸い写真のアイコン、黄色い枠の電話の帯）を外した。
// 2026-11-11、キャッチコピーを作り直した。兄：一番に見せたいのは「群馬県」であること。
// 「作業の前に金額をお伝えします」はアピールとして弱い。文言は、兄との話で出た2案から、りんが選んだ。
// 対応エリアの文字を金額より大きくした（兄：今は目が行かない）。写真に「イメージです」を添えた。
// 2026-11-15、写真の位置を右上にそろえた（りん：横幅を変えると上が切れて、おでこが上に逃げていくため。切れるのは下側にした）。
// 2026-11-15、メインの対応エリアは「群馬県」だけにした（りん）。同日、店舗情報・フッター・エリアの欄からも東毛・中毛・西毛を外した。市町村の回答が来たら考え直す。
// 2026-12-14、金額の下の一文に「出張費込み」を足した（料金の欄の一文と合わせた）。
//   その下の「創業8年・経験15年以上。お電話を受けた本人が伺います。」から年数を外した（年数は数字の帯の1か所だけにする。兄）。
//   「本人」はお客さん自身にも読めるので「電話に出た職人」にした（兄の指摘、言い方はりん）。

import Image from "next/image";
import { SERVICE_CATEGORIES } from "../../lib/content";
import { PHOTOS } from "../../lib/photos";
import { SHOP_PHONE, HOURS, CLOSED_DAYS } from "../../lib/shopInfo";
import { PhoneLink } from "../PhoneLink";
import { PhoneIcon, MapPinIcon } from "../Icons";
import ImageNote from "./ImageNote";

const UNLOCK_PRICE = SERVICE_CATEGORIES[0].items[0].price;

export default function Hero() {
  return (
    <section className="relative w-full overflow-hidden">
      <Image
        src={PHOTOS.hero}
        alt="鍵を手にした鍵職人"
        fill
        preload
        fetchPriority="high"
        sizes="100vw"
        className="object-cover object-right-top"
      />
      <ImageNote />
      <div className="absolute inset-0 bg-gradient-to-r from-white via-white/90 to-white/30 md:via-white/80 md:to-transparent" />

      <div className="relative mx-auto flex w-full max-w-5xl flex-col gap-5 px-5 pt-10 pb-10 md:pt-14 md:pb-14">
        <h1 className="flex flex-col gap-3 font-bold text-navy">
          <span className="t-display">
            <span className="text-brand-red">群馬県</span> 鍵のトラブル
          </span>
          <span className="t-heading">
            地元の鍵職人が
            <br />
            お電話から作業まで対応します
          </span>
        </h1>

        {/* 来てくれる地域 と いくらか */}
        <div className="flex max-w-xl flex-col border border-slate-300 bg-white/95">
          <p className="flex items-start gap-2.5 border-b border-slate-200 px-4 py-3">
            <MapPinIcon className="mt-1 h-6 w-6 shrink-0 text-navy" />
            <span className="t-heading">
              <span className="font-bold text-navy">対応エリア：</span>
              <span className="font-bold underline decoration-brand-red decoration-2 underline-offset-4">
                群馬県
              </span>
            </span>
          </p>
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
            <p className="t-body">
              <span className="font-bold text-navy">鍵開け </span>
              <span className="t-body font-bold text-brand-red">{UNLOCK_PRICE}</span>
              <span className="t-note block text-slate-500">
                出張費込み・税込の目安です。作業の前に金額をお伝えします
              </span>
            </p>
            <a
              href="#price"
              className="t-note border border-navy px-3 py-2 font-bold text-navy transition hover:bg-navy hover:text-white"
            >
              料金の詳細はこちら ↓
            </a>
          </div>
        </div>

        <p className="t-body max-w-xl font-bold text-slate-700">
          電話に出た職人が、そのまま伺います
        </p>

        {/* 電話とお問い合わせ（お問い合わせは、ページ下のフォームへ移動する） */}
        <div className="flex flex-wrap items-center gap-3">
          <PhoneLink className="flex items-center gap-2 bg-brand-red px-5 py-3 font-bold text-white transition hover:brightness-110">
            <PhoneIcon className="h-6 w-6" />
            <span className="t-heading">{SHOP_PHONE}</span>
          </PhoneLink>
          <a
            href="#contact"
            className="t-body border-2 border-navy bg-white px-5 py-3 font-bold text-navy transition hover:bg-navy hover:text-white"
          >
            お問い合わせ ↓
          </a>
        </div>
        <p className="t-note text-slate-600">営業時間 {HOURS}（{CLOSED_DAYS}）</p>
      </div>
    </section>
  );
}
