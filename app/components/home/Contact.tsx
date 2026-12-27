"use client";

// お問い合わせフォーム。送信の中身は app/lib/inquiry.ts。
//   - 必須は「お名前・電話番号・お問い合わせ内容」の3つ。電話で折り返すため、メールは任意
//   - 未入力のまま送ろうとしたら、枠を赤くして、その下に赤字で知らせる（送らない）
//   - 電話番号は、ハイフンや全角の数字が入っても、こちらで直して受け付ける
//   - 写真は任意で2枚まで（鍵の種類で料金が変わるため）。読み込めない写真があれば、送らずにその写真の下で知らせる
//   - reCAPTCHA は、フォームに触れたときに読む（表示の速さのため）
//
// 送れなかったときは、スパムの判定・入力の不備・通信の失敗のどれでも同じ表示にし、電話のボタンを出す。
// reCAPTCHA は人をスパムと間違えることがあるので、「送れたふり」はしない（来ない折り返しを待たせてしまうため）。
// 「もう一度お試しください」も書かない（送り直しても判定はたいてい変わらず、電話の方が確実なため）。
//
// フォームはいつでも送れるが、対応は営業時間内のみ。「24時間対応」と読み違えられないよう、受付と対応を必ず並べて書く。

import { useEffect, useRef, useState, type ReactNode, type SubmitEvent } from "react";
import SectionTitle from "./SectionTitle";
import { loadRecaptcha, PHOTO_NAMES, preparePhotos, sendInquiry, type PhotoName } from "../../lib/inquiry";
import { PhoneLink } from "../PhoneLink";
import { PhoneIcon } from "../Icons";
import { SHOP_PHONE } from "../../lib/shopInfo";

// 入力欄の見た目。エラーのときだけ枠を赤くする
const INPUT =
  "t-body w-full border bg-white px-3.5 py-2.5 text-slate-900 outline-none focus:ring-2";
const INPUT_OK = "border-slate-300 focus:border-blue focus:ring-blue/20";
const INPUT_ERROR = "border-brand-red focus:border-brand-red focus:ring-brand-red/20";

type FieldName = "name" | "phone" | "email" | "message" | PhotoName;
type Errors = Partial<Record<FieldName, string>>;

// 電話番号を数字だけにする（全角の数字は半角に。ハイフン・空白・かっこは消す）
function normalizePhone(value: string) {
  return value
    .replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0))
    .replace(/\D/g, "");
}

// 入力を確かめて、問題のある欄ごとにメッセージを返す
function validate(form: FormData): Errors {
  const errors: Errors = {};
  const name = String(form.get("name") ?? "").trim();
  const phone = normalizePhone(String(form.get("phone") ?? ""));
  const email = String(form.get("email") ?? "").trim();
  const message = String(form.get("message") ?? "").trim();

  if (!name) errors.name = "お名前をご記入ください";

  if (!phone) errors.phone = "電話番号をご記入ください";
  // 日本の電話番号は0で始まる10桁（固定電話）か11桁（携帯電話）
  else if (!/^0\d{9,10}$/.test(phone))
    errors.phone = "電話番号をご確認ください（例：09012345678）";

  // メールは任意。書いてあるときだけ形を確かめる
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    errors.email = "メールアドレスをご確認ください";

  if (!message) errors.message = "お問い合わせ内容をご記入ください";

  for (const photoName of PHOTO_NAMES) {
    const file = form.get(photoName);
    if (file instanceof File && file.size > 0 && !file.type.startsWith("image/"))
      errors[photoName] = "写真の画像ファイルを選んでください";
  }

  return errors;
}

export default function Contact() {
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "failed">("idle");
  const doneRef = useRef<HTMLElement>(null);

  // 送れたら、「送信しました」が見える位置へ画面を移す（ゆっくり動かさず、すぐに）
  useEffect(() => {
    if (status === "done") doneRef.current?.scrollIntoView({ block: "start", behavior: "instant" });
  }, [status]);

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    const formElement = e.currentTarget;
    const form = new FormData(formElement);

    // 問題があれば、欄ごとのメッセージを出し、いちばん上の問題の欄へカーソルを移す。問題があったら true
    function showErrors(found: Errors) {
      setErrors(found);
      const first = Object.keys(found)[0];
      if (!first) return false;
      formElement.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return true;
    }

    if (showErrors(validate(form))) return;

    setStatus("sending");
    const { photos, unreadable } = await preparePhotos(form);
    if (
      showErrors(
        Object.fromEntries(
          unreadable.map((name) => [
            name,
            "この写真は読み込めませんでした。別の写真を選ぶか、写真なしで送信してください。",
          ]),
        ),
      )
    ) {
      setStatus("idle");
      return;
    }

    form.set("phone", normalizePhone(String(form.get("phone"))));
    setStatus((await sendInquiry(form, photos)) ? "done" : "failed");
  }

  // 入力し直したら、その欄のエラーを消す
  function clearError(field: FieldName) {
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  }

  if (status === "done") {
    return (
      <section ref={doneRef} id="contact" className="w-full bg-mist">
        <div className="mx-auto flex w-full max-w-2xl flex-col gap-8 px-5 py-16">
          <SectionTitle title="お問い合わせ" />
          <p className="t-body border-t-4 border-navy bg-white px-6 py-8 text-slate-900">
            送信しました。営業時間内に、お電話で折り返しご連絡します。
          </p>
        </div>
      </section>
    );
  }

  return (
    <section id="contact" className="w-full bg-mist">
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-8 px-5 py-16">
        <SectionTitle
          title="お問い合わせ"
          lead="フォームは24時間受付しています。ご返信・ご対応は営業時間内です。お急ぎの方はお電話ください"
        />
        <form
          noValidate
          onSubmit={handleSubmit}
          onFocus={() => loadRecaptcha().catch(() => {})}
          className="flex flex-col gap-5 border-t-4 border-navy bg-white px-6 py-8"
        >
          <p className="t-note text-slate-600">
            <span className="text-brand-red">※</span>は必須項目です
          </p>

          <Field label="お名前" required error={errors.name} htmlFor="contact-name">
            <input
              id="contact-name"
              name="name"
              type="text"
              autoComplete="name"
              placeholder="山田 太郎"
              aria-invalid={!!errors.name}
              aria-describedby={errors.name ? "contact-name-error" : undefined}
              onChange={() => clearError("name")}
              className={`${INPUT} ${errors.name ? INPUT_ERROR : INPUT_OK}`}
            />
          </Field>

          <Field
            label="電話番号"
            required
            hint="ハイフン不要"
            error={errors.phone}
            htmlFor="contact-phone"
          >
            <input
              id="contact-phone"
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="09012345678"
              aria-invalid={!!errors.phone}
              aria-describedby={errors.phone ? "contact-phone-error" : undefined}
              onChange={() => clearError("phone")}
              className={`${INPUT} ${errors.phone ? INPUT_ERROR : INPUT_OK}`}
            />
          </Field>

          <Field label="メールアドレス" error={errors.email} htmlFor="contact-email">
            <input
              id="contact-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="yamada@example.com"
              aria-invalid={!!errors.email}
              aria-describedby={errors.email ? "contact-email-error" : undefined}
              onChange={() => clearError("email")}
              className={`${INPUT} ${errors.email ? INPUT_ERROR : INPUT_OK}`}
            />
          </Field>

          <Field label="お問い合わせ内容" required error={errors.message} htmlFor="contact-message">
            <textarea
              id="contact-message"
              name="message"
              rows={5}
              placeholder="玄関の鍵をなくしてしまい、家に入れません"
              aria-invalid={!!errors.message}
              aria-describedby={errors.message ? "contact-message-error" : undefined}
              onChange={() => clearError("message")}
              className={`${INPUT} ${errors.message ? INPUT_ERROR : INPUT_OK}`}
            />
          </Field>

          <Field label="写真（2枚まで）" htmlFor="contact-photo1">
            <p className="t-note font-normal text-slate-600">
              鍵穴・お手持ちの鍵・ドア全体などの写真を添付いただくと、料金の目安をより正確にお伝えできます
            </p>
            {PHOTO_NAMES.map((name, i) => (
              <PhotoInput
                key={name}
                id={`contact-${name}`}
                name={name}
                label={`写真${i + 1}`}
                error={errors[name]}
                onChange={() => clearError(name)}
              />
            ))}
          </Field>

          {status === "failed" && (
            <div
              role="alert"
              className="flex flex-col items-center gap-3 border border-brand-red bg-red-50 px-4 py-4"
            >
              <p className="t-body text-brand-red">
                申し訳ありません。送信できませんでした。お手数ですが、お電話でご連絡ください。
              </p>
              <PhoneLink className="flex items-center gap-2 bg-brand-red px-6 py-3 font-bold text-white transition hover:brightness-110">
                <PhoneIcon className="h-5 w-5" />
                {SHOP_PHONE}
              </PhoneLink>
            </div>
          )}

          <p className="t-note text-slate-600">
            ご入力いただいた情報と写真は、お問い合わせへのご連絡・お見積りのために使用します。
          </p>

          <button
            type="submit"
            disabled={status === "sending"}
            className="t-body mt-1 bg-brand-red px-6 py-3.5 font-bold text-white transition hover:brightness-110 disabled:opacity-60"
          >
            {status === "sending" ? "送信しています…" : "この内容で送信する"}
          </button>
        </form>
        <p className="t-body font-bold text-brand-red-text">
          緊急の作業につきましては、お電話にてお問い合わせください。
        </p>
      </div>
    </section>
  );
}

// 写真1枚分の欄。選んだ写真の小さな見本と「取り消す」ボタンを出す。
// ブラウザが出す文字は種類によって長く、狭い画面で見切れるので、本物のファイル欄は見えなくして、ボタンと文字を自分で描く。
// 長いファイル名は1行に収め、はみ出す分を「…」で省く。
function PhotoInput({
  id,
  name,
  label,
  error,
  onChange,
}: {
  id: string;
  name: string;
  label: string;
  error?: string;
  onChange: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);

  // 見本の画像は一時的なURLで見せる。差し替え・取り消しのときに古いURLを片付ける
  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  function handleChange() {
    const file = inputRef.current?.files?.[0];
    setPreview(file && file.type.startsWith("image/") ? URL.createObjectURL(file) : null);
    setFileName(file ? file.name : null);
    onChange();
  }

  function handleClear() {
    if (inputRef.current) inputRef.current.value = "";
    setPreview(null);
    setFileName(null);
    onChange();
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      {/* 本物のファイル欄。見えなくするだけで、キーボードや読み上げからは使える */}
      <input
        ref={inputRef}
        id={id}
        name={name}
        type="file"
        accept="image/*"
        aria-label={label}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
        onChange={handleChange}
        className="peer sr-only"
      />
      <label
        htmlFor={id}
        aria-hidden="true"
        className="t-note shrink-0 cursor-pointer border border-slate-300 bg-mist px-3 py-1.5 font-bold text-navy peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-navy"
      >
        ファイルを選択
      </label>
      <span className="t-note min-w-0 flex-1 basis-0 truncate font-normal text-slate-700">
        {fileName ?? "ファイル未選択"}
      </span>
      {/* 見本と「取り消す」は一組にする。狭い画面では、ばらばらに折り返さず、そろって2行目に並ぶ */}
      {fileName && (
        <div className="flex items-center gap-3">
          {/* 見本は画像のときだけ。選んだ人の端末の中だけの画像なので、next/image ではなく img を使う */}
          {preview && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt={`${label}の見本`} className="h-14 w-14 border border-slate-300 object-cover" />
          )}
          <button
            type="button"
            onClick={handleClear}
            className="t-note border border-slate-300 bg-white px-3 py-1.5 font-bold text-slate-700 hover:bg-mist"
          >
            取り消す
          </button>
        </div>
      )}
      <ErrorText id={id} error={error} className="basis-full" />
    </div>
  );
}

// 1つの項目（見出し・必須か任意か・補足・入力欄・エラー）をまとめた部品
function Field({
  label,
  required = false,
  hint,
  error,
  htmlFor,
  children,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  htmlFor: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="t-body font-bold text-navy">
        {label}
        {required ? (
          <span className="ml-1 text-brand-red">※</span>
        ) : (
          <span className="t-note ml-1.5 font-normal text-slate-500">（任意）</span>
        )}
        {hint && <span className="t-note ml-2 font-normal text-slate-500">{hint}</span>}
      </label>
      {children}
      <ErrorText id={htmlFor} error={error} />
    </div>
  );
}

// 欄の下に出す赤字のメッセージ。問題がなければ何も出さない
function ErrorText({ id, error, className = "" }: { id: string; error?: string; className?: string }) {
  if (!error) return null;
  return (
    <p id={`${id}-error`} className={`t-note font-bold text-brand-red ${className}`}>
      {error}
    </p>
  );
}
