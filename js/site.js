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

  // Latest Instagram posts (Behold JSON feed). The photos already in the page stay
  // unless the feed AND all of its pictures load, so there is never an empty gap.
  // Each request counts as a Behold view: load only near the section, reuse for 12 hours.
  document.querySelectorAll('[data-ig-feed]').forEach(function (strip) {
    if (!window.fetch || !window.Promise || !window.IntersectionObserver) return;
    var id = strip.getAttribute('data-ig-feed');
    var key = 'ig-feed-' + id;
    var count = strip.children.length;
    var ptPage = document.documentElement.lang === 'pt-BR';

    function saved() {
      try {
        var c = JSON.parse(localStorage.getItem(key));
        var age = Date.now() - c.at;
        return age >= 0 && age < 12 * 3600 * 1000 ? c.posts : null;
      } catch (e) { return null; }
    }
    function save(posts) {
      try { localStorage.setItem(key, JSON.stringify({ at: Date.now(), posts: posts })); } catch (e) {}
    }
    function forget() { try { localStorage.removeItem(key); } catch (e) {} }

    // Keep only what the page needs. Videos and Reels use their cover picture.
    function tidy(data) {
      var list = Array.isArray(data) ? data : (data && data.posts) || [];
      return list.map(function (p) {
        var z = p.sizes || {};
        var plain = p.thumbnailUrl || (p.mediaType === 'VIDEO' ? '' : p.mediaUrl);
        var small = (z.medium && z.medium.mediaUrl) || plain;
        return {
          link: p.permalink,
          src: small,
          big: (z.large && z.large.mediaUrl) || small,
          text: String(p.altText || p.prunedCaption || p.caption || '').replace(/\s+/g, ' ').trim()
        };
      }).filter(function (p) {
        return /^https:\/\/(www\.)?instagram\.com\//.test(p.link) && /^https:\/\//.test(p.src);
      }).slice(0, count);
    }

    function show(posts) {
      if (posts.length < count) return Promise.reject(new Error('not enough posts'));
      return Promise.all(posts.map(function (p) {
        return new Promise(function (ok, fail) {
          var img = new Image();
          img.onload = function () {
            var a = document.createElement('a');
            a.href = p.link;
            a.rel = 'noopener';
            a.appendChild(img);
            ok(a);
          };
          img.onerror = fail;
          var text = p.text.length > 110 ? p.text.slice(0, 110).replace(/\s+\S*$/, '') + '…' : p.text;
          img.alt = (ptPage ? 'Post no Instagram' : 'Instagram post') + (text ? ': ' + text : '');
          img.src = window.devicePixelRatio > 1 ? p.big : p.src;
        });
      })).then(function (links) {
        strip.textContent = '';
        links.forEach(function (a) { strip.appendChild(a); });
      });
    }

    function load() {
      var posts = saved();
      if (posts) { show(posts).catch(forget); return; }
      fetch('https://feeds.behold.so/' + id).then(function (r) {
        if (!r.ok) throw new Error('feed ' + r.status);
        return r.json();
      }).then(function (data) {
        posts = tidy(data);
        return show(posts);
      }).then(function () { save(posts); }).catch(function () { /* keep the photos in the page */ });
    }

    var seen = new IntersectionObserver(function (entries) {
      if (!entries.some(function (e) { return e.isIntersecting; })) return;
      seen.disconnect();
      load();
    }, { rootMargin: '600px 0px' });
    seen.observe(strip);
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
