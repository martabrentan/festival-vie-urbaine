/* =========================================================
   Festival de la vie urbaine – interactions
   ========================================================= */

/* ---------- Places full? ----------
   When an activity is full, change false to true and upload the site again.
   The "Register here" button turns grey and says "Full":
   a click opens a short message with the link to the waiting list. */
var FULL = {
  friday: false,
  weekend: false,
  writing: false,
  children: false
};

/* Waiting list: people write to this address */
var WAITING_LIST_EMAIL = "grazioliaurora@gmail.com";

/* Name of each activity, used in the email subject */
var ACTIVITY_NAMES = {
  friday: "Friday 26/02",
  weekend: "Saturday 27/02 and Sunday 28/02",
  writing: "Reading and creative writing workshop, 06/03",
  children: "The right to the city, 13/03"
};

/* Interface words in the three languages */
var UI = {
  en: { full: "Full", synopsis: "Synopsis ", close: "Close synopsis ", more: "Read more", less: "Read less" },
  fr: { full: "Complet", synopsis: "Synopsis ", close: "Fermer le synopsis ", more: "Lire la suite", less: "Réduire" },
  nl: { full: "Volzet", synopsis: "Synopsis ", close: "Synopsis sluiten ", more: "Lees meer", less: "Minder" }
};

(function () {
  var root = document.documentElement;
  var ui = UI[root.lang] || UI.en;
  var body = document.body;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  root.classList.add("js");

  /* ---------- Opening ----------
     First visit only: the curtain opens on the page.
     Later visits: the page appears straight away.
     ?intro=1 in the address shows the curtain again (for demos). */
  var intro = document.getElementById("intro");
  var force = /[?&]intro=1/.test(location.search);
  var curtainSeen = false;

  try {
    curtainSeen = localStorage.getItem("curtainSeen") === "1";
  } catch (e) {}

  function ready() {
    setTimeout(function () {
      body.classList.add("is-ready");
      document.dispatchEvent(new Event("festival:ready"));
    }, 50);
  }

  function openIntro() {
    if (body.classList.contains("is-open")) {
      return;
    }
    body.classList.remove("is-loading");
    body.classList.add("is-open");
    setTimeout(ready, 500);
    setTimeout(function () {
      if (intro) {
        intro.remove();
      }
    }, 1600);
  }

  if (!intro || reduced || root.classList.contains("a11y-on") || (curtainSeen && !force)) {
    if (intro) {
      intro.remove();
    }
    body.classList.remove("is-loading");
    ready();
  } else {
    try {
      localStorage.setItem("curtainSeen", "1");
    } catch (e) {}
    body.classList.add("intro-curtain-only");
    intro.addEventListener("click", openIntro);
    setTimeout(openIntro, 450);
  }

  /* ---------- Filter by day ---------- */
  var state = { day: "all" };
  var pills = document.querySelectorAll(".pill");
  var blocks = document.querySelectorAll(".fx[data-days]");

  function render() {
    body.setAttribute("data-day", state.day);

    pills.forEach(function (pill) {
      var on = state.day === pill.getAttribute("data-value");
      pill.classList.toggle("is-active", on);
      pill.setAttribute("aria-pressed", on ? "true" : "false");
    });

    var apply = function () {
      blocks.forEach(function (block) {
        var days = block.getAttribute("data-days").split(" ");
        block.hidden = !(state.day === "all" || days.indexOf(state.day) > -1);
      });
    };

    if (window.festivalFlip) {
      window.festivalFlip(blocks, apply);
    } else {
      apply();
    }
  }

  pills.forEach(function (pill) {
    pill.addEventListener("click", function () {
      state.day = pill.getAttribute("data-value");
      render();
    });
  });

  /* ---------- Film tickets: synopsis ---------- */
  document.querySelectorAll(".syn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var ticket = btn.closest(".ticket");
      var open = ticket.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      btn.firstChild.nodeValue = open ? ui.close : ui.synopsis;
    });
  });

  /* ---------- Biographies: "Read more" on phones ---------- */
  var phone = window.matchMedia("(max-width: 760px)");

  document.querySelectorAll(".teacher > p, .educator > p").forEach(function (bio) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "bio-more";
    btn.textContent = ui.more;
    btn.setAttribute("aria-expanded", "false");
    bio.insertAdjacentElement("afterend", btn);

    btn.addEventListener("click", function () {
      var open = bio.classList.toggle("is-open");
      btn.textContent = open ? ui.less : ui.more;
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      if (window.ScrollTrigger) {
        window.ScrollTrigger.refresh();
      }
    });

    function check() {
      bio.classList.toggle("bio-clamp", phone.matches);
      btn.hidden = !phone.matches || (!bio.classList.contains("is-open") && bio.scrollHeight <= bio.clientHeight + 2);
    }

    check();
    phone.addEventListener("change", check);
    window.addEventListener("load", check);
  });

  /* ---------- Places full: waiting list message ---------- */
  var dialog = document.querySelector(".full-dialog");
  var waitLink = document.querySelector(".full-dialog .btn");

  function openDialog(activity) {
    var subject = "Waiting list – " + (ACTIVITY_NAMES[activity] || "Festival de la vie urbaine");
    waitLink.setAttribute("href", "mailto:" + WAITING_LIST_EMAIL + "?subject=" + encodeURIComponent(subject));

    if (dialog.showModal) {
      dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
    }
  }

  document.querySelectorAll("[data-close-dialog]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      dialog.close();
    });
  });

  dialog.addEventListener("click", function (e) {
    if (e.target === dialog) {
      dialog.close();
    }
  });

  document.querySelectorAll("[data-activity]").forEach(function (btn) {
    if (!FULL[btn.getAttribute("data-activity")]) {
      return;
    }
    btn.classList.add("is-full");
    btn.textContent = ui.full;
    btn.removeAttribute("target");
    btn.addEventListener("click", function (e) {
      e.preventDefault();
      openDialog(btn.getAttribute("data-activity"));
    });
  });

  /* ---------- Back to top ---------- */
  var toTop = document.querySelector(".to-top");
  var hero = document.querySelector(".hero");

  function checkTop() {
    toTop.classList.toggle("is-visible", window.scrollY > hero.offsetHeight * 0.8);
  }

  window.addEventListener("scroll", checkTop, { passive: true });
  checkTop();

  toTop.addEventListener("click", function (e) {
    e.preventDefault();
    window.scrollTo({
      top: 0,
      behavior: reduced ? "auto" : "smooth"
    });
  });

  /* ---------- Hero title: the photo shows through the letters ---------- */
  function fitTitleImage() {
    var heroBox = hero.getBoundingClientRect();
    document.querySelectorAll(".hero-title").forEach(function (title) {
      var box = title.getBoundingClientRect();
      title.style.backgroundSize = "auto, " + heroBox.width + "px " + heroBox.height + "px";
      title.style.backgroundPosition = "0 0, " + (heroBox.left - box.left) + "px " + (heroBox.top - box.top) + "px";
    });
  }

  window.addEventListener("resize", fitTitleImage);
  document.addEventListener("festival:ready", function () {
    setTimeout(fitTitleImage, 60);
  });
  if (document.fonts) {
    document.fonts.ready.then(fitTitleImage);
  }
  fitTitleImage();

  /* ---------- Accessible version ---------- */
  var a11yBtn = document.querySelector(".a11y-toggle");

  function syncA11y() {
    a11yBtn.setAttribute("aria-pressed", root.classList.contains("a11y-on") ? "true" : "false");
  }

  a11yBtn.addEventListener("click", function () {
    var on = root.classList.toggle("a11y-on");
    syncA11y();
    document.dispatchEvent(new CustomEvent("festival:a11y", { detail: { on: on } }));
    try {
      localStorage.setItem("a11y", on ? "on" : "off");
    } catch (e) {}
  });

  syncA11y();
})();
