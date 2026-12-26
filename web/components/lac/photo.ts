// Ảnh máy chụp thường quá lớn: thu cạnh dài về 1600 px, JPEG. Không thu được thì gửi nguyên.
export async function shrink(file: File, side = 1600): Promise<Blob> {
  try {
    const img = await createImageBitmap(file);
    const scale = Math.min(1, side / Math.max(img.width, img.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(img.width * scale));
    canvas.height = Math.max(1, Math.round(img.height * scale));
    canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
    img.close();
    const out = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.85));
    return out ?? file;
  } catch { return file; }
}
