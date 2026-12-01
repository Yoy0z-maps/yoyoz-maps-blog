// Resize before upload; never send the original photo to the server.
export async function compressGuestbookImage(file: File): Promise<string> {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 20 * 1024 * 1024) throw new Error("image");
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const side = Math.min(image.naturalWidth, image.naturalHeight);
    let scale = Math.min(1, 256 / side);
    const canvas = document.createElement("canvas");
    for (let pass = 0; pass < 5; pass++) {
      canvas.width = Math.max(1, Math.round(side * scale));
      canvas.height = Math.max(1, Math.round(side * scale));
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("image");
      ctx.drawImage(image, (image.naturalWidth - side) / 2, (image.naturalHeight - side) / 2, side, side, 0, 0, canvas.width, canvas.height);
      const result = canvas.toDataURL("image/webp", 0.78 - pass * 0.08);
      if (result.startsWith("data:image/webp;base64,") && result.length < 340000) return result;
      scale *= 0.8;
    }
    throw new Error("image");
  } finally { URL.revokeObjectURL(url); }
}
