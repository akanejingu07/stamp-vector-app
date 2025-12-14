// ==========================
// 要素の取得
// ==========================
const uploadInput = document.getElementById("upload");
const thresholdInput = document.getElementById("threshold");
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
const downloadBtn = document.getElementById("download");

// 元画像を保持（スライダー変更時に再処理するため）
let originalImage = null;

// ==========================
// 画像アップロード処理
// ==========================
uploadInput.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const img = new Image();
  img.onload = () => {
    // Canvasサイズを画像に合わせる
    canvas.width = img.width;
    canvas.height = img.height;

    // 描画
    ctx.drawImage(img, 0, 0);

    // 元画像を保存
    originalImage = img;

    // 初期状態で二値化
    applyThreshold();
  };

  img.src = URL.createObjectURL(file);
});

// ==========================
// 二値化（ハンコ風）処理
// ==========================
function applyThreshold() {
  if (!originalImage) return;

  // 元画像を再描画
  ctx.drawImage(originalImage, 0, 0);

  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;
  const threshold = Number(thresholdInput.value);

  for (let i = 0; i < data.length; i += 4) {
    // グレースケール化
    const gray = (data[i] + data[i + 1] + data[i + 2]) / 3;

    // 二値化
    const value = gray < threshold ? 0 : 255;

    data[i] = value;     // R
    data[i + 1] = value; // G
    data[i + 2] = value; // B
  }

  ctx.putImageData(imageData, 0, 0);
}

// ==========================
// スライダー変更時
// ==========================
thresholdInput.addEventListener("input", () => {
  applyThreshold();
});

// ==========================
// SVGダウンロード（Potrace使用）
// ==========================
downloadBtn.addEventListener("click", () => {
  if (!originalImage) return;

  // Canvas → SVG
  SimplePotrace.loadImageFromCanvas(canvas);
  let svg = SimplePotrace.getSVG(1);

  if (!svg) {
    alert("SVGが生成できていません");
    return;
  }

  // ===== ハンコ風加工 =====
  svg = svg.replace(/fill="black"/g, 'fill="#c40000"');
  svg = svg.replace(/fill="#000000"/g, 'fill="#c40000"');

  // 白背景削除
  svg = svg.replace(/<rect[^>]*fill="white"[^>]*>/g, "");

  // 少し透過
  svg = svg.replace(
    /fill="#c40000"/g,
    'fill="#c40000" fill-opacity="0.9"'
  );

  // かすれ風
  svg = svg.replace(
    /<path /g,
    '<path stroke="#c40000" stroke-width="0.5" '
  );

  // ===== ダウンロード =====
  const blob = new Blob([svg], { type: "image/svg+xml" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = "stamp_red.svg";
  a.click();

  URL.revokeObjectURL(url);
});
