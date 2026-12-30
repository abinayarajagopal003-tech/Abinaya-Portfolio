(function () {
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.from((c || document).querySelectorAll(s)); };
  var header = $('header'), burger = $('.burger');

  /* opening profile: closes by itself, or on tap */
  var intro = $('.intro'), root = document.documentElement;
  function endIntro() {
    if (!intro) return;
    intro.remove(); intro = null;
    root.classList.remove('intro-lock');
    document.dispatchEvent(new Event('intro:done'));
  }
  if (intro) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) endIntro();
    else {
      root.classList.add('intro-lock');
      intro.onclick = endIntro;
      setTimeout(endIntro, 3600);
    }
  }

  /* progress bar, back-to-top button and image viewer */
  document.body.insertAdjacentHTML('beforeend',
    '<div class="progress"></div>' +
    '<button type="button" class="ic totop" aria-label="Back to top">↑</button>' +
    '<dialog id="lb"><button type="button" class="ic x" aria-label="Close">✕</button>' +
    '<button type="button" class="ic prev" aria-label="Previous">‹</button><img alt="">' +
    '<button type="button" class="ic next" aria-label="Next">›</button></dialog>');
  var bar = $('.progress'), up = $('.totop'), lb = $('#lb');

  /* menu links scroll without changing the URL */
  function menu(open) { header.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); }
  burger.onclick = function () { menu(!header.classList.contains('open')); };
  document.addEventListener('click', function (e) {
    var link = e.target.closest('[data-go]');
    if (link) document.getElementById(link.dataset.go).scrollIntoView({ behavior: 'smooth' });
    if (e.target.closest('nav a, nav button')) menu(false);
  });

  function scrolled() {
    var y = scrollY, max = document.documentElement.scrollHeight - innerHeight, now = '';
    header.classList.toggle('stuck', y > 20);
    up.classList.toggle('show', y > 600);
    bar.style.transform = 'scaleX(' + (max > 0 ? y / max : 0) + ')';
    $$('section[id]').forEach(function (s) { if (s.getBoundingClientRect().top < innerHeight * .4) now = s.id; });
    if (max > 0 && y >= max - 2) now = 'contact';
    $$('nav a').forEach(function (a) { a.classList.toggle('active', a.dataset.go === now); });
  }
  addEventListener('scroll', scrolled, { passive: true }); scrolled();
  up.onclick = function () { scrollTo({ top: 0 }); };

  /* image viewer */
  var big = $('img', lb), shots = $$('img.zoom'), group = [], n = 0;
  function show(i) { n = (i + group.length) % group.length; big.src = group[n].src; big.alt = group[n].alt; }
  function openShot(el) { group = $$('img.zoom', el.closest('section')); show(group.indexOf(el)); lb.showModal(); document.body.style.overflow = 'hidden'; }
  shots.forEach(function (im) {
    im.tabIndex = 0;
    im.onclick = function () { openShot(im); };
    im.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); openShot(im); } };
  });
  $('.prev', lb).onclick = function () { show(n - 1); };
  $('.next', lb).onclick = function () { show(n + 1); };
  document.addEventListener('keydown', function (e) {
    if (lb.open && e.key === 'ArrowLeft') show(n - 1);
    if (lb.open && e.key === 'ArrowRight') show(n + 1);
  });
  $$('dialog').forEach(function (d) {
    $('.x', d).onclick = function () { d.close(); };
    d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
    d.addEventListener('close', function () { document.body.style.overflow = ''; });
  });

  /* resume popup */
  $$('[data-cv]').forEach(function (b) {
    b.onclick = function () { $('#cv').showModal(); $('#cv').scrollTop = 0; document.body.style.overflow = 'hidden'; };
  });

  /* contact form */
  var form = $('#form'), status = $('#status'), send = $('button[type=submit]', form);
  var fields = $$('input:not(.trap), textarea', form);
  function check(f) {
    var v = f.value.trim(), m = '';
    if (f.required && !v) m = 'This field is required.';
    else if (f.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) m = 'Enter a valid email.';
    else if (f.type === 'tel' && v && !/^\+?[0-9 ]{10,15}$/.test(v)) m = 'Enter a valid phone number.';
    f.parentNode.querySelector('small').textContent = m;
    return !m;
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = fields.filter(function (f) { return !check(f); });
    if (bad.length) { bad[0].focus(); return; }
    if (form.elements.website.value) return;
    var d = {}, c = EMAIL_CONFIG;
    fields.forEach(function (f) { d[f.name] = f.value.trim(); });
    if ([c.serviceId, c.templateId, c.publicKey].some(function (v) { return !v || v.indexOf('YOUR_') === 0; })) {
      location.href = 'mailto:' + c.toEmail + '?subject=' + encodeURIComponent(d.subject) + '&body=' + encodeURIComponent(d.message + '\n\n' + d.from_name + ' ' + d.from_email + ' ' + d.phone);
      status.textContent = 'Opening your email app.';
      return;
    }
    send.disabled = true; status.textContent = 'Sending…';
    fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ service_id: c.serviceId, template_id: c.templateId, user_id: c.publicKey, template_params: d })
    }).then(function (r) {
      if (!r.ok) throw r;
      form.reset(); status.textContent = 'Thank you! Your message has been sent.';
    }).catch(function () {
      status.textContent = 'Message not sent. Please try again or email ' + c.toEmail + '.';
    }).then(function () { send.disabled = false; });
  });
})();