// =====================================================================
// public/js/main.js
// Script untuk halaman publik: navbar shadow, back-to-top, peta Leaflet,
// scroll reveal animation, animated counter
// =====================================================================

document.addEventListener('DOMContentLoaded', function () {

  // ---------------- NAVBAR SCROLL EFFECT ----------------
  var mainNavbar = document.querySelector('.navbar-main');
  if (mainNavbar) {
    var handleNavbarScroll = function () {
      if (window.scrollY > 40) {
        mainNavbar.classList.add('navbar-scrolled');
      } else {
        mainNavbar.classList.remove('navbar-scrolled');
      }
    };
    handleNavbarScroll();
    window.addEventListener('scroll', handleNavbarScroll, { passive: true });
  }

  // ---------------- BACK TO TOP ----------------
  var backToTop = document.getElementById('backToTop');
  if (backToTop) {
    window.addEventListener('scroll', function () {
      if (window.scrollY > 400) {
        backToTop.classList.add('show');
      } else {
        backToTop.classList.remove('show');
      }
    });
    backToTop.addEventListener('click', function (e) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // ---------------- AUTO CLOSE ALERT ----------------
  document.querySelectorAll('.alert').forEach(function (alertEl) {
    setTimeout(function () {
      var bsAlert = bootstrap.Alert.getOrCreateInstance(alertEl);
      if (bsAlert) bsAlert.close();
    }, 6000);
  });

  // ---------------- SCROLL REVEAL ANIMATION ----------------
  // Elemen ditambah class "reveal" lewat JS (bukan lewat EJS) supaya kalau
  // JS gagal dimuat, konten tetap tampil normal (tidak hilang/kosong).
  var revealSelector = [
    '.section-header', '.stat-card', '.card-ds', '.service-card',
    '.contact-card', '.sambutan-box', '.sambutan-photo', '.sambutan-photo-placeholder',
    '.form-box', '.gallery-item', '.card-ds-doc', '.accordion-ds .accordion-item',
    '.admin-card'
  ].join(', ');

  var revealEls = document.querySelectorAll(revealSelector);
  if ('IntersectionObserver' in window && revealEls.length > 0) {
    revealEls.forEach(function (el, idx) {
      el.classList.add('reveal');
      el.style.transitionDelay = (idx % 4) * 90 + 'ms';
    });

    var revealObserver = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var el = entry.target;
          el.classList.add('reveal-active');
          obs.unobserve(el);
          // Setelah animasi selesai, class "reveal" dilepas supaya tidak
          // bentrok dengan efek hover (translateY) yang sudah ada di CSS.
          el.addEventListener('transitionend', function cleanup() {
            el.classList.remove('reveal', 'reveal-active');
            el.style.transitionDelay = '';
            el.removeEventListener('transitionend', cleanup);
          });
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    revealEls.forEach(function (el) { revealObserver.observe(el); });
  }

  // ---------------- ANIMATED COUNTER (Statistik) ----------------
  var counterEls = document.querySelectorAll('.stat-card h3');
  if ('IntersectionObserver' in window && counterEls.length > 0) {
    var animateCounter = function (el) {
      var raw = el.textContent.trim();
      var numeric = parseInt(raw.replace(/[^\d]/g, ''), 10);
      if (isNaN(numeric)) return;
      var suffix = raw.replace(/[\d.,]/g, '');
      var duration = 1400;
      var startTime = null;

      var step = function (timestamp) {
        if (!startTime) startTime = timestamp;
        var progress = Math.min((timestamp - startTime) / duration, 1);
        var eased = 1 - Math.pow(1 - progress, 3); // ease-out-cubic
        var current = Math.floor(eased * numeric);
        el.textContent = current.toLocaleString('id-ID') + suffix;
        if (progress < 1) {
          window.requestAnimationFrame(step);
        } else {
          el.textContent = numeric.toLocaleString('id-ID') + suffix;
        }
      };
      window.requestAnimationFrame(step);
    };

    var counterObserver = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });

    counterEls.forEach(function (el) { counterObserver.observe(el); });
  }

  // ---------------- PETA DESA (LEAFLET + OPENSTREETMAP) ----------------
  var mapContainer = document.getElementById('peta-desa');
  if (mapContainer && typeof L !== 'undefined') {
    var lat = parseFloat(mapContainer.dataset.lat) || 1.0567;
    var lng = parseFloat(mapContainer.dataset.lng) || 109.1789;
    var namaDesa = mapContainer.dataset.nama || 'Kantor Desa Semangat';
    var alamat = mapContainer.dataset.alamat || '';

    var map = L.map('peta-desa').setView([lat, lng], 14);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19
    }).addTo(map);

    var goldIcon = L.divIcon({
      className: 'custom-map-marker',
      html: '<div style="background:#123524;width:34px;height:34px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);display:flex;align-items:center;justify-content:center;border:3px solid #c9a24b;box-shadow:0 4px 10px rgba(0,0,0,.3);"><span style="transform:rotate(45deg);color:#c9a24b;font-size:14px;">&#9679;</span></div>',
      iconSize: [34, 34],
      iconAnchor: [17, 34]
    });

    L.marker([lat, lng], { icon: goldIcon }).addTo(map)
      .bindPopup('<strong>' + namaDesa + '</strong><br>' + alamat)
      .openPopup();
  }

});
