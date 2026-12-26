// サイトで使う写真を1か所にまとめたもの。
// 写真を差し替えるときは、public/images/ に画像（WebP）を置いて、ここの読み込み先を変えるだけでよい。

import hero from "../../public/images/hero.webp"; //       作業服の職人が鍵を持って笑っている（住宅街）
import house from "../../public/images/house.webp"; //     玄関ドアの鍵の作業
import car from "../../public/images/car.webp"; //         車のドアの鍵の作業
import phone from "../../public/images/phone.webp"; //     バンの運転席で電話に出る
import safe from "../../public/images/safe.webp"; //       金庫の作業
import auction from "../../public/images/auction.webp"; // 空き家の玄関で鍵を交換する

export const PHOTOS = {
  hero, // メイン
  house, // 家の鍵
  car, // 車の鍵
  safe, // 金庫
  auction, // 競売物件
  phone, // 当店について（電話を受ける職人）
  contact: phone, // 最後の電話の帯の背景
};
