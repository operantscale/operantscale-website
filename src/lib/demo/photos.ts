import { PHOTO_LIMITS } from "./model";

const LONGEST_SIDE = 1400;

export function photoProblem(file: File): string | null {
  if (!(PHOTO_LIMITS.types as readonly string[]).includes(file.type))
    return "Add a JPG, PNG or WebP photo.";
  if (file.size > PHOTO_LIMITS.originalBytes) return "That photo is over 15 MB. Try a smaller one.";
  return null;
}

/**
 * Redraws a photo at screen size as a JPEG and returns it base64 encoded. Besides saving data this
 * drops everything hidden in the original file, such as the place where it was taken.
 */
export async function preparePhoto(file: File): Promise<string> {
  const image = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, LONGEST_SIDE / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("No canvas");
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();
  for (const quality of [0.82, 0.6, 0.4]) {
    const base64 = canvas.toDataURL("image/jpeg", quality).split(",")[1] ?? "";
    if (base64.length * 0.75 <= PHOTO_LIMITS.bytes) return base64;
  }
  throw new Error("Photo is too large");
}
