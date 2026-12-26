// 職人が写っている写真の右下に添える「写真はイメージです」。

export default function ImageNote() {
  return (
    <span className="t-note absolute right-0 bottom-0 bg-black/55 px-2 py-0.5 text-white">
      写真はイメージです
    </span>
  );
}
