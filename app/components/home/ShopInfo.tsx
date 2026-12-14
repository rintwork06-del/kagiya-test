// 店舗情報（2026-11-09）。店名・代表者・電話・住所などの実際の値は、
// コードに書かず環境変数から読む（lib/shopInfo.ts。手元は .env.local、公開は GitHub Secrets）。
// 以前あった店の外観のイラストは外した（外観のある店舗ではないため。2026-11-08、兄）。
// 2026-12-14、電話番号の文字を青から紺にした（文字の色を3色以内にするため）。
//   文字を18pxにしたら左の列（「営業時間」など）が途中で折り返したので、左の列を広げ、折り返さないようにした。

import {
  OWNER_NAME,
  SHOP_NAME,
  SHOP_PHONE,
  SHOP_ADDRESS,
  QUALIFICATIONS,
  HOURS,
  CLOSED_DAYS,
  CLOSED_DAYS_DETAIL,
} from "../../lib/shopInfo";
import { PhoneLink } from "../PhoneLink";
import SectionTitle from "./SectionTitle";

export default function ShopInfo() {
  const rows = [
    { label: "店名", value: SHOP_NAME },
    { label: "代表者", value: OWNER_NAME },
    { label: "住所", value: SHOP_ADDRESS },
    { label: "営業時間", value: `${HOURS}（${CLOSED_DAYS}・${CLOSED_DAYS_DETAIL}）` },
    { label: "対応エリア", value: "群馬県" },
    ...(QUALIFICATIONS ? [{ label: "資格", value: QUALIFICATIONS }] : []),
  ];

  return (
    <section id="shop" className="w-full bg-mist">
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-5 py-16">
        <SectionTitle title="店舗情報" />
        <dl className="grid grid-cols-[7rem_1fr] border-t border-slate-300 bg-white sm:grid-cols-[9rem_1fr]">
          {rows.map((r) => (
            <div key={r.label} className="contents">
              <dt className="t-body whitespace-nowrap border-b border-slate-300 bg-navy/5 px-4 py-3 font-bold text-navy">{r.label}</dt>
              <dd className="t-body border-b border-slate-300 px-4 py-3 text-slate-800">{r.value}</dd>
            </div>
          ))}
          <dt className="t-body whitespace-nowrap border-b border-slate-300 bg-navy/5 px-4 py-3 font-bold text-navy">電話番号</dt>
          <dd className="t-body border-b border-slate-300 px-4 py-3 text-slate-800">
            <PhoneLink className="font-bold text-navy underline underline-offset-4">{SHOP_PHONE}</PhoneLink>
          </dd>
        </dl>
      </div>
    </section>
  );
}
