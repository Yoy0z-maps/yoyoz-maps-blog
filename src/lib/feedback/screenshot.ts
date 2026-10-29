import { FEEDBACK_SCREENSHOT_BYTES } from "@/constant/feedback";

// Each pass trades resolution for size; screenshots usually fit on the first.
const PASSES = [
  [1920, 0.82],
  [1440, 0.72],
  [1080, 0.62],
] as const;

// Re-encodes in the browser: keeps uploads small and drops EXIF data such as location.
export async function compressScreenshot(file: File): Promise<Blob> {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const { naturalWidth: width, naturalHeight: height } = image;
    for (const [edge, quality] of PASSES) {
      const scale = Math.min(1, edge / Math.max(width, height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      const context = canvas.getContext("2d");
      if (!context) break;
      // JPEG has no alpha; paint transparent PNG areas white instead of black.
      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", quality),
      );
      if (blob && blob.size <= FEEDBACK_SCREENSHOT_BYTES) return blob;
    }
    throw new Error("Screenshot is too large after compression");
  } finally {
    URL.revokeObjectURL(url);
  }
}
