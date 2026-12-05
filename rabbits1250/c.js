// Immersive plan: make your own Rabbit's card. A foil card in 3D (three.js), with a flat fallback.
// Uploaded photos stay in the browser. Nothing is sent anywhere.
const d = document, view = d.getElementById("view");
if (view) main();

function main() {
  const IMG = "/rabbits300/img/";
  const COLORS = [["Rabbit red", "#d3202f"], ["Navy", "#1d2d4f"], ["Forest", "#1f5a3a"], ["Gold", "#d6a536"], ["Purple", "#4a2b78"], ["Black", "#1a1512"]];
  const PICS = [["counter", "The glass case"], ["table", "The card table"], ["register", "The counter"], ["corner", "The corner"]];
  const SPORTS = ["Football", "Basketball", "Baseball", "Collector"];
  const $ = (id) => d.getElementById(id);
  const nameIn = $("c-name"), numIn = $("c-num"), sportIn = $("c-sport"), sw = $("sw"), pics = $("pics"), toast = $("toast"), vload = $("vload"), vhint = $("vhint");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- state, with a shared link filling it in ----------
  const q = new URLSearchParams(location.search);
  const st = {
    name: clean(q.get("n") || nameIn.value, 18),
    num: (q.get("no") || numIn.value).replace(/\D/g, "").slice(0, 2) || "21",
    sport: SPORTS.indexOf(q.get("s")) >= 0 ? q.get("s") : "Football",
    color: Math.max(0, Math.min(COLORS.length - 1, parseInt(q.get("c"), 10) || 0)),
    pic: PICS.some((p) => p[0] === q.get("p")) ? q.get("p") : "counter",
    photo: null
  };
  nameIn.value = st.name; numIn.value = st.num; sportIn.value = st.sport;
  function clean(s, n) { return String(s).replace(/[<>]/g, "").slice(0, n); }

  COLORS.forEach((c, i) => {
    const b = d.createElement("button");
    b.type = "button"; b.style.setProperty("--c", c[1]); b.setAttribute("aria-label", c[0]);
    b.setAttribute("aria-pressed", i === st.color ? "true" : "false");
    b.addEventListener("click", () => { st.color = i; [...sw.children].forEach((x, j) => x.setAttribute("aria-pressed", j === i ? "true" : "false")); redraw(); });
    sw.appendChild(b);
  });
  PICS.forEach((p) => {
    const b = d.createElement("button");
    b.type = "button"; b.dataset.p = p[0]; b.setAttribute("aria-label", "Use photo: " + p[1]);
    b.setAttribute("aria-pressed", p[0] === st.pic ? "true" : "false");
    b.innerHTML = '<img src="' + IMG + p[0] + '-600.webp" alt="" width="600" height="800" loading="lazy">';
    b.addEventListener("click", () => { st.pic = p[0]; st.photo = null; markPic(); loadPhoto(); });
    pics.appendChild(b);
  });
  const up = d.createElement("label");
  up.innerHTML = '<input type="file" accept="image/*" aria-label="Use your own photo">Your photo';
  pics.appendChild(up);
  up.querySelector("input").addEventListener("change", (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    const im = new Image();
    im.onload = () => { st.photo = im; st.pic = "own"; markPic(); redraw(); say("Your photo is on the card. It stays on this device."); };
    im.src = URL.createObjectURL(f);
  });
  function markPic() { pics.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.p === st.pic ? "true" : "false")); }

  nameIn.addEventListener("input", () => { st.name = clean(nameIn.value, 18); redraw(); });
  numIn.addEventListener("input", () => { numIn.value = numIn.value.replace(/\D/g, "").slice(0, 2); st.num = numIn.value || "0"; redraw(); });
  sportIn.addEventListener("change", () => { st.sport = sportIn.value; redraw(); });

  // ---------- drawing the card faces ----------
  const W = 1000, H = 1400;
  const front = mk(), back = mk();
  function mk() { const c = d.createElement("canvas"); c.width = W; c.height = H; return c; }
  let shopPhoto = null;
  function loadPhoto() {
    if (st.pic === "own") return;
    const im = new Image();
    im.onload = () => { shopPhoto = im; redraw(); };
    im.src = IMG + st.pic + "-1200.webp";
  }
  function rr(x, y, w, h, r, c) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function light(hex) { const n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; return (r * 299 + g * 587 + b * 114) / 1000 > 150; }
  function fit(c, text, font, max, size) { let s = size; do { c.font = font.replace("@", s); s -= 4; } while (c.measureText(text).width > max && s > 30); return s + 4; }
  function cover(c, im, x, y, w, h) {
    const r = Math.max(w / im.width, h / im.height), iw = im.width * r, ih = im.height * r;
    c.drawImage(im, x + (w - iw) / 2, y + (h - ih) / 2, iw, ih);
  }
  function rabbit(c, cx, cy, s, fill) {
    c.save(); c.translate(cx - 16 * s, cy - 16 * s); c.scale(s, s);
    c.fillStyle = fill; c.beginPath(); c.arc(16, 16, 16, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#fff";
    [[12.3, -14], [19.7, 14]].forEach(([x, a]) => { c.save(); c.translate(x, 9.5); c.rotate(a * Math.PI / 180); c.beginPath(); c.ellipse(0, 0, 2.5, 7, 0, 0, Math.PI * 2); c.fill(); c.restore(); });
    c.beginPath(); c.arc(16, 20.5, 7, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#15110f"; rr(10.3, 18, 5, 3.4, 1.5, c); c.fill(); rr(16.7, 18, 5, 3.4, 1.5, c); c.fill();
    c.fillRect(9.6, 18.7, 12.8, 1.1);
    c.restore();
  }
  function drawFront() {
    const c = front.getContext("2d"), col = COLORS[st.color][1], ink = light(col) ? "#15110f" : "#ffffff";
    c.clearRect(0, 0, W, H);
    rr(0, 0, W, H, 56, c); c.fillStyle = col; c.fill();
    c.save(); rr(0, 0, W, H, 56, c); c.clip();
    c.globalAlpha = 0.09; c.strokeStyle = "#fff"; c.lineWidth = 14;
    for (let i = -H; i < W + H; i += 46) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i - H, H); c.stroke(); }
    c.restore();
    // photo window
    const px = 58, py = 58, pw = W - 116, ph = 1010;
    c.save(); rr(px, py, pw, ph, 26, c); c.clip();
    c.fillStyle = "#2d231d"; c.fillRect(px, py, pw, ph);
    const im = st.pic === "own" ? st.photo : shopPhoto;
    if (im) cover(c, im, px, py, pw, ph);
    const g = c.createLinearGradient(0, py + ph - 260, 0, py + ph); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,.55)");
    c.fillStyle = g; c.fillRect(px, py + ph - 260, pw, 260);
    c.restore();
    c.lineWidth = 8; c.strokeStyle = "#fff"; rr(px, py, pw, ph, 26, c); c.stroke();
    // script badge
    c.save(); c.translate(96, 112); c.rotate(-0.07);
    rr(0, 0, 330, 104, 52, c); c.fillStyle = col; c.fill(); c.lineWidth = 6; c.strokeStyle = "#fff"; c.stroke();
    c.fillStyle = ink; c.font = '76px "Yellowtail", cursive'; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("Rabbit's", 165, 56);
    c.restore();
    // number
    c.beginPath(); c.arc(842, 176, 88, 0, Math.PI * 2); c.fillStyle = col; c.fill(); c.lineWidth = 8; c.strokeStyle = "#fff"; c.stroke();
    c.fillStyle = ink; c.textAlign = "center"; c.textBaseline = "middle"; c.font = '900 104px "Big Shoulders Display", Impact, sans-serif'; c.fillText(st.num || "0", 842, 184);
    // name plate
    const nm = (st.name || "Your Name").toUpperCase();
    c.fillStyle = ink; c.textBaseline = "alphabetic";
    fit(c, nm, '900 @px "Big Shoulders Display", Impact, sans-serif', 860, 168);
    c.fillText(nm, W / 2, 1218);
    c.font = '700 44px "Barlow Condensed", "Arial Narrow", sans-serif';
    if ("letterSpacing" in c) c.letterSpacing = "6px";
    c.globalAlpha = 0.88; c.fillText(st.sport.toUpperCase() + "  ·  MORTON, IL", W / 2, 1290);
    c.globalAlpha = 0.6; c.font = '700 26px "Barlow Condensed", "Arial Narrow", sans-serif'; c.fillText("RABBIT'S SPORTS CARDS & COLLECTIBLES", W / 2, 1352);
    c.globalAlpha = 1; if ("letterSpacing" in c) c.letterSpacing = "0px";
  }
  function drawBack() {
    const c = back.getContext("2d"), col = COLORS[st.color][1], ink = light(col) ? "#15110f" : "#ffffff";
    c.clearRect(0, 0, W, H);
    rr(0, 0, W, H, 56, c); c.fillStyle = col; c.fill();
    rr(40, 40, W - 80, H - 80, 30, c); c.fillStyle = "#f4eee4"; c.fill();
    rr(40, 40, W - 80, 210, 30, c); c.fillStyle = col; c.fill(); c.fillRect(40, 200, W - 80, 50);
    const nm = (st.name || "Your Name").toUpperCase();
    c.fillStyle = ink; c.textAlign = "left"; c.textBaseline = "alphabetic";
    fit(c, nm, '900 @px "Big Shoulders Display", Impact, sans-serif', 640, 110);
    c.fillText(nm, 90, 186);
    c.textAlign = "right"; c.font = '900 110px "Big Shoulders Display", Impact, sans-serif'; c.fillText("#" + (st.num || "0"), W - 90, 186);
    rabbit(c, W / 2, 470, 8.4, col);
    const rows = [["Card shop", "Rabbit's, 142 S Main St"], ["Hometown", "Morton, IL"], ["Sport", st.sport], ["Number", "#" + (st.num || "0")], ["Status", "Rookie card"]];
    c.textBaseline = "middle";
    rows.forEach((r, i) => {
      const y = 770 + i * 92;
      c.fillStyle = i % 2 ? "rgba(21,17,15,.045)" : "rgba(21,17,15,0)"; c.fillRect(90, y - 46, W - 180, 92);
      c.textAlign = "left"; c.fillStyle = "#6d635b"; c.font = '700 38px "Barlow Condensed", "Arial Narrow", sans-serif'; c.fillText(r[0].toUpperCase(), 116, y);
      c.textAlign = "right"; c.fillStyle = "#15110f"; c.font = '600 42px "Barlow", system-ui, sans-serif'; c.fillText(r[1], W - 116, y);
    });
    c.textAlign = "center"; c.fillStyle = col === "#d6a536" ? "#9a6f12" : col; c.font = '72px "Yellowtail", cursive'; c.fillText("Buy · Sell · Trade", W / 2, 1258);
    c.fillStyle = "#6d635b"; c.font = '500 28px "Barlow", system-ui, sans-serif'; c.fillText("Made for fun on the Rabbit's sample site", W / 2, 1320);
  }

  let texF = null, texB = null, flat = null, showBack = false, claimed = false;
  function redraw() {
    drawFront(); drawBack();
    if (texF) { texF.needsUpdate = true; texB.needsUpdate = true; kick(); }
    if (flat) paintFlat();
  }
  function paintFlat() { const c = flat.getContext("2d"); c.clearRect(0, 0, W, H); c.drawImage(showBack ? back : front, 0, 0); }
  function useFlat() {
    if (flat) return;
    flat = mk(); flat.className = "flat"; flat.setAttribute("role", "img"); flat.setAttribute("aria-label", "Your Rabbit's card");
    view.appendChild(flat); vload.remove(); vhint.textContent = "Tap Spin it to see the back"; view.style.cursor = "default";
    paintFlat();
  }

  const fontsReady = (d.fonts && d.fonts.load) ? Promise.all(['900 100px "Big Shoulders Display"', '76px "Yellowtail"', '700 44px "Barlow Condensed"', '600 42px "Barlow"'].map((f) => d.fonts.load(f).catch(() => 0))) : Promise.resolve();
  redraw(); loadPhoto(); fontsReady.then(redraw);

  // ---------- actions ----------
  function say(t) { toast.textContent = t; clearTimeout(say.t); say.t = setTimeout(() => { toast.textContent = ""; }, 5000); }
  $("c-save").addEventListener("click", () => {
    drawFront();
    front.toBlob((b) => {
      if (!b) { say("Could not save on this browser. Try a screenshot."); return; }
      const u = URL.createObjectURL(b), a = d.createElement("a");
      a.href = u; a.download = "rabbits-card-" + ((st.name || "card").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "card") + ".png";
      d.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000);
      say("Saved. Bring it in and show the counter.");
    }, "image/png");
  });
  $("c-share").addEventListener("click", async () => {
    const p = new URLSearchParams({ n: st.name, no: st.num, s: st.sport, c: String(st.color), p: st.pic === "own" ? "counter" : st.pic });
    const url = location.origin + location.pathname + "?" + p.toString() + "#maker";
    const own = st.pic === "own" ? " Your own photo stays on this device, so the link uses a shop photo." : "";
    try { await navigator.clipboard.writeText(url); say("Link copied." + own); }
    catch (e) { prompt("Copy this link:", url); }
  });
  $("c-spin").addEventListener("click", () => {
    if (flat) { showBack = !showBack; paintFlat(); return; }
    vel = 0.3; last = performance.now(); kick();
  });

  // ---------- 3D ----------
  let vel = 0, rotY = -0.35, rotX = 0.06, dragging = false, last = performance.now(), running = false, visible = false, kick = () => {};
  function webgl() { try { const c = d.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch (e) { return false; } }
  if (!webgl()) { useFlat(); return; }
  const io = new IntersectionObserver((es) => {
    es.forEach((e) => {
      visible = e.isIntersecting;
      if (visible && !claimed && !flat) start();
      if (visible) kick();
    });
  }, { rootMargin: "500px 0px" });
  io.observe(view);

  async function start() {
    claimed = true;
    let THREE, RoomEnvironment;
    try {
      THREE = await import("three");
      ({ RoomEnvironment } = await import("three/addons/environments/RoomEnvironment.js"));
    } catch (e) { useFlat(); return; }
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
    const cv = renderer.domElement; cv.className = "gl"; cv.setAttribute("aria-hidden", "true");
    view.insertBefore(cv, view.firstChild);
    const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
    cam.position.set(0, 0, 8.1);
    const pm = new THREE.PMREMGenerator(renderer);
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    const key = new THREE.DirectionalLight(0xffffff, 1.4); key.position.set(3, 4, 5); scene.add(key);

    const cw = 2.5, ch = 3.5, t = 0.035, r = 0.14;
    const shape = new THREE.Shape();
    shape.moveTo(-cw / 2 + r, -ch / 2); shape.lineTo(cw / 2 - r, -ch / 2); shape.quadraticCurveTo(cw / 2, -ch / 2, cw / 2, -ch / 2 + r);
    shape.lineTo(cw / 2, ch / 2 - r); shape.quadraticCurveTo(cw / 2, ch / 2, cw / 2 - r, ch / 2); shape.lineTo(-cw / 2 + r, ch / 2);
    shape.quadraticCurveTo(-cw / 2, ch / 2, -cw / 2, ch / 2 - r); shape.lineTo(-cw / 2, -ch / 2 + r); shape.quadraticCurveTo(-cw / 2, -ch / 2, -cw / 2 + r, -ch / 2);
    const face = new THREE.ShapeGeometry(shape, 10), uv = face.attributes.uv, pos = face.attributes.position;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (pos.getX(i) + cw / 2) / cw, (pos.getY(i) + ch / 2) / ch);
    const mkTex = (cnv) => { const tx = new THREE.CanvasTexture(cnv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); return tx; };
    texF = mkTex(front); texB = mkTex(back);
    const fm = new THREE.MeshPhysicalMaterial({ map: texF, roughness: 0.3, metalness: 0.12, clearcoat: 1, clearcoatRoughness: 0.08, iridescence: 0.55, iridescenceIOR: 1.35, iridescenceThicknessRange: [180, 620] });
    const bm = new THREE.MeshPhysicalMaterial({ map: texB, roughness: 0.55, clearcoat: 0.35, clearcoatRoughness: 0.3 });
    const card = new THREE.Group();
    const f = new THREE.Mesh(face, fm); f.position.z = t / 2 + 0.0008; card.add(f);
    const b = new THREE.Mesh(face, bm); b.rotation.y = Math.PI; b.position.z = -t / 2 - 0.0008; card.add(b);
    const edge = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: t, bevelEnabled: false, curveSegments: 10 }), [new THREE.MeshStandardMaterial({ visible: false }), new THREE.MeshStandardMaterial({ color: 0xece4d8, roughness: 0.45, metalness: 0.2 })]);
    edge.position.z = -t / 2; card.add(edge);
    scene.add(card);

    function size() { const w = view.clientWidth, h = view.clientHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); kick(); }
    new ResizeObserver(size).observe(view); size();

    // drag to turn
    let px = 0, py = 0, idleAt = 0;
    cv.addEventListener("pointerdown", (e) => { dragging = true; px = e.clientX; py = e.clientY; vel = 0; cv.setPointerCapture(e.pointerId); vhint.style.opacity = 0; kick(); });
    cv.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - px, dy = e.clientY - py; px = e.clientX; py = e.clientY;
      const k = 6 / Math.max(200, view.clientWidth);
      rotY += dx * k; vel = dx * k; rotX = Math.max(-0.5, Math.min(0.5, rotX + dy * k * 0.5)); kick();
    });
    const up = () => { dragging = false; idleAt = performance.now(); kick(); };
    cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);

    vload.remove();
    let t0 = performance.now(), frames = 0;
    function tick(now) {
      if (!visible) { running = false; return; }
      const dt = Math.min(48, now - t0) / 16.67; t0 = now;
      if (!dragging) {
        if (Math.abs(vel) > 0.0005) { rotY += vel * dt; vel *= Math.pow(0.965, dt); idleAt = now; }
        else if (now - idleAt > 1800 && !reduce) {
          const base = Math.round(rotY / (Math.PI * 2)) * Math.PI * 2, s = now / 1000;
          rotY += (base + Math.sin(s * 0.7) * 0.42 - rotY) * 0.04 * dt;
          rotX += (Math.sin(s * 0.9) * 0.08 + 0.04 - rotX) * 0.04 * dt;
        }
      }
      card.rotation.set(rotX, rotY, 0);
      key.position.x = 3 + Math.sin(rotY) * 3;
      renderer.render(scene, cam);
      frames++;
      if (reduce && !dragging && Math.abs(vel) < 0.0005 && frames > 2) { running = false; return; }
      requestAnimationFrame(tick);
    }
    kick = () => { if (!running && visible) { running = true; t0 = performance.now(); frames = 0; requestAnimationFrame(tick); } };
    kick();
    window.RBcard = { get rotY() { return rotY; } };
  }
}
