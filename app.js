(() => {
  const gallery = document.getElementById('gallery');
  const cards = Array.from(gallery.querySelectorAll('.card'));
  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lbImg');
  const lbLabel = document.getElementById('lbLabel');
  const closeBtn = document.getElementById('close');
  const prevBtn = document.getElementById('prev');
  const nextBtn = document.getElementById('next');
  const filterBtns = Array.from(document.querySelectorAll('.filter-btn'));

  let currentIndex = 0;
  let visibleCards = cards.slice(); // cards currently visible (after filter)

  // build an array of images for navigation (updated when filtering)
  function rebuildVisible() {
    visibleCards = Array.from(gallery.querySelectorAll('.card:not([hidden])'));
  }

  // open lightbox at given card element
  function openLightbox(cardEl) {
    const img = cardEl.querySelector('img');
    currentIndex = visibleCards.indexOf(cardEl);
    lbImg.src = img.src;
    lbImg.alt = img.alt || '';
    lbLabel.textContent = cardEl.dataset.category || '';
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden','false');
    // focus for keyboard UX
    closeBtn.focus();
  }

  function closeLightbox() {
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden','true');
    lbImg.src = '';
  }

  function showAtIndex(i) {
    if (visibleCards.length === 0) return;
    // wrap around
    currentIndex = (i + visibleCards.length) % visibleCards.length;
    const card = visibleCards[currentIndex];
    const img = card.querySelector('img');
    // add simple transition
    lbImg.style.opacity = 0;
    setTimeout(()=> {
      lbImg.src = img.src;
      lbImg.alt = img.alt || '';
      lbLabel.textContent = card.dataset.category || '';
      lbImg.style.opacity = 1;
    }, 150);
  }

  function next() { showAtIndex(currentIndex + 1); }
  function prev() { showAtIndex(currentIndex - 1); }

  // attach click to gallery cards
  cards.forEach(card => {
    card.addEventListener('click', () => {
      rebuildVisible(); // update visible set in case filter changed
      openLightbox(card);
    });
  });

  closeBtn.addEventListener('click', closeLightbox);
  nextBtn.addEventListener('click', ()=>{ next(); });
  prevBtn.addEventListener('click', ()=>{ prev(); });

  // keyboard navigation
  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'ArrowRight') next();
    if (e.key === 'ArrowLeft') prev();
    if (e.key === 'Escape') closeLightbox();
  });

  // close when clicking outside the image
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  // filtering
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      // update button active state
      filterBtns.forEach(b=>b.classList.remove('active'));
      btn.classList.add('active');

      cards.forEach(c => {
        if (filter === 'all' || c.dataset.category === filter) {
          c.hidden = false;
          c.classList.add('fade-in');
        } else {
          c.hidden = true;
        }
      });
      rebuildVisible();
    });
  });

  // touch support: swipe left/right on lightbox image (simple)
  let startX = null;
  lbImg.addEventListener('touchstart', e => startX = e.touches[0].clientX);
  lbImg.addEventListener('touchend', e => {
    if (!startX) return;
    const endX = e.changedTouches[0].clientX;
    const diff = endX - startX;
    if (Math.abs(diff) > 40) {
      if (diff < 0) next(); else prev();
    }
    startX = null;
  });

})();

