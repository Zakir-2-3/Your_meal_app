const ANIMATION_DURATION_MS = 300;

export const animateRemoveFavorite = (
  element: HTMLElement,
  onComplete: () => void,
) => {
  const startTime = performance.now();

  const animate = (now: number) => {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / ANIMATION_DURATION_MS, 1);

    // Кривая плавности easeInOutCubic
    const ease =
      progress < 0.5
        ? 4 * progress * progress * progress
        : 1 - Math.pow(-2 * progress + 2, 3) / 2;

    element.style.opacity = String(1 - ease);
    element.style.transform = `scale(${1 - ease})`;

    if (progress < 1) {
      requestAnimationFrame(animate);
    } else {
      onComplete();
    }
  };

  requestAnimationFrame(animate);
};
