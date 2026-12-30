/* Adds the scroll animations, so the HTML stays content only */
(function () {
  if (!('IntersectionObserver' in window)) return;
  var $$ = function (s) { return Array.from(document.querySelectorAll(s)); };

  var effects = {
    up: '.hero p, .about p, .actions, .title p, .entry, .box p, .story p, .thanks p, .screens',
    left: '.brand > div, .app-logo, .info > div:first-child > *, form, .story h3',
    right: '.brand .photo, .banner img:last-child, .contact > div',
    'zoom-in': '.card, .collage img, .mockups img, .photo:not(.zoom), .pair img, .banner img:first-child, .app-phones, .arrow',
    pop: '.logos img, .client img, .chips li, .swatches i, .work',
    flip: '.gallery img'
  };

  var watch = [];
  Object.keys(effects).forEach(function (name) {
    $$(effects[name]).forEach(function (el) {
      if (el.classList.contains('reveal')) return;
      el.classList.add('reveal', name);
      var i = Array.prototype.indexOf.call(el.parentNode.children, el);
      el.style.transitionDelay = (i % 6) * 80 + 'ms';
      watch.push(el);
    });
  });

  /* split big headings into letters */
  $$('h1, .about h2, .title h2, .thanks h2').forEach(function (h) {
    var text = h.textContent, i = 0;
    h.setAttribute('aria-label', text);
    h.textContent = '';
    text.split(' ').forEach(function (w, k) {
      if (k) h.appendChild(document.createTextNode(' '));
      var word = document.createElement('span');
      word.className = 'word';
      word.setAttribute('aria-hidden', 'true');
      w.split('').forEach(function (c) {
        var s = document.createElement('span');
        s.className = 'letter';
        s.textContent = c;
        var delay = i++ * 60 + 'ms';
        s.style.transitionDelay = delay;
        s.style.animationDelay = 'calc(1.6s + ' + delay + ')';
        word.appendChild(s);
      });
      h.appendChild(word);
    });
    h.classList.add('letters');
    watch.push(h);
  });

  var seen = new IntersectionObserver(function (list) {
    list.forEach(function (item) {
      if (!item.isIntersecting) return;
      var el = item.target;
      el.classList.add('in');
      seen.unobserve(el);
      /* remove the stagger delay so hover reacts at once */
      setTimeout(function () { el.style.transitionDelay = ''; }, 1500);
    });
  });
  function start() { watch.forEach(function (el) { seen.observe(el); }); }
  /* wait for the opening screen, so the first animations are visible */
  if (document.querySelector('.intro')) document.addEventListener('intro:done', start, { once: true });
  else start();
})();