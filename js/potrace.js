// ==========================
// 簡易 Potrace（自作）
// Canvas → SVG 変換
// ==========================
const SimplePotrace = {
  canvas: null,
  ctx: null,

  loadImageFromCanvas(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
  },

  getSVG() {
    const { width, height } = this.canvas;
    const imageData = this.ctx.getImageData(0, 0, width, height);
    const data = imageData.data;

    let paths = "";

    // ピクセルをスキャン
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const i = (y * width + x) * 4;
        const value = data[i]; // Rだけ見ればOK（白黒なので）

        // 黒ピクセルならSVGのrectを追加
        if (value === 0) {
          paths += `<rect x="${x}" y="${y}" width="1" height="1" />`;
        }
      }
    }

    // SVG生成
    return `
<svg xmlns="http://www.w3.org/2000/svg"
     viewBox="0 0 ${width} ${height}"
     fill="#c40000">
  ${paths}
</svg>
    `;
  }
};
