// 最後の電話の帯（2026-11-09）。写真に紺を重ね、その上に電話のボタン。
// 2026-12-14、スマホで「ご相談くださ／い」「お伝えく／ださい」と途中で折り返していたので、スマホでは区切りのいい所で改行する。

import Image from "next/image";
import { PHOTOS } from "../../lib/photos";
import { SHOP_NAME, SHOP_PHONE, HOURS, CLOSED_DAYS } from "../../lib/shopInfo";
import { PhoneLink } from "../PhoneLink";
import { PhoneIcon } from "../Icons";

export default function CallToAction() {
  return (
    <section className="relative w-full overflow-hidden">
      <Image src={PHOTOS.contact} alt="" fill sizes="100vw" className="object-cover" />
      <div className="absolute inset-0 bg-navy/90" />
      <div className="relative mx-auto flex w-full max-w-5xl flex-col items-center gap-5 px-5 py-16 text-center">
        <p className="t-heading font-bold text-white">
          家や車の鍵で困ったら
          <br />
          {SHOP_NAME}に
          <br className="sm:hidden" />
          ご相談ください
        </p>
        <PhoneLink className="flex items-center gap-2 bg-brand-red px-8 py-4 font-bold text-white transition hover:brightness-110">
          <PhoneIcon className="h-7 w-7" />
          <span className="t-heading">{SHOP_PHONE}</span>
        </PhoneLink>
        <p className="t-note text-white/80">
          営業時間 {HOURS}（{CLOSED_DAYS}）
          <br />
          お電話の際は「ホームページを見た」
          <br className="sm:hidden" />
          とお伝えください
        </p>
      </div>
    </section>
  );
}
