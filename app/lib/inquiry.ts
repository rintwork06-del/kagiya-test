// お問い合わせフォームの送信（2026-11-30）。
// サイト（ブラウザ）→ GASのウェブアプリ（りんのアカウントの「fg-lock フォーム」）へ直接送る。
// GASの側のコードの控えは gas/form.gs。調べた決まりは、秘書の 活動/Web制作/鍵屋の依頼/リサーチ/GASのウェブアプリ_2026-11-28.md。
//
// ここに書く2つの値は、どちらもブラウザに渡る公開の値（秘密ではない）。
// メールアドレスとAPIキーは、GASのスクリプト プロパティにだけ置いている。

// GASのウェブアプリのURL（/exec）。コードを直したときは「デプロイを管理」→ 新しいバージョンで更新すれば、URLは変わらない
const GAS_URL =
  "https://script.google.com/macros/s/AKfycbxdSNwNnHocPz-Lz2OJSm8MPn13WSJMNbwFjpit1W3wR7qTKmynz6Oc9kPVoE4VJNME/exec";

// reCAPTCHA の鍵（Google Cloud のプロジェクト「fg-lock」）。本番の鍵（許可するドメインは fg-lock.okinan.com だけ）。
// GASのプロパティ RECAPTCHA_SITE_KEY と必ず同じにする（そろっていないと、すべて送れなくなる）。
// 手元（localhost）で試すときは、テスト用の鍵 6Lc2XzYuAAAAAE2aI3Aup1zqErKKngIJGEZCiwld（点数が0.1に固定・localhost可）に
// 替え、GASのプロパティも RECAPTCHA_SITE_KEY をテスト用の鍵に、SCORE_THRESHOLD を 0.1 にする（2026-11-30に試した形）
const RECAPTCHA_SITE_KEY = "6LcyXzYuAAAAAKVPpkmEQTTdnS0vvBA2tx9RMS35";

// GASの側と同じ名前にする（gas/form.gs の EXPECTED_ACTION）
const RECAPTCHA_ACTION = "contact";

// 写真は送る前に縮める（GASが受け取れる大きさに公式の上限が書かれていないため。長い辺1600px・JPEG）
const PHOTO_MAX_SIDE = 1600;
const PHOTO_QUALITY = 0.8;

export type SendResult = "ok" | "invalid" | "spam" | "error";

type Grecaptcha = {
  enterprise: {
    ready: (cb: () => void) => void;
    execute: (siteKey: string, options: { action: string }) => Promise<string>;
  };
};

declare global {
  interface Window {
    grecaptcha?: Grecaptcha;
  }
}

// reCAPTCHA の読み込み。ページを開いた時点では読まず、フォームに触れたときに読む（表示の速さのため）
let recaptchaLoading: Promise<Grecaptcha> | null = null;

export function loadRecaptcha(): Promise<Grecaptcha> {
  if (recaptchaLoading) return recaptchaLoading;
  recaptchaLoading = new Promise<Grecaptcha>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = `https://www.google.com/recaptcha/enterprise.js?render=${RECAPTCHA_SITE_KEY}`;
    script.async = true;
    script.onload = () => {
      const g = window.grecaptcha;
      if (!g) return reject(new Error("reCAPTCHA を読み込めませんでした"));
      g.enterprise.ready(() => resolve(g));
    };
    script.onerror = () => {
      recaptchaLoading = null; // 次に送るときに、もう一度読み込みを試す
      reject(new Error("reCAPTCHA を読み込めませんでした"));
    };
    document.head.appendChild(script);
  });
  return recaptchaLoading;
}

// 写真を縮めて、JPEGの base64（先頭の "data:image/jpeg;base64," は外す）にする
async function shrinkPhoto(file: File): Promise<{ type: string; data: string }> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const scale = Math.min(1, PHOTO_MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.naturalWidth * scale);
    canvas.height = Math.round(img.naturalHeight * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("写真を縮められませんでした");
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL("image/jpeg", PHOTO_QUALITY);
    return { type: "image/jpeg", data: dataUrl.slice(dataUrl.indexOf(",") + 1) };
  } finally {
    URL.revokeObjectURL(url);
  }
}

// フォームの中身を送る。電話番号は呼ぶ側で数字だけにしておく
export async function sendInquiry(form: FormData): Promise<SendResult> {
  try {
    const photos = await Promise.all(
      [form.get("photo1"), form.get("photo2")]
        .filter((f): f is File => f instanceof File && f.size > 0)
        .map(shrinkPhoto),
    );

    const g = await loadRecaptcha();
    const token = await g.enterprise.execute(RECAPTCHA_SITE_KEY, { action: RECAPTCHA_ACTION });

    // text/plain で送ると、ブラウザの事前確認（preflight）が起きず、CORSのエラーにならない。
    // GASの返事は別のURLへの転送を挟むが、fetch は既定で転送をたどる
    const res = await fetch(GAS_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({
        name: form.get("name"),
        phone: form.get("phone"),
        email: form.get("email"),
        message: form.get("message"),
        photos,
        token,
      }),
    });
    const result = (await res.json()) as { ok: boolean; reason?: SendResult };
    if (result.ok) return "ok";
    return result.reason === "invalid" || result.reason === "spam" ? result.reason : "error";
  } catch (err) {
    console.error(err);
    return "error";
  }
}
