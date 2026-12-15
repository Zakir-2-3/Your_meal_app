import { CroppedAreaPixels } from "@/types/hooks/avatar-upload";

const AVATAR_SIZE = 330;

const createImage = (url: string): Promise<HTMLImageElement> => {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = (err) => reject(err);
    image.crossOrigin = "anonymous";
    image.src = url;
  });
};

export const getCroppedImg = async (
  imageSrc: string,
  pixelCrop: CroppedAreaPixels,
  type: "blob" | "base64" = "blob",
): Promise<Blob | string> => {
  const image = await createImage(imageSrc);

  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Failed to get 2D canvas context");
  }

  canvas.width = AVATAR_SIZE;
  canvas.height = AVATAR_SIZE;

  // Обрезаем изображение по кругу перед отрисовкой
  ctx.beginPath();
  ctx.arc(AVATAR_SIZE / 2, AVATAR_SIZE / 2, AVATAR_SIZE / 2, 0, 2 * Math.PI);
  ctx.closePath();
  ctx.clip();

  ctx.drawImage(
    image,
    pixelCrop.x,
    pixelCrop.y,
    pixelCrop.width,
    pixelCrop.height,
    0,
    0,
    AVATAR_SIZE,
    AVATAR_SIZE,
  );

  if (type === "blob") {
    return new Promise((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error("Canvas toBlob failed"));
      }, "image/jpeg");
    });
  }

  return canvas.toDataURL("image/jpeg");
};
