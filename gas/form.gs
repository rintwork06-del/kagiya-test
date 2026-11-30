// お問い合わせフォームの受け口（Google Apps Script のウェブアプリ）。
//
// このファイルは控え。本体は、りんのGoogleアカウントのプロジェクト「fg-lock フォーム」にある
// （script.google.com。ここを直したら、向こうに貼り直して「デプロイを管理」→ 新しいバージョンで更新する）。
//
// 流れ：サイトのフォーム → fetch（text/plain で JSON を送る）→ doPost
//   1. 中身を確かめる（必須の欄・長さ・写真の枚数と大きさ）
//   2. reCAPTCHA の点数を確かめる（スパムなら送らない）
//   3. 通知メールを送る（りん・兄・オーナーの3人。写真は添付）
//   4. 結果を JSON で返す { ok: true } / { ok: false, reason: "invalid" | "spam" | "error" }
//
// メールアドレス・APIキーは、このファイルに書かない（公開リポジトリに控えを置くため）。
// GASの「プロジェクトの設定」→「スクリプト プロパティ」に入れる：
//   RECIPIENT_RIN        りんのアドレス
//   RECIPIENT_ANI        兄のアドレス
//   RECIPIENT_OWNER      オーナーのアドレス（★テスト中は入れない。本番の直前に入れる。2026-11-28、兄）
//   RECAPTCHA_API_KEY    Google Cloud の APIキー「fg-lock GAS」
//   RECAPTCHA_PROJECT_ID Google Cloud のプロジェクトID
//   RECAPTCHA_SITE_KEY   reCAPTCHA の鍵（サイトの app/lib/inquiry.ts と同じ鍵。本番は本番の鍵）
//   SCORE_THRESHOLD      （任意）これ未満をスパムとみなす点数。入れなければ 0.5
//
// 調べた決まり（上限など）は、秘書の 活動/Web制作/鍵屋の依頼/リサーチ/GASのウェブアプリ_2026-11-28.md。

const EXPECTED_ACTION = "contact"; // サイト側で reCAPTCHA を呼ぶときの action と同じ名前にする
const MAX_PHOTOS = 2;
const MAX_PHOTO_BYTES = 3 * 1024 * 1024; // 1枚3MBまで（サイト側で縮めてから送るので、ふつうは数百KB）
const MAX_TEXT = { name: 100, phone: 20, email: 200, message: 3000 };

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);

    const input = checkInput(data);
    if (!input) return reply({ ok: false, reason: "invalid" });

    const check = checkRecaptcha(data.token);
    // 判定の中身（点数など）は返さない。2026-11-30のテストでは一時的に返して原因を調べた
    //（「全員」が使えるウェブアプリのログは、実行数の画面に出ないため）
    if (!check.human) return reply({ ok: false, reason: "spam" });

    sendNotice(input);
    return reply({ ok: true });
  } catch (err) {
    console.error(err);
    return reply({ ok: false, reason: "error" });
  }
}

// 返事は JSON で返す
function reply(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON,
  );
}

// 中身を確かめる。問題があれば null を返す（サイト側でも確かめているが、URLは誰でも見られるのでここでも確かめる）
function checkInput(data) {
  const text = (v) => (typeof v === "string" ? v.trim() : "");
  const name = text(data.name);
  const phone = text(data.phone).replace(/\D/g, "");
  const email = text(data.email);
  const message = text(data.message);

  if (!name || !message) return null;
  if (!/^0\d{9,10}$/.test(phone)) return null;
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;
  if (
    name.length > MAX_TEXT.name ||
    email.length > MAX_TEXT.email ||
    message.length > MAX_TEXT.message
  )
    return null;

  const photos = Array.isArray(data.photos) ? data.photos : [];
  if (photos.length > MAX_PHOTOS) return null;
  const attachments = [];
  for (let i = 0; i < photos.length; i++) {
    const p = photos[i];
    if (!p || typeof p.data !== "string" || !/^image\/(jpeg|png|webp)$/.test(p.type)) return null;
    const bytes = Utilities.base64Decode(p.data);
    if (bytes.length > MAX_PHOTO_BYTES) return null;
    const ext = p.type === "image/png" ? "png" : p.type === "image/webp" ? "webp" : "jpg";
    attachments.push(Utilities.newBlob(bytes, p.type, "写真" + (i + 1) + "." + ext));
  }

  return { name, phone, email, message, attachments };
}

// reCAPTCHA の点数を確かめる（CreateAssessment）。人らしければ human: true
function checkRecaptcha(token) {
  if (typeof token !== "string" || !token) return { human: false, detail: "トークンがない" };
  const props = PropertiesService.getScriptProperties();
  const projectId = props.getProperty("RECAPTCHA_PROJECT_ID");
  const apiKey = props.getProperty("RECAPTCHA_API_KEY");
  const siteKey = props.getProperty("RECAPTCHA_SITE_KEY");
  const threshold = Number(props.getProperty("SCORE_THRESHOLD") || 0.5);

  const res = UrlFetchApp.fetch(
    "https://recaptchaenterprise.googleapis.com/v1/projects/" +
      encodeURIComponent(projectId) +
      "/assessments?key=" +
      encodeURIComponent(apiKey),
    {
      method: "post",
      contentType: "application/json",
      payload: JSON.stringify({
        event: { token: token, siteKey: siteKey, expectedAction: EXPECTED_ACTION },
      }),
      muteHttpExceptions: true,
    },
  );
  if (res.getResponseCode() !== 200) {
    // 鍵の設定まちがい・上限（月1万回）超えなど。スパムではないので、エラーとして扱う
    throw new Error("reCAPTCHA: " + res.getResponseCode() + " " + res.getContentText());
  }

  const result = JSON.parse(res.getContentText());
  const tp = result.tokenProperties || {};
  const score = result.riskAnalysis ? result.riskAnalysis.score : 0;
  const detail = {
    valid: tp.valid,
    invalidReason: tp.invalidReason,
    hostname: tp.hostname,
    action: tp.action,
    score: score,
    threshold: threshold,
  };
  console.log("reCAPTCHA", detail);
  return {
    human: tp.valid === true && tp.action === EXPECTED_ACTION && score >= threshold,
    detail: detail,
  };
}

// 通知メールを3人に送る（入っているアドレスだけ）
function sendNotice(input) {
  const props = PropertiesService.getScriptProperties();
  const to = ["RECIPIENT_RIN", "RECIPIENT_ANI", "RECIPIENT_OWNER"]
    .map((k) => props.getProperty(k))
    .filter((v) => v);
  if (to.length === 0) throw new Error("送り先が入っていません");
  if (MailApp.getRemainingDailyQuota() < to.length) throw new Error("今日のメールの上限に達しました");

  const body = [
    "ホームページのお問い合わせフォームから連絡がありました。",
    "お電話で折り返してください。",
    "",
    "■ お名前",
    input.name,
    "",
    "■ 電話番号",
    input.phone,
    "",
    "■ メールアドレス",
    input.email || "（なし）",
    "",
    "■ お問い合わせ内容",
    input.message,
    "",
    "■ 写真",
    input.attachments.length ? input.attachments.length + "枚（添付）" : "なし",
    "",
    "受付日時：" + Utilities.formatDate(new Date(), "Asia/Tokyo", "yyyy-MM-dd HH:mm"),
  ].join("\n");

  const options = {
    name: "FGロックサービス お問い合わせフォーム",
    attachments: input.attachments,
  };
  // お客さんがメールを書いたときだけ、「返信」でお客さんに返せるようにする
  if (input.email) options.replyTo = input.email;

  MailApp.sendEmail(to.join(","), "【お問い合わせ】" + input.name + " 様", body, options);
}
