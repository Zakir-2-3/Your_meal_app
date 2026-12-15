import { SmoothScrollOptions } from "@/types/utils/smooth-scroll";

export const smoothScrollTo = ({
  targetY,
  duration = 800,
  onComplete,
}: SmoothScrollOptions) => {
  const start = window.scrollY;
  const distance = targetY - start;

  // Если скроллить не нужно — выходим
  if (Math.abs(distance) < 10) {
    onComplete?.();
    return;
  }

  const startTime = performance.now();

  const easeInOutCubic = (t: number) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  const animate = (currentTime: number) => {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const ease = easeInOutCubic(progress);

    window.scrollTo(0, start + distance * ease);

    if (progress < 1) {
      requestAnimationFrame(animate);
    } else {
      onComplete?.();
    }
  };

  requestAnimationFrame(animate);
};
