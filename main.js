(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* smooth scroll (one rAF loop shared with GSAP) */
  var lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  }
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href'); var el = id.length > 1 && $(id); if (!el) return; e.preventDefault();
      if (lenis) lenis.scrollTo(el, { offset: id === '#menu' ? -10 : 0, duration: 1.6 }); else el.scrollIntoView();
    });
  });

  var stage = $('#stage'), wrap = $('#glassWrap');
  gsap.set(wrap, { xPercent: -50, yPercent: -50 });
  var swirl = $('#swirl'), spin = { a: 0 };
  var EMPTY = 450, COFFEE = 236, FULL = 66;
  gsap.set('#liquid', { y: EMPTY });
  gsap.set('#swirl', { opacity: 0, transformOrigin: '0px 0px' });
  gsap.set('.cube', { opacity: 0, y: -340 });
  gsap.set('#straw', { y: -420, opacity: 0 });
  gsap.set('.tag', { scale: .6, opacity: 0 });
  gsap.set('.cap-1,.cap-2,.cap-3', { opacity: 0, y: 40 });

  function final() {
    gsap.set('#liquid', { y: FULL }); gsap.set('#swirl', { opacity: 1 }); gsap.set('.cube', { opacity: 1, y: 0 }); gsap.set('#straw', { y: 0, opacity: 1 });
    gsap.set('.tag', { opacity: 1, scale: 1 }); gsap.set('.bean', { opacity: 0 });
  }

  if (reduce) { final(); }
  else {
    var mouth = function () { var h = wrap.offsetHeight; return stage.offsetHeight * 0.54 - h / 2 + h * 0.13; };
    var tl = gsap.timeline({ defaults: { ease: 'none' } });
    // intro text out, giant words drift apart
    tl.to('.cap-0', { opacity: 0, y: -40, duration: 1 }, 0.1)
      .to('.scroll-cue', { opacity: 0, duration: 0.4 }, 0)
      .to('.g1', { xPercent: -9, duration: 10 }, 0).to('.g2', { xPercent: 9, duration: 10 }, 0)
      // beans fall into the glass
      .to('.bean', {
        y: function (i, el) { return mouth() - el.offsetTop; },
        x: function (i, el) { return (stage.offsetWidth / 2 - el.offsetLeft - el.offsetWidth / 2) + (i - 2.5) * 6; },
        rotation: function (i) { return (i % 2 ? 1 : -1) * (160 + i * 40); },
        duration: 1.6, stagger: 0.1, ease: 'power2.in'
      }, 0.3)
      .to('.bean', { opacity: 0, duration: 0.12, stagger: 0.1 }, 1.85)
      // 01 Roast: coffee rises
      .to('#liquid', { y: COFFEE, duration: 2, ease: 'power1.inOut' }, 1.5)
      .to('.cap-1', { opacity: 1, y: 0, duration: 0.5 }, 1.7).to('.cap-1', { opacity: 0, y: -30, duration: 0.5 }, 3.6)
      .to('.t1', { opacity: 1, scale: 1, duration: 0.5, ease: 'back.out(2)' }, 2.2)
      .to('.l1', { opacity: 1, duration: 1.6 }, 3.2)
      // 02 Spin: cream swirls
      .to('#swirl', { opacity: 1, duration: 1 }, 3.6)
      .to(spin, { a: 900, duration: 5.2, onUpdate: function () { swirl.setAttribute('transform', 'rotate(' + spin.a.toFixed(1) + ')'); } }, 3.6)
      .to('#liquid', { y: FULL, duration: 1.8, ease: 'power1.inOut' }, 4.4)
      .to('.cap-2', { opacity: 1, y: 0, duration: 0.5 }, 4.3).to('.cap-2', { opacity: 0, y: -30, duration: 0.5 }, 6.3)
      .to('.t2', { opacity: 1, scale: 1, duration: 0.5, ease: 'back.out(2)' }, 4.9)
      .to('.l2', { opacity: 1, duration: 1.8 }, 5.2)
      .to(wrap, { rotation: 5, duration: 3 }, 4.5)
      // 03 Sip: ice and straw
      .to('.cube', { y: 0, opacity: 1, duration: 1.2, stagger: 0.18, ease: 'bounce.out' }, 6.4)
      .to('#straw', { y: 0, opacity: 1, duration: 1.1, ease: 'power2.out' }, 7)
      .to('.cap-3', { opacity: 1, y: 0, duration: 0.5 }, 6.9)
      .to('.t3', { opacity: 1, scale: 1, duration: 0.5, ease: 'back.out(2)' }, 7.2)
      .to('.l3', { opacity: 1, duration: 1.4 }, 7.9)
      .to(stage, { '--ink': '#1b110b', duration: 1.4 }, 7.9)
      .to('#nav', { color: '#1b110b', duration: 1 }, 8.2)
      .to(wrap, { rotation: 0, scale: 1.1, duration: 1.6 }, 8.2)
      .to({}, { duration: 0.6 }, 9.6);   // hold the finished drink briefly
    ScrollTrigger.create({
      trigger: stage, start: 'top top', end: '+=380%', pin: true, scrub: 0.6, animation: tl, anticipatePin: 1, invalidateOnRefresh: true,
      onUpdate: function (s) { gsap.set('.progress i', { scaleX: s.progress }); }
    });
    // idle motion of the ice (cheap, transform only)
    gsap.to('.c1', { y: '+=5', rotation: '+=4', duration: 2.4, yoyo: true, repeat: -1, ease: 'sine.inOut', svgOrigin: '122 156', overwrite: false });
  }

  /* nav colour follows the section behind it */
  var nav = $('#nav');
  function navTone(sel, dark) {
    ScrollTrigger.create({ trigger: sel, start: 'top 70px', end: 'bottom 70px', onToggle: function (s) { if (s.isActive) gsap.to(nav, { color: dark ? '#1b110b' : '#f6ead8', backgroundColor: dark ? 'rgba(246,234,216,.94)' : 'rgba(27,17,11,.92)', duration: 0.3, overwrite: true }); } });
  }
  ScrollTrigger.create({ trigger: '#menu', start: 'top 70px', onLeaveBack: function () { gsap.to(nav, { backgroundColor: 'rgba(0,0,0,0)', duration: 0.25, overwrite: true }); } });
  navTone('#menu', true); navTone('#craft', false); navTone('#moments', true); navTone('#visit', true); navTone('.foot', false);

  /* cards: staggered rise */
  ScrollTrigger.batch('.card', {
    start: 'top 88%', once: true,
    onEnter: function (els) { gsap.fromTo(els, { y: 70, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, stagger: 0.12, ease: 'power3.out', overwrite: true }); }
  });
  gsap.set('.card', { opacity: 0 });
  $$('.sec-head h2, .craft-copy h2, .visit-card h2').forEach(function (h) {
    gsap.from(h, { y: 50, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: h, start: 'top 90%', once: true } });
  });

  if (!reduce) {
    /* parallax: only transforms */
    gsap.fromTo('.craft-img img', { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: '.craft', start: 'top bottom', end: 'bottom top', scrub: true } });
    $$('.m img').forEach(function (img) {
      var s = parseFloat(img.dataset.speed || 1);
      gsap.fromTo(img, { yPercent: -4 * s }, { yPercent: 4 * s, ease: 'none', scrollTrigger: { trigger: img.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    $$('.m').forEach(function (m) {
      gsap.from(m, { clipPath: 'inset(12% 8% 12% 8% round 22px)', scale: 0.94, opacity: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: m, start: 'top 90%', once: true } });
    });
    /* marquee speeds up with scroll velocity */
    var track = $('.track');
    if (track && lenis) lenis.on('scroll', function (e) { var v = Math.min(Math.abs(e.velocity || 0), 40); track.style.animationDuration = (28 - v * 0.4) + 's'; });
  }

  /* count-up stats */
  $$('.stats b').forEach(function (b) {
    var n = +b.dataset.n; var o = { v: 0 };
    ScrollTrigger.create({ trigger: b, start: 'top 90%', once: true, onEnter: function () { gsap.to(o, { v: n, duration: 1.6, ease: 'power2.out', onUpdate: function () { b.textContent = Math.round(o.v); } }); } });
  });
  if (reduce) $$('.stats b').forEach(function (b) { b.textContent = b.dataset.n; });

  /* magnetic nav button (desktop only) */
  if (window.matchMedia('(hover:hover)').matches && !reduce) {
    $$('.nav-cta, .pill.solid').forEach(function (b) {
      var qx = gsap.quickTo(b, 'x', { duration: 0.4, ease: 'power3' }), qy = gsap.quickTo(b, 'y', { duration: 0.4, ease: 'power3' });
      b.addEventListener('mousemove', function (e) { var r = b.getBoundingClientRect(); qx((e.clientX - r.left - r.width / 2) * 0.25); qy((e.clientY - r.top - r.height / 2) * 0.35); });
      b.addEventListener('mouseleave', function () { qx(0); qy(0); });
    });
  }
  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
