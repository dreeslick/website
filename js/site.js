// Mobile menu, portfolio filter, simple lightbox. No libraries.
(function () {
  var toggle = document.querySelector('.menu-toggle');
  var nav = document.querySelector('.nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  // Portfolio filter buttons
  var filters = document.querySelectorAll('.filters button');
  filters.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var f = btn.getAttribute('data-filter');
      filters.forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
      document.querySelectorAll('.port-section').forEach(function (s) {
        s.hidden = !(f === 'all' || s.getAttribute('data-cat') === f);
      });
    });
  });

  // Lightbox for any .grid figure
  var figs = Array.prototype.slice.call(document.querySelectorAll('.grid figure img'));
  if (!figs.length) return;
  var lb = document.createElement('div');
  lb.className = 'lightbox';
  lb.setAttribute('role', 'dialog');
  lb.setAttribute('aria-modal', 'true');
  var pt = document.documentElement.lang === 'pt-BR';
  lb.innerHTML = '<button class="lb-close" aria-label="' + (pt ? 'Fechar' : 'Close') + '">×</button>' +
    '<button class="lb-prev" aria-label="' + (pt ? 'Foto anterior' : 'Previous photo') + '">‹</button>' +
    '<img alt=""><button class="lb-next" aria-label="' + (pt ? 'Próxima foto' : 'Next photo') + '">›</button>';
  document.body.appendChild(lb);
  var big = lb.querySelector('img');
  var idx = 0;
  function visible() { return figs.filter(function (i) { return i.offsetParent !== null; }); }
  function show(i) {
    var list = visible();
    idx = (i + list.length) % list.length;
    big.src = list[idx].getAttribute('data-full');
    big.alt = list[idx].alt;
    lb.classList.add('open');
  }
  figs.forEach(function (img) {
    img.addEventListener('click', function () { show(visible().indexOf(img)); });
  });
  function close() { lb.classList.remove('open'); big.src = ''; }
  lb.querySelector('.lb-close').addEventListener('click', close);
  lb.querySelector('.lb-prev').addEventListener('click', function () { show(idx - 1); });
  lb.querySelector('.lb-next').addEventListener('click', function () { show(idx + 1); });
  lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
  document.addEventListener('keydown', function (e) {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') show(idx - 1);
    if (e.key === 'ArrowRight') show(idx + 1);
  });
})();
