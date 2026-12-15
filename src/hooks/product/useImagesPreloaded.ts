import { useEffect, useState } from "react";

import { UIItem } from "@/types/utils/insert-sorted";

export const useImagesPreloaded = (items: UIItem[]): boolean => {
  const [ready, setReady] = useState(false);

  // Склеиваем URL в строку, чтобы эффект не перезапускался при смене сортировки того же списка
  const imagesString = items.map((it) => it.image).join(",");

  useEffect(() => {
    if (!items.length) {
      setReady(false);
      return;
    }

    setReady(false);
    let cancelled = false;

    Promise.all(
      items.map(
        (it) =>
          new Promise<void>((resolve) => {
            const img = new window.Image();
            img.onload = () => resolve();
            img.onerror = () => resolve();
            img.src = it.image;
          }),
      ),
    ).then(() => {
      if (!cancelled) setReady(true);
    });

    return () => {
      cancelled = true;
    };
  }, [imagesString]);

  return ready;
};
