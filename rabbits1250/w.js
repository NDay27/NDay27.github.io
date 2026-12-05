// Immersive plan: scroll to walk through the shop, one real photo per stop.
(function () {
  var d = document, walk = d.getElementById("walk");
  if (!walk) return;
  var IMG = "/rabbits300/img/";
  // [photo, title, line, hotspots [x%, y%, label, labelOnLeft]]
  var S = [
    ["decal", "The window on Main Street", "Look for the rabbit in his sunglasses.", [[24, 52, "That's the rabbit"]]],
    ["counter", "The glass case", "Singles and graded cards up front. That's a Butkus 51 on the wall.", [[50, 17, "Butkus 51 jersey"], [44, 56, "Singles & graded cards"]]],
    ["register", "The counter", "Pay, trade and talk cards. The sign says it all.", [[40, 77, "Life is better with football"], [62, 33, "Boxes behind the counter", 1]]],
    ["boxes", "The box wall", "Sealed boxes and packs, to rip here or take home.", [[50, 45, "Sealed boxes & packs"]]],
    ["binders", "Binders and lots", "Flip through binders. Vintage toy trucks keep watch up top.", [[72, 12, "Vintage toy trucks", 1], [70, 36, "Binders", 1], [42, 55, "Boxed lots"]]],
    ["corner", "The corner", "Collectibles up high, the card table down low.", [[30, 15, "Collectibles up top"], [66, 58, "Corner shelves", 1], [14, 88, "The card table"]]],
    ["table", "Pull up a stool", "The card table. Reviewers mention the community feel most.", [[52, 60, "The card table"], [26, 80, "Pull up a stool"]]],
    ["supplies", "More boxes", "Stacks of card boxes on every shelf.", [[50, 57, "Card boxes"]]],
    ["pegboard", "The pegboard wall", "Hanging packs. One last look before you head out.", [[55, 55, "Hanging packs"]]]
  ];
  var N = S.length, host = d.getElementById("scenes"), rail = d.getElementById("rail");
  var cst = d.getElementById("cst"), cti = d.getElementById("cti"), csu = d.getElementById("csu");
  var intro = d.getElementById("intro"), cue = d.getElementById("cue"), capt = d.getElementById("capt");
  walk.style.setProperty("--n", N);
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  function srcs(k) {
    if (k === "decal") return { src: IMG + "decal-476.webp", set: "", amb: IMG + "decal-476.webp", w: 476, h: 290 };
    return { src: IMG + k + "-1200.webp", set: IMG + k + "-600.webp 600w, " + IMG + k + "-1200.webp 1200w", amb: IMG + k + "-600.webp", w: 600, h: 800 };
  }
  var els = S.map(function (s, i) {
    var u = srcs(s[0]), sc = d.createElement("div");
    sc.className = "sc" + (i === 0 ? " first" : "");
    var hs = s[3].map(function (h) {
      return '<span class="hs' + (h[3] ? " l" : "") + '" style="left:' + h[0] + "%;top:" + h[1] + '%"><span>' + h[2] + "</span></span>";
    }).join("");
    sc.innerHTML = '<div class="amb"></div><div class="fr' + (u.set ? "" : " land") + '"><img alt="' + s[1] + ". " + s[2] + '" width="' + u.w + '" height="' + u.h + '" decoding="async"' +
      (u.set ? ' sizes="(max-width:760px) 92vw, 640px"' : "") + ">" + hs + '</div><p class="cap2"><b>' + s[1] + "</b>" + s[2] + "</p>";
    host.appendChild(sc);
    var li = d.createElement("li"), b = d.createElement("button");
    b.type = "button"; b.innerHTML = "<i></i>"; b.setAttribute("aria-label", "Stop " + (i + 1) + ": " + s[1]);
    b.addEventListener("click", function () { go(i); });
    li.appendChild(b); rail.appendChild(li);
    return { sc: sc, img: sc.querySelector("img"), amb: sc.querySelector(".amb"), u: u, btn: b, loaded: false };
  });
  function load(i) {
    var e = els[i];
    if (!e || e.loaded) return;
    e.loaded = true;
    if (e.u.set) e.img.srcset = e.u.set;
    e.img.src = e.u.src;
    e.amb.style.backgroundImage = "url(" + e.u.amb + ")";
  }
  load(0); load(1);

  if (reduce || !("requestAnimationFrame" in window)) {
    walk.classList.add("static");
    els.forEach(function (e, i) { load(i); e.img.loading = "lazy"; });
    return;
  }

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function span() { return Math.max(1, walk.offsetHeight - innerHeight); }
  function go(i) {
    var y = walk.getBoundingClientRect().top + scrollY + span() * (i / (N - 1)) + 2;
    if (window.RBlenis) window.RBlenis.scrollTo(y, { duration: 1.2 });
    else scrollTo({ top: y, behavior: "smooth" });
  }

  var cur = -1, ticking = false, lastF = -9;
  function paint() {
    ticking = false;
    var r = walk.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    var f = clamp(-r.top / span(), 0, 1) * (N - 1);
    if (Math.abs(f - lastF) < 0.0005) return;
    lastF = f;
    for (var i = 0; i < N; i++) {
      var e = els[i], dx = f - i, o;
      // later stops fade in over earlier ones; an earlier stop stays solid until it is covered
      if (dx >= 0) o = dx < 1 ? 1 : 0;
      else o = clamp(dx * 2.2 + 1.5, 0, 1);
      if (i === 0) o = clamp(1 - (f - 0.15) / 0.4, 0, 1); // the window shot is framed differently, so it fades out instead of being covered
      e.sc.style.opacity = o;
      e.sc.style.visibility = o > 0 ? "visible" : "hidden";
      e.sc.style.setProperty("--z", (1.03 + 0.07 * clamp(dx, -1, 1)).toFixed(4));
      e.sc.classList.toggle("on", Math.abs(dx) < 0.32);
      if (Math.abs(dx) < 2.5) load(i);
    }
    var k = Math.round(f);
    if (k !== cur) {
      cur = k;
      cst.textContent = "Stop " + (k + 1) + " of " + N;
      cti.textContent = S[k][1];
      csu.textContent = S[k][2];
      els.forEach(function (e, i) { if (i === k) e.btn.setAttribute("aria-current", "step"); else e.btn.removeAttribute("aria-current"); });
    }
    var io = clamp(1 - f / 0.45, 0, 1);
    intro.style.opacity = io;
    intro.style.transform = "translateY(" + (-(1 - io) * 30).toFixed(1) + "px)";
    cue.style.opacity = io;
    capt.classList.toggle("hide", f < 0.35);
  }
  function req() { if (!ticking) { ticking = true; requestAnimationFrame(paint); } }
  addEventListener("scroll", req, { passive: true });
  addEventListener("resize", function () { lastF = -9; req(); });
  paint();
})();
