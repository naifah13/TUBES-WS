// Animasi masuk bagian "Tim Kami": judul lalu kartu anggota muncul berurutan
// saat bagian Tim masuk layar. Diputar ulang kalau bagian ini di-scroll keluar ke bawah.
document.addEventListener('DOMContentLoaded', function () {
  const bagian = document.querySelector('[data-team]');

  if (!bagian || !('IntersectionObserver' in window)) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const elemen = bagian.querySelectorAll('.team-anim');

  const pengamatElemen = new IntersectionObserver(function (entries) {
    const masuk = entries
      .filter(function (entry) { return entry.isIntersecting; })
      .map(function (entry) { return entry.target; })
      .sort(function (a, b) {
        return a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
      });

    masuk.forEach(function (el, i) {
      const tunda = i * 0.12;
      el.style.setProperty('--tunda', tunda.toFixed(2) + 's');
      el.classList.add('team-muncul');
      // Setelah animasi masuk selesai, hover kartu tidak lagi menunggu jeda.
      setTimeout(function () {
        el.classList.add('team-selesai');
      }, tunda * 1000 + 850);
      pengamatElemen.unobserve(el);
    });
  }, { threshold: 0, rootMargin: '0px 0px -12% 0px' });

  function siapkan() {
    elemen.forEach(function (el) {
      el.classList.remove('team-muncul', 'team-selesai');
      pengamatElemen.observe(el);
    });
  }

  new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting && entry.boundingClientRect.top > 0) siapkan();
    });
  }).observe(bagian);

  bagian.classList.add('team-siap');
  siapkan();
});
