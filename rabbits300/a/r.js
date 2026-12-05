// Rabbit's shared behavior: sample bar, live hours (Morton time), save-to-contacts, call bar, reveals, sample forms.
// Hours are the ones on the shop's Google listing (checked Dec 5 2026).
(function () {
  var d = document, root = d.documentElement;
  root.classList.remove("no-js");
  var framed = false;
  try { framed = window.self !== window.top || /[?&]embed=1/.test(location.search); } catch (e) { framed = true; }
  if (framed) root.classList.add("framed");

  // day index 0 = Sunday. [open, close] in 24h hours, null = closed.
  var HOURS = [null, [14, 18], [14, 18], [14, 18], null, [14, 18], [10, 17]];
  var DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  function fmt(h) { var s = h >= 12 ? "PM" : "AM", x = h % 12 || 12; return x + " " + s; }
  function now() {
    try {
      var p = new Intl.DateTimeFormat("en-US", { timeZone: "America/Chicago", weekday: "short", hour: "numeric", minute: "numeric", hour12: false }).formatToParts(new Date());
      var o = {}; p.forEach(function (x) { o[x.type] = x.value; });
      var day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(o.weekday);
      return { day: day, t: (+o.hour % 24) + (+o.minute) / 60 };
    } catch (e) { var n = new Date(); return { day: n.getDay(), t: n.getHours() + n.getMinutes() / 60 }; }
  }
  function status() {
    var n = now(), h = HOURS[n.day];
    if (h && n.t >= h[0] && n.t < h[1]) return { open: true, text: "Open now · until " + fmt(h[1]), short: "Open now" };
    if (h && n.t < h[0]) return { open: false, text: "Opens today at " + fmt(h[0]), short: "Opens " + fmt(h[0]) };
    for (var i = 1; i <= 7; i++) {
      var dd = (n.day + i) % 7;
      if (HOURS[dd]) return { open: false, text: "Closed · opens " + (i === 1 ? "tomorrow" : DAYS[dd]) + " at " + fmt(HOURS[dd][0]), short: "Opens " + (i === 1 ? "tomorrow" : DAYS[dd].slice(0, 3)) };
    }
    return { open: false, text: "Closed", short: "Closed" };
  }
  function paintLive() {
    var s = status();
    d.querySelectorAll("[data-live]").forEach(function (el) {
      el.classList.toggle("open", s.open);
      var t = el.querySelector("span") || el;
      t.textContent = el.hasAttribute("data-short") ? s.short : s.text;
    });
    var today = now().day;
    d.querySelectorAll("tr[data-d]").forEach(function (tr) { tr.classList.toggle("today", +tr.getAttribute("data-d") === today); });
  }
  paintLive(); setInterval(paintLive, 60000);

  // save to contacts
  var VCF = ["BEGIN:VCARD", "VERSION:3.0", "N:;Rabbit's Sports Cards and Collectibles;;;", "FN:Rabbit's Sports Cards and Collectibles", "ORG:Rabbit's Sports Cards and Collectibles",
    "TEL;TYPE=WORK,VOICE:+13092025673", "ADR;TYPE=WORK:;;142 S Main St;Morton;IL;61550;USA", "NOTE:Buy, sell, trade. Mon-Wed 2-6, Fri 2-6, Sat 10-5. Closed Thu and Sun.", "END:VCARD"].join("\r\n");
  d.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("[data-vcard]");
    if (!a) return;
    e.preventDefault();
    var url = URL.createObjectURL(new Blob([VCF], { type: "text/vcard" }));
    var l = d.createElement("a"); l.href = url; l.download = "Rabbits-Sports-Cards.vcf"; d.body.appendChild(l); l.click(); l.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
  });

  // reveals
  var rv = d.querySelectorAll(".rv");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); } }); }, { rootMargin: "0px 0px -8% 0px" });
    rv.forEach(function (el) { io.observe(el); });
  } else rv.forEach(function (el) { el.classList.add("in"); });

  // call bar hides over the footer and over anything marked data-nobar
  var bar = d.querySelector(".callbar");
  if (bar && "IntersectionObserver" in window) {
    var on = new Set();
    var cb = function (es) {
      es.forEach(function (x) { if (x.isIntersecting) on.add(x.target); else on.delete(x.target); });
      bar.classList.toggle("hide", on.size > 0);
    };
    // the footer hides it once it is partly in view; a tall [data-nobar] section (taller than the screen) hides it whenever it is on screen
    var io2 = new IntersectionObserver(cb, { threshold: 0.15 }), io3 = new IntersectionObserver(cb, { threshold: 0 });
    d.querySelectorAll(".foot").forEach(function (h) { io2.observe(h); });
    d.querySelectorAll("[data-nobar]").forEach(function (h) { io3.observe(h); });
  }

  // sample forms: check the fields, show what the shop would get, never send
  d.querySelectorAll("form[data-demo]").forEach(function (f) {
    f.setAttribute("novalidate", "");
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var ok = true, first = null;
      f.querySelectorAll("[required]").forEach(function (inp) {
        var fld = inp.closest(".fld"), v = (inp.value || "").trim(), bad = !v;
        if (inp.type === "tel" && v && v.replace(/\D/g, "").length < 10) bad = true;
        if (fld) { fld.classList.toggle("bad", bad); var er = fld.querySelector(".err"); if (er) er.textContent = bad ? (inp.getAttribute("data-msg") || "Please fill this in.") : ""; }
        if (bad) { ok = false; first = first || inp; }
      });
      if (!ok) { first.focus(); return; }
      var out = d.getElementById(f.getAttribute("data-demo"));
      if (f.__fill) f.__fill(out);
      if (out) { out.classList.add("on"); out.setAttribute("tabindex", "-1"); out.focus({ preventScroll: true }); out.scrollIntoView({ block: "nearest", behavior: "smooth" }); }
      f.classList.add("done");
    });
  });

  window.RB = { HOURS: HOURS, DAYS: DAYS, status: status, now: now, fmt: fmt };
})();
