document.querySelectorAll('.baseline-video, .scaling-video').forEach((video) => {
  new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      if (!video.hasAttribute('src')) {
        video.src = video.dataset.src;
        video.load();
      }
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  }, { threshold: 0.15 }).observe(video);
});
