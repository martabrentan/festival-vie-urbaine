/* =========================================================
   Custom cursors
   body[data-cursor="viewfinder"] -> camera viewfinder corners (option 1)
   body[data-cursor="spotlight"]  -> projector light (option 2)
   Desktop only (fine pointer), off with reduced motion.
   ========================================================= */
(function () {
  var mode = document.body.getAttribute("data-cursor");
  var fine = window.matchMedia("(pointer: fine)").matches;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!mode || !fine || reduced) {
    return;
  }

  document.documentElement.classList.add("has-cursor", "cursor-" + mode);

  var TARGETS = "a, button, .film, .event, .hot";
  var IMAGES = "img, .hot-img";

  var mouse = { x: -200, y: -200 };
  var pos = { x: -200, y: -200 };

  document.addEventListener("mousemove", function (e) {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });

  /* ---------- Viewfinder ---------- */
  if (mode === "viewfinder") {
    var vf = document.createElement("div");
    vf.className = "vf";
    vf.innerHTML =
      '<span class="vf-c vf-tl"></span>' +
      '<span class="vf-c vf-tr"></span>' +
      '<span class="vf-c vf-bl"></span>' +
      '<span class="vf-c vf-br"></span>' +
      '<span class="vf-dot"></span>';
    document.body.appendChild(vf);

    var box = { x: 0, y: 0, w: 48, h: 48 };
    var target = null;

    document.addEventListener("mouseover", function (e) {
      target = e.target.closest(TARGETS);
      vf.classList.toggle("is-locked", !!target);
    });

    (function loop() {
      var goal;

      if (target && document.contains(target)) {
        var r = target.getBoundingClientRect();
        var pad = 12;
        goal = {
          x: r.left - pad,
          y: r.top - pad,
          w: r.width + pad * 2,
          h: r.height + pad * 2
        };
      } else {
        goal = { x: mouse.x - 24, y: mouse.y - 24, w: 48, h: 48 };
      }

      box.x += (goal.x - box.x) * 0.22;
      box.y += (goal.y - box.y) * 0.22;
      box.w += (goal.w - box.w) * 0.22;
      box.h += (goal.h - box.h) * 0.22;

      vf.style.transform = "translate(" + box.x + "px," + box.y + "px)";
      vf.style.width = box.w + "px";
      vf.style.height = box.h + "px";
      vf.style.setProperty("--dx", mouse.x - box.x + "px");
      vf.style.setProperty("--dy", mouse.y - box.y + "px");

      requestAnimationFrame(loop);
    })();
  }

  /* ---------- Projector light ---------- */
  if (mode === "spotlight") {
    var light = document.createElement("div");
    light.className = "spot";
    document.body.appendChild(light);

    var dot = document.createElement("div");
    dot.className = "spot-dot";
    document.body.appendChild(dot);

    var radius = 240;
    var goalR = 240;

    document.addEventListener("mouseover", function (e) {
      var onImg = e.target.closest(IMAGES);
      var onLink = e.target.closest(TARGETS);
      goalR = onImg ? 340 : onLink ? 180 : 240;
      dot.classList.toggle("is-link", !!onLink);
    });

    (function loop() {
      pos.x += (mouse.x - pos.x) * 0.18;
      pos.y += (mouse.y - pos.y) * 0.18;
      radius += (goalR - radius) * 0.12;

      light.style.setProperty("--x", pos.x + "px");
      light.style.setProperty("--y", pos.y + "px");
      light.style.setProperty("--r", radius + "px");
      dot.style.transform = "translate(" + (mouse.x - 5) + "px," + (mouse.y - 5) + "px)";

      requestAnimationFrame(loop);
    })();
  }
})();
