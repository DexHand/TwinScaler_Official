document.querySelectorAll('.task-carousel').forEach((carousel) => {
  const track = carousel.querySelector('.carousel-track');
  const slides = [...carousel.querySelectorAll('.task-slide')];
  const videos = slides.map((slide) => slide.querySelector('video'));
  const dots = [...carousel.querySelectorAll('.task-dot')];
  const previous = carousel.querySelector('.previous-task');
  const next = carousel.querySelector('.next-task');
  const counter = carousel.querySelector('.task-counter');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let activeIndex = -1;
  let visible = false;
  let scrollTimer;

  function playCurrentVideo() {
    if (!visible || activeIndex < 0) return;
    const video = videos[activeIndex];
    if (!video.hasAttribute('src')) {
      video.src = video.dataset.src;
      video.load();
    }
    video.play().catch(() => {
      // Native controls remain available if the browser blocks autoplay.
    });
  }

  function activate(index) {
    if (index === activeIndex) return;
    activeIndex = index;
    slides.forEach((slide, position) => {
      const selected = position === index;
      slide.inert = !selected;
      slide.setAttribute('aria-hidden', String(!selected));
      if (selected) {
        dots[position].setAttribute('aria-current', 'true');
      } else {
        dots[position].removeAttribute('aria-current');
        videos[position].pause();
        if (videos[position].hasAttribute('src')) {
          videos[position].removeAttribute('src');
          videos[position].load();
        }
      }
    });
    previous.disabled = index === 0;
    next.disabled = index === slides.length - 1;
    counter.textContent = `${index + 1} / ${slides.length}`;
    carousel.dataset.activeTask = slides[index].dataset.task;
    playCurrentVideo();
  }

  function show(index, behavior = 'smooth') {
    index = Math.max(0, Math.min(slides.length - 1, index));
    activate(index);
    track.scrollTo({
      left: index * track.clientWidth,
      behavior: reducedMotion.matches ? 'instant' : behavior,
    });
  }

  previous.addEventListener('click', () => show(activeIndex - 1));
  next.addEventListener('click', () => show(activeIndex + 1));
  dots.forEach((dot, index) => {
    dot.title = slides[index].querySelector('.task-label').textContent;
    dot.addEventListener('click', () => show(index));
  });

  track.addEventListener('scroll', () => {
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => {
      const index = Math.round(track.scrollLeft / track.clientWidth);
      activate(Math.max(0, Math.min(slides.length - 1, index)));
    }, 150);
  }, { passive: true });

  carousel.addEventListener('keydown', (event) => {
    if (event.target.closest('video')) return;
    const destinations = {
      ArrowLeft: activeIndex - 1,
      ArrowRight: activeIndex + 1,
      Home: 0,
      End: slides.length - 1,
    };
    if (Object.hasOwn(destinations, event.key)) {
      event.preventDefault();
      show(destinations[event.key]);
    }
  });

  new ResizeObserver(() => {
    clearTimeout(scrollTimer);
    if (activeIndex >= 0) show(activeIndex, 'instant');
  }).observe(track);

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) playCurrentVideo();
    else videos.forEach((video) => video.pause());
  }, { threshold: 0.15 }).observe(carousel);

  show(Number(carousel.dataset.defaultIndex), 'instant');
});
