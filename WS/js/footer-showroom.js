// Carousel "Showroom Pilihan" di footer.
// Geser otomatis tiap 5 detik, berhenti saat disentuh kursor/fokus,
// bisa diklik panah, titik, keyboard (← →), atau di-swipe di HP.
document.addEventListener('DOMContentLoaded', function () {
  document.querySelectorAll('[data-fs-carousel]').forEach(function (carousel) {
    const track = carousel.querySelector('[data-fs-track]');
    const slides = Array.from(carousel.querySelectorAll('[data-fs-slide]'));
    const dots = Array.from(carousel.querySelectorAll('[data-fs-dot]'));
    const prev = carousel.querySelector('[data-fs-prev]');
    const next = carousel.querySelector('[data-fs-next]');

    if (!track || slides.length < 2) return;

    const DURASI = 5000;
    const kurangiGerak = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let aktif = 0;
    let timer = null;
    let dijeda = false;

    carousel.style.setProperty('--fs-durasi', DURASI / 1000 + 's');

    function tampilkan(indeks) {
      aktif = (indeks + slides.length) % slides.length;
      track.style.transform = 'translateX(' + (-aktif * 100) + '%)';

      slides.forEach(function (slide, i) {
        const terlihat = i === aktif;
        slide.classList.toggle('fs-aktif', terlihat);
        slide.setAttribute('aria-hidden', String(!terlihat));
        slide.tabIndex = terlihat ? 0 : -1;
      });

      dots.forEach(function (dot, i) {
        if (i === aktif) {
          dot.setAttribute('aria-current', 'true');
          // Mulai ulang animasi garis progres.
          const garis = dot.querySelector('span');
          if (garis) {
            garis.style.animation = 'none';
            void garis.offsetWidth;
            garis.style.animation = '';
          }
        } else {
          dot.removeAttribute('aria-current');
        }
      });
    }

    function mulaiOtomatis() {
      berhentiOtomatis();
      if (kurangiGerak || dijeda) return;
      timer = setInterval(function () {
        tampilkan(aktif + 1);
      }, DURASI);
    }

    function berhentiOtomatis() {
      clearInterval(timer);
      timer = null;
    }

    function jeda(aktifkan) {
      dijeda = aktifkan;
      carousel.classList.toggle('fs-jeda', aktifkan);
      if (aktifkan) berhentiOtomatis();
      else mulaiOtomatis();
    }

    prev.addEventListener('click', function () {
      tampilkan(aktif - 1);
      mulaiOtomatis();
    });

    next.addEventListener('click', function () {
      tampilkan(aktif + 1);
      mulaiOtomatis();
    });

    dots.forEach(function (dot, i) {
      dot.addEventListener('click', function () {
        tampilkan(i);
        mulaiOtomatis();
      });
    });

    carousel.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        tampilkan(aktif - 1);
        slides[aktif].focus({ preventScroll: true });
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        tampilkan(aktif + 1);
        slides[aktif].focus({ preventScroll: true });
      }
    });

    carousel.addEventListener('mouseenter', function () { jeda(true); });
    carousel.addEventListener('mouseleave', function () { jeda(false); });
    carousel.addEventListener('focusin', function () { jeda(true); });
    carousel.addEventListener('focusout', function (e) {
      if (!carousel.contains(e.relatedTarget)) jeda(false);
    });

    // Swipe di layar sentuh.
    let awalX = null;
    track.addEventListener('touchstart', function (e) {
      awalX = e.touches[0].clientX;
      berhentiOtomatis();
    }, { passive: true });
    track.addEventListener('touchend', function (e) {
      if (awalX === null) return;
      const selisih = e.changedTouches[0].clientX - awalX;
      if (Math.abs(selisih) > 40) tampilkan(aktif + (selisih < 0 ? 1 : -1));
      awalX = null;
      mulaiOtomatis();
    });

    // Hemat: hanya berputar saat footer terlihat.
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting && !dijeda) mulaiOtomatis();
          else berhentiOtomatis();
        });
      }).observe(carousel);
    } else {
      mulaiOtomatis();
    }

    tampilkan(0);
  });
});
