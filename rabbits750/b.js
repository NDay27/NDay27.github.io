// Signature plan: binder gallery + lightbox, "will they have it" finder, want list, sell request with photos and real open times.
(function () {
  var d = document, $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
  var IMG = "/rabbits300/img/";
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches, fine = matchMedia("(pointer:fine)").matches;

  // ---------- binder page + lightbox ----------
  var PH = [
    ["decal", "The window on Main Street. Look for the rabbit.", 1],
    ["counter", "The glass case, with a Butkus 51 jersey on the wall"],
    ["boxes", "A cabinet of sealed boxes and packs"],
    ["register", "The counter. Life is better with football."],
    ["corner", "The corner shelves and the card table"],
    ["binders", "Binders and lots, with vintage trucks up top"],
    ["table", "The card table. Pull up a stool."],
    ["supplies", "More shelves, more boxes"],
    ["pegboard", "The pegboard wall"]
  ];
  function src(p, big) { return IMG + p[0] + (p[2] ? "-476.webp" : (big ? "-1200.webp" : "-600.webp")); }
  var pockets = $("#pockets"), lenis = null;
  if (pockets) PH.forEach(function (p, i) {
    var b = d.createElement("button");
    b.type = "button"; b.className = "pk" + (p[2] ? " wide" : ""); b.style.setProperty("--i", i);
    b.setAttribute("aria-label", "Open photo: " + p[1]);
    b.innerHTML = '<img src="' + src(p) + '" alt="" width="600" height="800"' + (i > 2 ? ' loading="lazy"' : "") + ">";
    b.addEventListener("click", function () { open(i); });
    pockets.appendChild(b);
  });
  var lb = $("#lb"), li = $("#lbimg"), cap = $("#lbcap"), num = $("#lbn2"), at = 0;
  if (lb) {
  function show(i) {
    at = (i + PH.length) % PH.length;
    var p = PH[at];
    li.src = src(p, true); li.alt = p[1]; cap.textContent = p[1]; num.textContent = (at + 1) + " / " + PH.length;
    // warm the next one
    var n = new Image(); n.src = src(PH[(at + 1) % PH.length], true);
  }
  function open(i) { show(i); if (lb.showModal) lb.showModal(); else lb.setAttribute("open", ""); if (lenis) lenis.stop(); }
  $("#lbp").addEventListener("click", function () { show(at - 1); });
  $("#lbn").addEventListener("click", function () { show(at + 1); });
  $("#lbx").addEventListener("click", function () { lb.close(); });
  lb.addEventListener("close", function () { if (lenis) lenis.start(); });
  lb.addEventListener("click", function (e) { if (e.target === lb) lb.close(); });
  lb.addEventListener("keydown", function (e) { if (e.key === "ArrowLeft") show(at - 1); if (e.key === "ArrowRight") show(at + 1); });
  var sx = null;
  lb.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener("touchend", function (e) { if (sx === null) return; var dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 40) show(at + (dx < 0 ? 1 : -1)); sx = null; });
  }
  window.RBopen = function (i) { if (lb) open(i); };

  // ---------- finder ----------
  var I = {
    hand: '<path d="M7 11V5a2 2 0 0 1 4 0v5m0-1V4a2 2 0 0 1 4 0v6m0-3a2 2 0 0 1 4 0v7a7 7 0 0 1-7 7h-1a7 7 0 0 1-6-3.4L3 14a2 2 0 0 1 3.4-2L8 14"/>',
    swap: '<path d="M7 7h13l-4-4M17 17H4l4 4"/>',
    bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>'
  };
  var ITEMS = [
    { t: "Sealed packs & boxes", p: "A full cabinet of sealed boxes and packs to rip at the counter or take home.", img: "boxes", f: "sports sealed", tags: ["They sell"], k: "hobby box retail blaster pack wax break rip" },
    { t: "Singles", p: "Raw singles for your binder or your set. Ask at the counter for a player.", img: "counter", f: "sports", tags: ["Buy", "Sell", "Trade"], k: "rookie rc base insert parallel single card player" },
    { t: "Graded cards", p: "Slabs in the glass case up front. A Google review says $5 to $1,000.", img: "counter", f: "sports graded", tags: ["They sell"], k: "slab psa bgs sgc graded gem mint 10" },
    { t: "PSA grading help", p: "They help with PSA submissions, so you don't have to figure it out alone.", icon: "bolt", f: "graded", tags: ["Service"], k: "psa grading submission sub grade slab" },
    { t: "Binders & lots", p: "Binders and boxed lots to flip through. Good for set builders and kids.", img: "binders", f: "sports", tags: ["They sell"], k: "binder lot bulk commons set kids" },
    { t: "Jerseys & framed pieces", p: "Framed pieces on the walls, like the Butkus 51 jersey behind the case.", img: "register", f: "memo", tags: ["In the shop"], k: "jersey memorabilia bears butkus framed autograph" },
    { t: "Vintage toys", p: "Old toy trucks up on top of the shelves. Ask what's for sale.", img: "binders", f: "memo", tags: ["In the shop"], k: "toy tonka truck vintage collectible" },
    { t: "Pokémon", p: "They buy Pokémon collections. Call to ask what's on the shelf today.", icon: "bolt", f: "poke selling", tags: ["Buy", "Ask about stock"], k: "pokemon pokémon tcg charizard pikachu" },
    { t: "Sell your collection", p: "Football, basketball, baseball and Pokémon. Bring it in or send photos first.", icon: "hand", f: "selling sports poke", tags: ["They buy"], k: "sell selling collection buy cash offer attic shoebox" },
    { t: "Trades", p: "Bring your doubles and trade toward the card you want.", icon: "swap", f: "selling sports poke", tags: ["Trade"], k: "trade trading swap doubles" },
    { t: "The card table", p: "A big table with stools. Room to sort, open packs and talk cards.", img: "table", f: "sports poke", tags: ["In the shop"], k: "table hang out kids family sort" }
  ];
  var box = $("#items"), q = $("#q"), filt = "all";
  if (box) ITEMS.forEach(function (it, i) {
    var el = d.createElement("article");
    el.className = "it"; el.dataset.i = i;
    var vis = it.img ? '<img src="' + IMG + it.img + '-600.webp" alt="" width="64" height="84" loading="lazy">' : '<span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + I[it.icon] + "</svg></span>";
    el.innerHTML = vis + "<div><h3></h3><p></p><div class=\"tg\"></div></div>";
    $("h3", el).textContent = it.t; $("p", el).textContent = it.p;
    it.tags.forEach(function (t) { var s = d.createElement("span"); s.textContent = t; if (/buy|trade/i.test(t)) s.className = "b"; $(".tg", el).appendChild(s); });
    it.hay = (it.t + " " + it.p + " " + it.k + " " + it.tags.join(" ")).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
    it.el = el; box.appendChild(el);
  });
  function run() {
    var v = q.value.trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""), words = v.split(/\s+/).filter(Boolean), n = 0;
    ITEMS.forEach(function (it) {
      var ok = (filt === "all" || it.f.split(" ").indexOf(filt) > -1) && words.every(function (w) { return it.hay.indexOf(w) > -1; });
      it.el.hidden = !ok; if (ok) n++;
    });
    $("#qv").textContent = q.value.trim();
    $("#empty").classList.toggle("on", n === 0);
  }
  if (q) q.addEventListener("input", run);
  $$(".chips button").forEach(function (b) {
    b.addEventListener("click", function () { filt = b.dataset.f; $$(".chips button").forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); run(); });
  });

  // ---------- want list (kept on this device) ----------
  var KEY = "rb-want", list = [];
  try { list = JSON.parse(localStorage.getItem(KEY) || "[]") || []; } catch (e) { list = []; }
  var wl = $("#wl");
  if (wl) (function () {
  function save() { try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) { /* private mode */ } }
  function paint() {
    wl.innerHTML = "";
    list.forEach(function (w, i) {
      var li = d.createElement("li");
      li.innerHTML = '<span class="n">' + (i + 1) + '</span><span><b></b><small></small></span><button type="button" aria-label="Remove"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>';
      $("b", li).textContent = w.c; $("small", li).textContent = w.s + " · " + w.k;
      $("button", li).addEventListener("click", function () { list.splice(i, 1); save(); paint(); });
      wl.appendChild(li);
    });
    $("#wlempty").style.display = list.length ? "none" : "";
    $("#sendlist").hidden = !list.length;
  }
  paint();
  $("#wantadd").addEventListener("submit", function (e) {
    e.preventDefault();
    var c = $("#w-card"), v = c.value.trim(), fld = c.closest(".fld");
    fld.classList.toggle("bad", !v); $(".err", fld).textContent = v ? "" : "Type a player or card.";
    if (!v) { c.focus(); return; }
    list.push({ c: v.slice(0, 80), s: $("#w-sport").value, k: $("#w-kind").value }); save(); paint();
    c.value = ""; c.focus();
  });
  $("#wantsend").__fill = function () {
    var lines = ["Want list from " + $("#w-name").value.trim() + " (" + $("#w-tel").value.trim() + "):"];
    list.forEach(function (w, i) { lines.push((i + 1) + ". " + w.c + " (" + w.s + ", " + w.k.toLowerCase() + ")"); });
    $("#wantmsg").textContent = lines.join("\n");
  };
  })();

  // ---------- sell request: photos, real open times, calendar ----------
  if ($("#sellform")) (function () {
  var pics = $("#s-pics"), thumbs = $("#thumbs"), drop = $("#drop"), count = 0;
  pics.addEventListener("change", function () {
    thumbs.innerHTML = ""; count = 0;
    Array.prototype.slice.call(pics.files || [], 0, 6).forEach(function (f) {
      if (!/^image\//.test(f.type)) return;
      var im = d.createElement("img"); im.alt = "Your photo " + (++count); im.src = URL.createObjectURL(f); thumbs.appendChild(im);
    });
    $("b", drop).textContent = count ? count + " photo" + (count > 1 ? "s" : "") + " added" : "Add photos of your cards";
  });
  ["dragenter", "dragover"].forEach(function (t) { drop.addEventListener(t, function () { drop.classList.add("over"); }); });
  ["dragleave", "drop"].forEach(function (t) { drop.addEventListener(t, function () { drop.classList.remove("over"); }); });

  var day = $("#s-day"), time = $("#s-time"), slots = [];
  function chicago(t) {
    var o = {};
    new Intl.DateTimeFormat("en-US", { timeZone: "America/Chicago", year: "numeric", month: "2-digit", day: "2-digit", weekday: "short" }).formatToParts(t).forEach(function (x) { o[x.type] = x.value; });
    return { y: o.year, m: o.month, d: o.day, wd: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(o.weekday) };
  }
  function buildDays() {
    var H = window.RB ? RB.HOURS : [null, [14, 18], [14, 18], [14, 18], null, [14, 18], [10, 17]];
    var nowT = window.RB ? RB.now().t : 0;
    for (var i = 0; i < 14 && slots.length < 6; i++) {
      var t = new Date(Date.now() + i * 864e5), c = chicago(t), h = H[c.wd];
      if (!h) continue;
      if (i === 0 && nowT > h[1] - 1) continue;
      var label = (i === 0 ? "Today, " : i === 1 ? "Tomorrow, " : "") + new Intl.DateTimeFormat("en-US", { timeZone: "America/Chicago", weekday: i > 1 ? "long" : undefined, month: "short", day: "numeric" }).format(t);
      slots.push({ c: c, h: h, today: i === 0, label: label });
    }
    slots.forEach(function (s, i) { var o = d.createElement("option"); o.value = i; o.textContent = s.label; day.appendChild(o); });
    buildTimes();
  }
  function fmt(x) { var h = Math.floor(x), m = x % 1 ? "30" : "00", ap = h >= 12 ? "PM" : "AM"; return (h % 12 || 12) + ":" + m + " " + ap; }
  function buildTimes() {
    var s = slots[+day.value || 0]; time.innerHTML = "";
    if (!s) return;
    var nowT = window.RB ? RB.now().t : 0;
    for (var x = s.h[0]; x <= s.h[1] - .5; x += .5) {
      if (s.today && x < nowT + .5) continue;
      var o = d.createElement("option"); o.value = x; o.textContent = fmt(x); time.appendChild(o);
    }
  }
  day.addEventListener("change", buildTimes);
  buildDays();

  var f = $("#sellform");
  f.__fill = function (out) {
    var s = slots[+day.value || 0], when = s ? s.label + " at " + fmt(+time.value) : "";
    var v = { name: $("#s-name").value.trim(), tel: $("#s-tel").value.trim(), what: $("#s-what").value + ", " + $("#s-size").value.toLowerCase(), pics: count ? count + " attached" : "none yet", when: when };
    $$("[data-o]", out).forEach(function (dd) { dd.textContent = v[dd.dataset.o]; });
  };
  $("#ics").addEventListener("click", function () {
    var s = slots[+day.value || 0]; if (!s) return;
    var x = +time.value, p = function (n) { return (n < 10 ? "0" : "") + n; };
    var start = s.c.y + s.c.m + s.c.d + "T" + p(Math.floor(x)) + (x % 1 ? "30" : "00") + "00";
    var e = x + .5, end = s.c.y + s.c.m + s.c.d + "T" + p(Math.floor(e)) + (e % 1 ? "30" : "00") + "00";
    var ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Rabbits sample//EN", "BEGIN:VEVENT", "UID:" + Date.now() + "@rabbits-sample", "DTSTAMP:" + new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z",
      "DTSTART;TZID=America/Chicago:" + start, "DTEND;TZID=America/Chicago:" + end, "SUMMARY:Bring cards to Rabbit's", "LOCATION:142 S Main St\\, Morton\\, IL 61550", "DESCRIPTION:Sample booking from a Nolan Day Studio demo site.", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    var a = d.createElement("a"); a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" })); a.download = "Rabbits-visit.ics"; d.body.appendChild(a); a.click(); a.remove();
  });
  })();

  // ---------- map: load only when it is close ----------
  var map = $("#map");
  if (map) (function () {
  function loadMap() {
    if (map.dataset.on) return; map.dataset.on = 1;
    var fr = d.createElement("iframe");
    fr.title = "Map of 142 S Main St, Morton"; fr.loading = "lazy";
    fr.src = "https://www.openstreetmap.org/export/embed.html?bbox=-89.4675%2C40.6072%2C-89.4566%2C40.6120&layer=mapnik&marker=40.6095853%2C-89.4620591";
    map.insertBefore(fr, map.firstChild);
  }
  if ("IntersectionObserver" in window) { var mo = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { loadMap(); mo.disconnect(); } }, { rootMargin: "600px" }); mo.observe(map); } else loadMap();
  })();

  // ---------- motion: Lenis on mouse/trackpad only ----------
  addEventListener("load", function () {
    if (reduce || !fine || !window.Lenis) return;
    lenis = new Lenis({ lerp: .11, smoothWheel: true }); window.RBlenis = lenis;
    (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(0);
    $$('a[href^="#"]').forEach(function (a) {
      a.addEventListener("click", function (e) { var id = a.getAttribute("href"); if (id.length < 2) return; var t = $(id); if (!t) return; e.preventDefault(); lenis.scrollTo(t, { offset: -80 }); });
    });
  });
})();
