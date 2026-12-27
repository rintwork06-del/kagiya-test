// お問い合わせフォームの送信。
// サイト（ブラウザ）→ GAS（Google Apps Script）のウェブアプリへ直接送る。
// GASの側のコードの控えは gas/form.gs。
//
// ここに書く2つの値は、どちらもブラウザに渡る公開の値（秘密ではない）。
// メールアドレスとAPIキーは、GASのスクリプト プロパティにだけ置いている。

// GASのウェブアプリのURL（/exec）。コードを直したときは「デプロイを管理」→ 新しいバージョンで更新すれば、URLは変わらない
const GAS_URL =
  "https://script.google.com/macros/s/AKfycbxdSNwNnHocPz-Lz2OJSm8MPn13WSJMNbwFjpit1W3wR7qTKmynz6Oc9kPVoE4VJNME/exec";

// reCAPTCHA の鍵（Google Cloud のプロジェクト「fg-lock」）。本番の鍵（許可するドメインは fg-lock.okinan.com だけ）。
// GASのプロパティ RECAPTCHA_SITE_KEY と必ず同じにする（そろっていないと、すべて送れなくなる）。

const RECAPTCHA_SITE_KEY = "6LcyXzYuAAAAAKVPpkmEQTTdnS0vvBA2tx9RMS35";

// GASの側と同じ名前にする（gas/form.gs の EXPECTED_ACTION）
const RECAPTCHA_ACTION = "contact";

// 写真は送る前に縮める（GASが受け取れる大きさに公式の上限が書かれていないため。長い辺1600px・JPEG）
const PHOTO_MAX_SIDE = 1600;
const PHOTO_QUALITY = 0.8;

// 写真の欄の名前（2枚まで）
export const PHOTO_NAMES = ["photo1", "photo2"] as const;
export type PhotoName = (typeof PHOTO_NAMES)[number];

type Photo = { type: string; data: string };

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
async function shrinkPhoto(file: File): Promise<Photo> {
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

// 選ばれた写真を、送れる形にする。読み込めなかった写真は、欄の名前を unreadable に入れて返す
export async function preparePhotos(
  form: FormData,
): Promise<{ photos: Photo[]; unreadable: PhotoName[] }> {
  const photos: Photo[] = [];
  const unreadable: PhotoName[] = [];
  for (const name of PHOTO_NAMES) {
    const file = form.get(name);
    if (!(file instanceof File) || file.size === 0) continue;
    try {
      photos.push(await shrinkPhoto(file));
    } catch (err) {
      console.error(err);
      unreadable.push(name);
    }
  }
  return { photos, unreadable };
}

// フォームの中身と写真を送り、送れたら true を返す。電話番号は呼ぶ側で数字だけにしておく
export async function sendInquiry(form: FormData, photos: Photo[]): Promise<boolean> {
  try {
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
    const result = (await res.json()) as { ok: boolean };
    return result.ok;
  } catch (err) {
    console.error(err);
    return false;
  }
}
