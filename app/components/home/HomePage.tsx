// トップページ。セクションごとのファイルを、上から順に並べる。
import SiteHeader from "./SiteHeader"; //     ヘッダー（店名と電話・紺のメニュー）
import Hero from "./Hero"; //                 メイン（対応エリアと料金の目安）
import Strengths from "./Strengths"; //       当店の特長
import Services from "./Services"; //         対応している鍵
import Price from "./Price"; //               3つのお約束と料金の目安
import Direct from "./Direct"; //             当店について（他社との比較）
import Numbers from "./Numbers"; //           数字の帯
import Flow from "./Flow"; //                 ご依頼の流れ
import ShopInfo from "./ShopInfo"; //         店舗情報
import Faq from "./Faq"; //                   よくあるご質問
import Contact from "./Contact"; //           お問い合わせフォーム
import CallToAction from "./CallToAction"; // 最後の電話の帯
import SiteFooter from "./SiteFooter"; //     フッター
import PhoneBar from "./PhoneBar"; //         画面の下にいつも出ている電話のバー
import { CallDialog } from "../PhoneLink"; // 電話番号を押したときの「ホームページを見た」の案内
import StructuredData from "./StructuredData"; // 検索エンジン向けの店舗データ（画面には出ない）

export default function HomePage() {
  return (
    <div className="flex w-full flex-col">
      <StructuredData />
      <CallDialog />
      <SiteHeader />
      <main className="flex w-full flex-col">
        <Hero />
        <Strengths />
        <Services />
        <Price />
        <Direct />
        <Numbers />
        <Flow />
        <ShopInfo />
        <Faq />
        <Contact />
        <CallToAction />
      </main>
      <SiteFooter />
      <PhoneBar />
    </div>
  );
}
