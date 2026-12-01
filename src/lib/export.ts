/**
 * Download a rendered <svg> as a standalone SVG or PNG file.
 * Palette colours come from CSS classes, so they are resolved and inlined first.
 */

const STYLE_PROPS = ["fill", "stroke", "font-family", "font-size", "font-weight"] as const;

function standaloneSvg(
  svg: SVGSVGElement,
  pixelWidth?: number,
): { markup: string; w: number; h: number } {
  const clone = svg.cloneNode(true) as SVGSVGElement;
  const src = [svg, ...svg.querySelectorAll("*")];
  const dst = [clone, ...clone.querySelectorAll("*")];
  src.forEach((el, i) => {
    const target = dst[i] as SVGElement;
    const cs = getComputedStyle(el);
    const style = STYLE_PROPS.map((p) => `${p}:${cs.getPropertyValue(p)}`).join(";");
    target.setAttribute("style", style);
    target.removeAttribute("class");
  });
  const vb = svg.viewBox.baseVal;
  const w = pixelWidth ?? Math.round(vb.width * 10);
  const h = Math.round((w * vb.height) / vb.width);
  clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  clone.setAttribute("width", String(w));
  clone.setAttribute("height", String(h));
  return { markup: new XMLSerializer().serializeToString(clone), w, h };
}

function download(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadSvg(svg: SVGSVGElement, filename: string) {
  const { markup } = standaloneSvg(svg);
  download(new Blob([markup], { type: "image/svg+xml" }), `${filename}.svg`);
}

export async function downloadPng(svg: SVGSVGElement, filename: string, pixelWidth = 2400) {
  const { markup, w, h } = standaloneSvg(svg, pixelWidth);
  const url = URL.createObjectURL(new Blob([markup], { type: "image/svg+xml" }));
  try {
    const img = new Image();
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("Could not render the panel image"));
      img.src = url;
    });
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas is not available");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/png"));
    if (!blob) throw new Error("Could not create the PNG");
    download(blob, `${filename}.png`);
  } finally {
    URL.revokeObjectURL(url);
  }
}
