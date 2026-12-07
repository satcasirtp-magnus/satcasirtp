(() => {
  const triggers = [...document.querySelectorAll('.polaroid-open, .vales-open')];
  const viewer = document.getElementById('photo-viewer');
  if (!triggers.length || !viewer || typeof viewer.showModal !== 'function') return;

  const viewerImage = document.getElementById('viewer-image');
  const viewerCaption = document.getElementById('viewer-caption');
  const viewerCount = document.getElementById('viewer-count');
  let currentIndex = 0;
  let lastTrigger = null;

  const showPhoto = (index) => {
    currentIndex = (index + triggers.length) % triggers.length;
    const trigger = triggers[currentIndex];
    const thumbnail = trigger.querySelector('img');
    viewerImage.src = thumbnail.getAttribute('src');
    viewerImage.alt = thumbnail.alt;
    viewerImage.style.aspectRatio = `${thumbnail.getAttribute('width')} / ${thumbnail.getAttribute('height')}`;
    viewerCaption.textContent = trigger.dataset.caption || trigger.closest('.polaroid').querySelector('figcaption').textContent;
    viewerCount.textContent = `${currentIndex + 1} / ${triggers.length}`;
  };

  triggers.forEach((trigger, index) => {
    trigger.addEventListener('click', () => {
      lastTrigger = trigger;
      showPhoto(index);
      viewer.showModal();
    });
  });

  viewer.querySelector('[data-viewer-prev]').addEventListener('click', () => showPhoto(currentIndex - 1));
  viewer.querySelector('[data-viewer-next]').addEventListener('click', () => showPhoto(currentIndex + 1));
  viewer.querySelector('[data-viewer-close]').addEventListener('click', () => viewer.close());

  viewer.addEventListener('click', (event) => {
    if (event.target === viewer) viewer.close();
  });

  viewer.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') showPhoto(currentIndex - 1);
    if (event.key === 'ArrowRight') showPhoto(currentIndex + 1);
  });

  viewer.addEventListener('close', () => lastTrigger?.focus());
})();
