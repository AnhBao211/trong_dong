// =====================================================================
//  Tương tác trang giới thiệu kiểu Wiki – Mục lục dính & Lightbox ảnh
// =====================================================================
(function () {
  // 1. Đánh dấu mục đang đọc trên Mục lục bên trái
  const tocLinks = Array.from(document.querySelectorAll('.toc-aside .toc-list a'));
  const sections = tocLinks
    .map(a => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

  if (sections.length && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const id = '#' + entry.target.id;
            tocLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === id));
          }
        });
      },
      { rootMargin: '-18% 0px -70% 0px', threshold: 0 }
    );
    sections.forEach(sec => observer.observe(sec));
  }

  // Đóng mục lục mobile sau khi chọn mục
  const mobileToc = document.getElementById('mobile-toc');
  if (mobileToc) {
    mobileToc.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => { mobileToc.open = false; });
    });
  }

  // 2. Lightbox phóng to ảnh minh họa
  const lb = document.getElementById('lightbox');
  const lbImg = document.getElementById('lb-img');
  const lbCap = document.getElementById('lb-cap');
  const lbClose = document.getElementById('lb-close');

  function openLightbox(src, caption) {
    lbImg.src = src;
    lbImg.alt = caption || '';
    lbCap.textContent = caption || '';
    lb.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function closeLightbox() {
    lb.classList.remove('open');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('[data-zoom]').forEach(img => {
    img.addEventListener('click', () => {
      openLightbox(img.src, img.dataset.caption || img.alt);
    });
  });

  if (lbClose) lbClose.addEventListener('click', closeLightbox);
  if (lb) {
    lb.addEventListener('click', e => {
      if (e.target === lb) closeLightbox();
    });
  }
  window.addEventListener('keydown', e => {
    if (e.key === 'Escape' && lb && lb.classList.contains('open')) closeLightbox();
  });

  // 3. Nút quay lên đầu trang
  const btnTop = document.getElementById('btn-top');
  if (btnTop) {
    window.addEventListener('scroll', () => {
      btnTop.classList.toggle('show', window.scrollY > 420);
    }, { passive: true });
    btnTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }
})();
