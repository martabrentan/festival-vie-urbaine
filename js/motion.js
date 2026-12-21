/* =========================================================
   Festival de la vie urbaine – motion (GSAP)
   Follows the GSAP skills (core, ScrollTrigger, SplitText, Flip)
   and Emil Kowalski's design-engineering rules:
   - strong ease-out on entrances, linear only on constant motion
   - transform and opacity only
   - short staggers (30–80 ms)
   - nothing animates with reduced motion or in the accessible version;
     content is visible without JavaScript
   ========================================================= */
(function () {
  if (!window.gsap) {
    return;
  }

  var root = document.documentElement;
  var body = document.body;

  gsap.registerPlugin(ScrollTrigger, SplitText, Flip);
  gsap.defaults({
    ease: "power3.out",
    duration: 0.8
  });

  var mm = gsap.matchMedia();
  var ctxRef = { motion: false };

  function a11yOn() {
    return root.classList.contains("a11y-on");
  }

  function whenReady(cb) {
    if (body.classList.contains("is-ready")) {
      cb();
    } else {
      document.addEventListener("festival:ready", cb, { once: true });
    }
  }

  function setup() {
    if (a11yOn()) {
      return;
    }
    ctxRef.motion = true;

    /* ---------- Hero: the title is uncovered from the bottom up ----------
       (the letters show the photo, so they move as one block, not letter by letter) */
    gsap.set(".hero-title", {
      clipPath: "inset(100% 0% 0% 0%)",
      y: 60
    });
    gsap.set(".hero-info span, .hero .btn--hero", { autoAlpha: 0, y: 18 });
    gsap.set(".hero-img", { scale: 1.12 });

    var marks = gsap.utils.toArray(".hero-marks path");
    marks.forEach(function (path) {
      var len = path.getTotalLength();
      gsap.set(path, {
        strokeDasharray: len,
        strokeDashoffset: len
      });
    });

    whenReady(function () {
      var tl = gsap.timeline();
      tl.to(".hero-img", {
        scale: 1,
        duration: 2.4,
        ease: "power2.out"
      }, 0)
        .to(".hero-title", {
          clipPath: "inset(0% 0% 0% 0%)",
          y: 0,
          duration: 1.3,
          ease: "power4.out"
        }, 0.1)
        .to(marks, {
          strokeDashoffset: 0,
          duration: 0.35,
          stagger: 0.12,
          ease: "power2.out"
        }, 0.9)
        .to(".hero-info span", {
          autoAlpha: 1,
          y: 0,
          stagger: 0.08
        }, 0.5)
        .to(".hero .btn--hero", {
          autoAlpha: 1,
          y: 0,
          duration: 0.6
        }, 0.85);
    });

    /* Hero photo drifts a little as the page scrolls away */
    gsap.to(".hero-img", {
      yPercent: 10,
      ease: "none",
      scrollTrigger: {
        trigger: ".hero",
        start: "top top",
        end: "bottom top",
        scrub: true
      }
    });

    /* ---------- Big titles: lines rise from a mask on scroll ---------- */
    gsap.utils.toArray(".about .big-title, .filters .big-title, .teachers .big-title, .free-title, .march-title, .march-event-title, .block-title, .loop-title, .partners-title").forEach(function (title) {
      SplitText.create(title, {
        type: "lines",
        mask: "lines",
        linesClass: "split-line",
        autoSplit: true,
        onSplit: function (self) {
          return gsap.from(self.lines, {
            yPercent: 105,
            duration: 1,
            ease: "power4.out",
            stagger: 0.09,
            scrollTrigger: {
              trigger: title,
              start: "top 88%",
              once: true
            }
          });
        }
      });
    });

    /* ---------- Text groups, cards and boxes: fade up in batches ---------- */
    var groups = ".about-cols p, .ticker, .filter-row, .block-sub, .meta, .lead-bold, .agenda, .note, .reg-box, .block-body > *, .teacher, .march-cols p, .educator, .march-text > *, .m-event-head, .m-event-cols p, .m-sub, .m-film, .loop-text, .loop .btn";

    gsap.set(groups, { autoAlpha: 0, y: 28 });
    ScrollTrigger.batch(groups, {
      start: "top 92%",
      once: true,
      onEnter: function (els) {
        gsap.to(els, {
          autoAlpha: 1,
          y: 0,
          stagger: 0.06,
          overwrite: true
        });
      }
    });

    /* ---------- Film tickets: dealt onto the table ---------- */
    gsap.utils.toArray(".ticket").forEach(function (ticket, i) {
      gsap.from(ticket, {
        autoAlpha: 0,
        y: 60,
        rotation: i % 2 ? 1.5 : -1.5,
        duration: 1,
        ease: "power4.out",
        scrollTrigger: {
          trigger: ticket,
          start: "top 90%",
          once: true
        }
      });
    });

    /* ---------- Marker sentence: written left to right ---------- */
    gsap.fromTo(".marker-text", {
      clipPath: "inset(-30% 100% -30% 0%)"
    }, {
      clipPath: "inset(-30% -12% -30% 0%)",
      duration: 1.8,
      delay: 1.5,
      ease: "steps(34)",
      scrollTrigger: {
        trigger: ".marker",
        start: "top 70%",
        once: true
      }
    });

    /* ---------- Partner logos: a soft pop as the band arrives ---------- */
    gsap.from(".partner-set:first-child li", {
      autoAlpha: 0,
      y: 20,
      stagger: 0.07,
      scrollTrigger: {
        trigger: ".partners",
        start: "top 85%",
        once: true
      }
    });

    return function () {
      ctxRef.motion = false;
    };
  }

  document.fonts.ready.then(function () {
    mm.add("(prefers-reduced-motion: no-preference)", setup);
  });

  /* ---------- Filters: Flip between layouts ---------- */
  /* Filter change: the visible blocks fade out, then the chosen ones fade in.
     Nothing overlaps, so no images flash on screen. */
  var filterTl = null;

  window.festivalFlip = function (blocks, apply) {
    if (!ctxRef.motion || a11yOn()) {
      apply();
      return;
    }

    var list = gsap.utils.toArray(blocks);
    var shown = list.filter(function (el) {
      return !el.hidden;
    });

    if (filterTl) {
      filterTl.progress(1).kill();
    }

    filterTl = gsap.timeline({
      onComplete: function () {
        filterTl = null;
      }
    });

    filterTl.to(shown, {
      autoAlpha: 0,
      duration: 0.16,
      ease: "power1.out"
    })
      .add(function () {
        apply();
        gsap.set(list, { clearProps: "opacity,visibility,transform" });
        var next = list.filter(function (el) {
          return !el.hidden;
        });
        gsap.set(next, { autoAlpha: 0, y: 18 });
        ScrollTrigger.refresh();
      })
      .add(function () {
        var next = list.filter(function (el) {
          return !el.hidden;
        });
        gsap.to(next, {
          autoAlpha: 1,
          y: 0,
          duration: 0.4,
          ease: "power2.out",
          stagger: 0.06,
          clearProps: "transform"
        });
      });
  };

  /* Rows inside the weekend block when switching Saturday / Sunday */
  window.festivalRows = function (rows) {
    if (!ctxRef.motion || a11yOn() || !rows.length) {
      return;
    }
    gsap.fromTo(rows, {
      autoAlpha: 0,
      y: 8
    }, {
      autoAlpha: 1,
      y: 0,
      duration: 0.35,
      stagger: 0.04,
      overwrite: true
    });
  };

  /* Accessible version switched on: stop every animation, show everything */
  document.addEventListener("festival:a11y", function (e) {
    if (e.detail && e.detail.on) {
      mm.revert();
      ctxRef.motion = false;
    }
  });
})();
