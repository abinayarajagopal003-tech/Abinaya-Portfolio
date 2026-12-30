(function () {
  var all = function (s) { return Array.from(document.querySelectorAll(s)); };

  /* coming back from the stories page: skip the opening screen and go to that section */
  var intro = document.querySelector('.intro'), id = location.hash.slice(1);
  if (intro && id && document.getElementById(id)) {
    intro.remove();
    all('img[loading=lazy]').forEach(function (im) { im.loading = 'eager'; });
    addEventListener('load', function () {
      document.getElementById(id).scrollIntoView({ behavior: 'instant' });
      history.replaceState(null, '', location.pathname + location.search);
    });
  }

  /* carousel: add copies so each row loops without a gap */
  all('.track').forEach(function (track) {
    var shots = Array.from(track.children);
    for (var copy = 0; copy < 3; copy++) {
      shots.forEach(function (im) {
        var c = im.cloneNode();
        c.classList.remove('zoom');
        c.alt = '';
        c.onclick = function () { im.click(); };
        track.appendChild(c);
      });
    }
  });

  /* stories page: full-size viewer */
  var grid = document.querySelector('.story-grid');
  if (!grid) return;
  var lb = document.getElementById('lb'), big = lb.querySelector('img');
  var shots = all('.story-grid img'), n = 0;
  function show(i) { n = (i + shots.length) % shots.length; big.src = shots[n].src; big.alt = shots[n].alt; }
  all('.story-grid button').forEach(function (b, i) {
    b.onclick = function () { show(i); lb.showModal(); document.body.style.overflow = 'hidden'; };
  });
  lb.querySelector('.x').onclick = function () { lb.close(); };
  lb.querySelector('.prev').onclick = function () { show(n - 1); };
  lb.querySelector('.next').onclick = function () { show(n + 1); };
  lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); });
  lb.addEventListener('close', function () { document.body.style.overflow = ''; });
  lb.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') show(n - 1);
    if (e.key === 'ArrowRight') show(n + 1);
  });
})();