// フッター。紺地。4列：店の情報／サービス／対応エリア／電話。
// 下の余白は、いつも出ている電話のバー（PhoneBar.tsx）に隠れないための分。
// 電話のバーの高さ（スマホ85px・PC65px）＋20px。

import { SHOP_NAME, SHOP_PHONE, HOURS, CLOSED_DAYS } from "../../lib/shopInfo";
import { PhoneLink } from "../PhoneLink";
import { PhoneIcon } from "../Icons";

const LINKS = [
  { href: "#service", label: "対応している鍵" },
  { href: "#price", label: "料金の目安" },
  { href: "#flow", label: "ご依頼の流れ" },
  { href: "#faq", label: "よくあるご質問" },
  { href: "#contact", label: "お問い合わせ" },
];

export default function SiteFooter() {
  return (
    <footer className="w-full bg-navy pb-[105px] text-white sm:pb-[85px]">
      <div className="mx-auto grid w-full max-w-5xl gap-8 px-5 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex flex-col gap-2">
          <p className="t-heading font-bold">{SHOP_NAME}</p>
          <p className="t-note text-white/80">
            群馬県の鍵のトラブルに対応
            <br />
            営業時間 {HOURS}（{CLOSED_DAYS}）
          </p>
        </div>
        <div className="flex flex-col gap-2">
          <p className="t-body font-bold text-white">サービス</p>
          <ul className="t-note flex flex-col gap-1.5 text-white/85">
            {LINKS.map((l) => (
              <li key={l.href}>
                <a href={l.href} className="hover:underline">{l.label}</a>
              </li>
            ))}
          </ul>
        </div>
        <div className="flex flex-col gap-2">
          <p className="t-body font-bold text-white">対応エリア</p>
          <p className="t-note text-white/85">群馬県</p>
        </div>
        <div className="flex flex-col gap-2">
          <p className="t-body font-bold text-white">お電話</p>
          <PhoneLink className="t-body flex items-center gap-2 whitespace-nowrap font-bold hover:underline">
            <PhoneIcon className="h-5 w-5 shrink-0" />
            {SHOP_PHONE}
          </PhoneLink>
        </div>
      </div>
      <p className="t-note border-t border-white/20 px-5 pt-5 text-center text-white/60">
        © {SHOP_NAME}
      </p>
    </footer>
  );
}
