const SAMPLE_SIZE = 8;

export function sampleLuma(video: HTMLVideoElement): number {
  const canvas = document.createElement("canvas");
  canvas.width = SAMPLE_SIZE;
  canvas.height = SAMPLE_SIZE;
  const ctx = canvas.getContext("2d");
  if (!ctx) return 0;

  ctx.drawImage(video, 0, 0, SAMPLE_SIZE, SAMPLE_SIZE);
  const imageData = ctx.getImageData(0, 0, SAMPLE_SIZE, SAMPLE_SIZE);
  const pixels = imageData.data;

  let totalLuma = 0;
  const count = SAMPLE_SIZE * SAMPLE_SIZE;

  for (let i = 0; i < pixels.length; i += 4) {
    const r = pixels[i];
    const g = pixels[i + 1];
    const b = pixels[i + 2];
    totalLuma += 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  return totalLuma / count;
}
