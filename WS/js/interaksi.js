/* Interaksi & animasi halaman utama vroom. */
document.addEventListener('DOMContentLoaded', function () {
  const kurangiGerak = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pakaiMouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- Navbar berubah saat digulir ---------- */
  const navbar = document.querySelector('.vroom-header');

  function cekNavbar() {
    if (navbar) {
      navbar.classList.toggle('vroom-header-gulir', window.scrollY > 20);
    }
  }

  window.addEventListener('scroll', cekNavbar, { passive: true });
  cekNavbar();

  if (kurangiGerak) return;

  /* ---------- Titik kilau di tombol Cari ---------- */
  const tombolCari = document.querySelector('.search-bar-nav button.submit-search');

  function buatKilau(tombol) {
    const titik = document.createElement('span');
    titik.className = 'vroom-kilau';
    titik.style.left = Math.random() * 100 + '%';
    titik.style.top = 15 + Math.random() * 70 + '%';
    titik.style.setProperty('--ukuran', 2 + Math.random() * 3 + 'px');
    tombol.appendChild(titik);
    titik.addEventListener('animationend', function () {
      titik.remove();
    });
  }

  if (tombolCari) {
    let sedangHover = false;

    tombolCari.addEventListener('mouseenter', function () { sedangHover = true; });
    tombolCari.addEventListener('mouseleave', function () { sedangHover = false; });

    setInterval(function () {
      if (document.hidden) return;
      buatKilau(tombolCari);
      if (sedangHover) {
        buatKilau(tombolCari);
        buatKilau(tombolCari);
      }
    }, 450);
  }

  /* ---------- Logo & Beranda: tirai lalu intro diputar ulang ---------- */
  const hero = document.querySelector('.vroom-hero');
  const tirai = document.createElement('div');
  tirai.className = 'vroom-tirai';
  document.body.appendChild(tirai);

  document.querySelectorAll('.vroom-brand, .vroom-nav a[href="index.php"]').forEach(function (link) {
    link.addEventListener('click', function (event) {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.button !== 0) return;

      event.preventDefault();
      const adaPencarian = window.location.search.length > 1;
      tirai.classList.add('vroom-tirai-tutup');

      setTimeout(function () {
        if (adaPencarian || !hero) {
          window.location.href = link.getAttribute('href');
          return;
        }

        window.scrollTo({ top: 0, behavior: 'instant' });
        hero.classList.add('vroom-intro-ulang');
        void hero.offsetWidth;
        hero.classList.remove('vroom-intro-ulang');
        tirai.classList.remove('vroom-tirai-tutup');
      }, 380);
    });
  });

  /* ---------- Mobil kecil yang mengikuti kursor ---------- */
  if (!pakaiMouse) return;

  const kursor = document.createElement('div');
  kursor.className = 'vroom-kursor';
  kursor.setAttribute('aria-hidden', 'true');
  kursor.innerHTML =
    '<svg viewBox="0 0 64 64">' +
      '<path d="M8 40c0-5 3-8 8-9l8-9c2-2 4-3 7-3h10c3 0 5 1 7 3l7 9c5 1 7 4 7 9v4c0 2-1 3-3 3H11c-2 0-3-1-3-3Z" fill="#ef233c"/>' +
      '<path d="M26 24h7v8H19l5-6c1-1 1-2 2-2Zm11 0h4c1 0 2 1 3 2l5 6H37Z" fill="#edf2f4" opacity=".9"/>' +
      '<circle cx="20" cy="46" r="6" fill="#2b2d42"/><circle cx="20" cy="46" r="2.5" fill="#edf2f4"/>' +
      '<circle cx="46" cy="46" r="6" fill="#2b2d42"/><circle cx="46" cy="46" r="2.5" fill="#edf2f4"/>' +
      '<rect x="52" y="35" width="5" height="3" rx="1.5" fill="#ffd166"/>' +
    '</svg>';
  document.body.appendChild(kursor);

  let tujuanX = -100;
  let tujuanY = -100;
  let posX = -100;
  let posY = -100;
  let jejakTerakhir = 0;

  document.addEventListener('mousemove', function (event) {
    tujuanX = event.clientX + 26;
    tujuanY = event.clientY + 22;
    kursor.classList.add('vroom-kursor-tampil');
  });

  document.addEventListener('mouseleave', function () {
    kursor.classList.remove('vroom-kursor-tampil');
  });

  function buatJejak(x, y) {
    const titik = document.createElement('span');
    const warna = Math.random() < 0.35 ? '#ff5265' : '#ffffff';
    titik.className = 'vroom-jejak';
    titik.style.setProperty('--x', x + 'px');
    titik.style.setProperty('--y', y + 'px');
    titik.style.setProperty('--dx', (Math.random() - 0.5) * 24 + 'px');
    titik.style.setProperty('--dy', (Math.random() - 0.2) * 20 + 'px');
    titik.style.setProperty('--ukuran', 2 + Math.random() * 3 + 'px');
    titik.style.setProperty('--warna', warna);
    document.body.appendChild(titik);
    titik.addEventListener('animationend', function () {
      titik.remove();
    });
  }

  function gerak(waktu) {
    const dx = tujuanX - posX;
    const dy = tujuanY - posY;

    posX += dx * 0.12;
    posY += dy * 0.12;

    const miring = Math.max(-14, Math.min(14, dy * 0.25));
    kursor.style.transform = 'translate(' + posX + 'px,' + posY + 'px) rotate(' + miring + 'deg)';

    if (Math.abs(dx) > 2) {
      kursor.classList.toggle('vroom-kursor-kiri', dx < 0);
    }

    const cepat = Math.hypot(dx, dy) > 6;
    if (cepat && waktu - jejakTerakhir > 35) {
      jejakTerakhir = waktu;
      const belakang = kursor.classList.contains('vroom-kursor-kiri') ? 12 : -12;
      buatJejak(posX + belakang, posY + 8);
    }

    requestAnimationFrame(gerak);
  }

  requestAnimationFrame(gerak);
});
