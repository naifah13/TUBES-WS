// Animasi masuk bagian "Tentang vroom." di beranda.
// Setiap elemen muncul (fade + geser ke atas) saat masuk layar, berurutan dengan jeda kecil,
// termasuk saat menu "Tentang" di navbar diklik. Angka statistik ikut menghitung naik.
// Kalau bagian Tentang di-scroll keluar ke bawah, animasinya disiapkan ulang.
document.addEventListener('DOMContentLoaded', function () {
  const bagian = document.querySelector('[data-about]');

  if (!bagian || !('IntersectionObserver' in window)) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const elemen = bagian.querySelectorAll('.about-anim-logo, .about-anim');

  function hitungNaik(el, tunda) {
    const target = Number(el.dataset.hitung) || 0;
    const durasi = 1200;
    let mulai = null;

    el.textContent = '0';
    setTimeout(function () {
      function langkah(waktu) {
        if (mulai === null) mulai = waktu;
        const t = Math.min(1, (waktu - mulai) / durasi);
        el.textContent = String(Math.round(target * (1 - Math.pow(1 - t, 3))));
        if (t < 1) requestAnimationFrame(langkah);
      }
      requestAnimationFrame(langkah);
    }, tunda * 1000);

    // Jaga-jaga: pastikan angka akhir tetap tampil walau animasi tertunda.
    setTimeout(function () {
      el.textContent = String(target);
    }, tunda * 1000 + durasi + 150);
  }

  const pengamatElemen = new IntersectionObserver(function (entries) {
    // Elemen yang masuk layar bersamaan diberi jeda berurutan.
    const masuk = entries
      .filter(function (entry) { return entry.isIntersecting; })
      .map(function (entry) { return entry.target; })
      .sort(function (a, b) {
        return a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
      });

    masuk.forEach(function (el, i) {
      const tunda = i * 0.09;
      el.style.setProperty('--tunda', tunda.toFixed(2) + 's');
      el.classList.add('about-muncul');
      const angka = el.querySelector('[data-hitung]');
      if (angka) hitungNaik(angka, tunda + 0.1);
      pengamatElemen.unobserve(el);
    });
  }, { threshold: 0, rootMargin: '0px 0px -12% 0px' });

  function siapkan() {
    elemen.forEach(function (el) {
      el.classList.remove('about-muncul');
      pengamatElemen.observe(el);
    });
  }

  // Saat seluruh bagian Tentang sudah keluar ke bawah layar, ulangi dari awal.
  const pengamatBagian = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting && entry.boundingClientRect.top > 0) siapkan();
    });
  });

  bagian.classList.add('about-siap');
  siapkan();
  pengamatBagian.observe(bagian);
});
