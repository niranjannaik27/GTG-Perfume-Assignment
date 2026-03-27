/* =============================================
   GTG PERFUMES — MAIN.JS
   ============================================= */

document.addEventListener('DOMContentLoaded', () => {

  /* ── 1. HAMBURGER MENU ─────────────────────── */
  const hamburger = document.getElementById('hamburger');
  const navMenu   = document.getElementById('navMenu');

  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navMenu.classList.toggle('open');
  });

  // Close on outside click
  document.addEventListener('click', (e) => {
    if (!hamburger.contains(e.target) && !navMenu.contains(e.target)) {
      hamburger.classList.remove('active');
      navMenu.classList.remove('open');
    }
  });

  // Dropdown toggle on mobile
  document.querySelectorAll('.has-dropdown').forEach(item => {
    item.querySelector('a').addEventListener('click', (e) => {
      if (window.innerWidth <= 1024) {
        e.preventDefault();
        item.classList.toggle('open');
      }
    });
  });


  /* ── 2. GALLERY ───────────────────────────── */
  const slides  = document.querySelectorAll('.gallery__slide');
  const thumbs  = document.querySelectorAll('.gallery__thumb');
  const dots    = document.querySelectorAll('.gallery__dot');
  const prevBtn = document.getElementById('galleryPrev');
  const nextBtn = document.getElementById('galleryNext');
  let current   = 0;

  // All images (slides + extras for thumbs 4-7 reuse existing)
  const allImages = [
    'https://images.unsplash.com/photo-1541643600914-78b084683702?w=600&q=80',
    'https://images.unsplash.com/photo-1587017539504-67cfbddac569?w=600&q=80',
    'https://images.unsplash.com/photo-1594913428693-0d3a98e53c4e?w=600&q=80',
    'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=600&q=80',
    'https://images.unsplash.com/photo-1516975080664-ed2fc6a32937?w=600&q=80',
    'https://images.unsplash.com/photo-1547887538-047f814e4f5e?w=600&q=80',
    'https://images.unsplash.com/photo-1615634260167-c8cdede054de?w=600&q=80',
    'https://images.unsplash.com/photo-1608528577891-eb055944f2e7?w=600&q=80',
  ];

  function goToSlide(index) {
    const total = thumbs.length;
    current = (index + total) % total;

    // Update main image
    const mainImg = document.querySelector('.gallery__slides img.active') ||
                    document.querySelector('.gallery__slide.active');
    document.querySelectorAll('.gallery__slide').forEach(s => s.classList.remove('active'));

    // If within slides, show that slide; otherwise update slide 0's src
    if (current < slides.length) {
      slides[current].classList.add('active');
    } else {
      slides[0].src = allImages[current];
      slides[0].classList.add('active');
    }

    // Dots (only 4)
    dots.forEach((d, i) => d.classList.toggle('active', i === current % 4));

    // Thumbs
    thumbs.forEach((t, i) => t.classList.toggle('active', i === current));
  }

  prevBtn.addEventListener('click', () => goToSlide(current - 1));
  nextBtn.addEventListener('click', () => goToSlide(current + 1));

  dots.forEach(dot => {
    dot.addEventListener('click', () => goToSlide(+dot.dataset.index));
  });

  thumbs.forEach(thumb => {
    thumb.addEventListener('click', () => goToSlide(+thumb.dataset.index));
  });

  // Auto-advance every 5s
  let autoPlay = setInterval(() => goToSlide(current + 1), 5000);
  document.querySelector('.gallery__main').addEventListener('mouseenter', () => clearInterval(autoPlay));
  document.querySelector('.gallery__main').addEventListener('mouseleave', () => {
    autoPlay = setInterval(() => goToSlide(current + 1), 5000);
  });


  /* ── 3. SUBSCRIPTION EXPAND / COLLAPSE ───────── */
  const purchaseRadios = document.querySelectorAll('input[name="purchaseType"]');
  const singleBody     = document.getElementById('singleBody');
  const doubleBody     = document.getElementById('doubleBody');

  purchaseRadios.forEach(radio => {
    radio.addEventListener('change', () => {
      if (radio.value === 'single') {
        singleBody.classList.remove('hidden');
        doubleBody.classList.add('hidden');
      } else {
        doubleBody.classList.remove('hidden');
        singleBody.classList.add('hidden');
      }
      updateCartLink();
    });
  });


  /* ── 4. ADD TO CART LINK (dynamic) ───────────── */
  const addToCartBtn = document.getElementById('addToCartBtn');

  /**
   * Cart URL map
   * Key: `{purchaseType}_{fragrance}`
   * Single: singleFragrance (original | lily | rose)
   * Double: doubleFragrance1-doubleFragrance2
   */
  const cartLinks = {
    // Single subscription variants
    single_original : 'https://gtg-shop.example.com/cart?type=single&frag=original',
    single_lily     : 'https://gtg-shop.example.com/cart?type=single&frag=lily',
    single_rose     : 'https://gtg-shop.example.com/cart?type=single&frag=rose',
    // Double subscription variants (frag1_frag2)
    double_original_original : 'https://gtg-shop.example.com/cart?type=double&f1=original&f2=original',
    double_original_lily     : 'https://gtg-shop.example.com/cart?type=double&f1=original&f2=lily',
    double_original_rose     : 'https://gtg-shop.example.com/cart?type=double&f1=original&f2=rose',
    double_lily_original     : 'https://gtg-shop.example.com/cart?type=double&f1=lily&f2=original',
    double_lily_lily         : 'https://gtg-shop.example.com/cart?type=double&f1=lily&f2=lily',
    double_lily_rose         : 'https://gtg-shop.example.com/cart?type=double&f1=lily&f2=rose',
    double_rose_original     : 'https://gtg-shop.example.com/cart?type=double&f1=rose&f2=original',
    double_rose_lily         : 'https://gtg-shop.example.com/cart?type=double&f1=rose&f2=lily',
    double_rose_rose         : 'https://gtg-shop.example.com/cart?type=double&f1=rose&f2=rose',
  };

  function getSelectedValue(name) {
    const el = document.querySelector(`input[name="${name}"]:checked`);
    return el ? el.value : null;
  }

  function updateCartLink() {
    const purchaseType = getSelectedValue('purchaseType');
    let key;

    if (purchaseType === 'single') {
      const frag = getSelectedValue('singleFragrance') || 'original';
      key = `single_${frag}`;
    } else {
      const f1 = getSelectedValue('doubleFragrance1') || 'original';
      const f2 = getSelectedValue('doubleFragrance2') || 'original';
      key = `double_${f1}_${f2}`;
    }

    const url = cartLinks[key] || '#';
    addToCartBtn.href = url;
    addToCartBtn.dataset.cartKey = key;

    // Visual feedback
    addToCartBtn.classList.add('btn--updated');
    setTimeout(() => addToCartBtn.classList.remove('btn--updated'), 300);
  }

  // Listen to all fragrance radios
  document.querySelectorAll(
    'input[name="singleFragrance"], input[name="doubleFragrance1"], input[name="doubleFragrance2"]'
  ).forEach(r => r.addEventListener('change', updateCartLink));

  updateCartLink(); // init


  /* ── 5. ACCORDION ────────────────────────────── */
  document.querySelectorAll('.accordion__trigger').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.accordion__item');
      const isActive = item.classList.contains('active');

      // Close all
      document.querySelectorAll('.accordion__item').forEach(i => {
        i.classList.remove('active');
        i.querySelector('.accordion__icon').textContent = '+';
      });

      // Open clicked (unless it was already open)
      if (!isActive) {
        item.classList.add('active');
        btn.querySelector('.accordion__icon').textContent = '−';
      }
    });
  });


  /* ── 6. COUNT-UP ANIMATION ───────────────────── */
  const countUpEls = document.querySelectorAll('.count-up');
  let counted = false;

  function animateCountUp(el) {
    const target   = +el.dataset.target;
    const duration = 1800;
    const step     = 16;
    const increment = target / (duration / step);
    let current = 0;

    const timer = setInterval(() => {
      current += increment;
      if (current >= target) {
        current = target;
        clearInterval(timer);
      }
      el.textContent = Math.floor(current);
    }, step);
  }

  const statsBar = document.querySelector('.stats-bar');
  if (statsBar) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting && !counted) {
          counted = true;
          countUpEls.forEach(el => animateCountUp(el));
          observer.disconnect();
        }
      });
    }, { threshold: 0.3 });
    observer.observe(statsBar);
  }


  /* ── 7. LAZY LOAD IMAGES (Bonus) ─────────────── */
  if ('loading' in HTMLImageElement.prototype) {
    // Native lazy loading already applied via HTML attribute
  } else {
    // Fallback with IntersectionObserver
    const lazyImgs = document.querySelectorAll('img[loading="lazy"]');
    const imgObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const img = entry.target;
          if (img.dataset.src) {
            img.src = img.dataset.src;
          }
          imgObserver.unobserve(img);
        }
      });
    });
    lazyImgs.forEach(img => imgObserver.observe(img));
  }


  /* ── 8. HEADER SCROLL EFFECT ──────────────────── */
  const header = document.getElementById('header');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 10) {
      header.style.boxShadow = '0 2px 12px rgba(0,0,0,.1)';
    } else {
      header.style.boxShadow = 'none';
    }
  }, { passive: true });

});
