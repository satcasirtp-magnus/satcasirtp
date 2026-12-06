(() => {
  const carousel = document.querySelector('[data-carousel]');
  if (!carousel) return;

  const track = carousel.querySelector('[data-carousel-track]');
  const slides = [...track.children];
  const previousButton = carousel.querySelector('[data-carousel-prev]');
  const nextButton = carousel.querySelector('[data-carousel-next]');
  const currentLabel = carousel.querySelector('[data-carousel-current]');
  const totalLabel = carousel.querySelector('[data-carousel-total]');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let updateScheduled = false;

  totalLabel.textContent = String(slides.length);

  const slideStep = () => slides[1].offsetLeft - slides[0].offsetLeft;
  const maxScroll = () => track.scrollWidth - track.clientWidth;

  const updateControls = () => {
    updateScheduled = false;
    const position = track.scrollLeft;
    const visibleIndex = Math.min(slides.length - 1, Math.round(position / slideStep()));
    currentLabel.textContent = String(visibleIndex + 1);
    previousButton.disabled = position <= 1;
    nextButton.disabled = position >= maxScroll() - 1;
  };

  const scheduleUpdate = () => {
    if (updateScheduled) return;
    updateScheduled = true;
    requestAnimationFrame(updateControls);
  };

  const moveBy = (direction) => {
    track.scrollBy({
      left: direction * slideStep(),
      behavior: reducedMotion.matches ? 'auto' : 'smooth',
    });
  };

  previousButton.addEventListener('click', () => moveBy(-1));
  nextButton.addEventListener('click', () => moveBy(1));
  track.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate);
  updateControls();
})();
