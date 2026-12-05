#!/usr/bin/env python3
"""Builds the three Confectionery sample sites from base.src.html.

    python3 _build/handbuilt/confectionery/build.py            # every tier that has a slot file
    python3 _build/handbuilt/confectionery/build.py 300        # one tier

Facts (hours, phone, flavors, prices) are the ones on theconfectioneryinc.com on 2026-12-05.
Photos are stills from Nolan's own videos taken at the bakery that day.
"""
import html
import json
import pathlib
import re
import sys

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parents[2]
BASE = (HERE / "base.src.html").read_text()

TIERS = {
    "300": {"name": "Essential", "price": "$300", "dir": "confectionery300"},
    "750": {"name": "Signature", "price": "$750", "dir": "confectionery750"},
    "1250": {"name": "Immersive", "price": "$1,250", "dir": "confectionery1250"},
}

# name, price line, teaser, flavors, seasonal flavors, price detail (HTML)
MENU = [
    ("Pies", "$8.90 mini · $18.75 full",
     "Apple, Cherry, Peach, Turtle and 23 more",
     ["Apple", "Apples and Cream", "Apple Blueberry", "Apple Blackberry", "Caramel Apple", "Apricot",
      "Blackberry Sour Cream", "Blueberry", "Cherry", "Cherry Raspberry", "Peach", "Peach Blackberry",
      "Peaches and Cream", "Rhubarb", "Blueberry Rhubarb", "Strawberry Rhubarb", "Tripleberry", "Banana",
      "Butterscotch", "Chocolate", "Creme de Menthe", "Coconut", "Florida Key Lime", "Lemon", "Turtle",
      "Peanut Butter", "Raisin"],
     ["Strawberry", "Pumpkin", "Pecan", "Mince", "Pumpkin Pecan"],
     "<b>Mini $8.90</b> · <b>Full size $18.75</b>. Gold tags are seasonal."),
    ("Cookies", "$11.40 a dozen",
     "Iced Sugar, Chocolate Chip, Snickerdoodle and more",
     ["Iced Sugar", "Crispy Sugar", "Chocolate Chip", "Peanut Butter", "Oatmeal Raisin",
      "Oatmeal Pecan Chocolate Chip", "Pumpkin Chocolate Chip", "Thumbprints", "Sour Cream Chocolate Chip",
      "Double Chocolate Chip", "Snickerdoodle"],
     [],
     "<b>Traditional cookies $11.40 a dozen.</b> Iced sugars <b>$11.40 a half dozen</b>, <b>$22.80 a dozen</b>."),
    ("Coffeecakes", "$15.75",
     "Cinnamon, Pecan, Streusel, Raisin, Walnut",
     ["Cinnamon", "Pecan", "Streusel", "Raisin", "Walnut", "Raisin and Walnut Combo"],
     [],
     "<b>Coffeecakes $15.75.</b> Individuals: cinnamon and fruit filled <b>$2.05 each</b> or <b>$22.50 a dozen</b>, pecan <b>$2.45 each</b>."),
    ("Cakes and cupcakes", "$12 a half dozen",
     "Cupcakes by the dozen, cakes decorated to order",
     ["Cupcakes", "Decorated cakes"],
     [],
     "<b>Cupcakes $12.00 a half dozen</b>, <b>$24.00 a dozen</b>. Decorated cakes are priced by size and decoration, so call us and we will quote it."),
    ("Other favorites", "Call for today's",
     "Bars, brownies and cheesecakes",
     ["Banana Bars", "Pumpkin Bars", "Brownies", "Lemon Bars", "Cheesecake Bars", "Cheesecakes", "Mini Cheesecakes"],
     [],
     "Call <a href=\"tel:+13092638702\"><b>(309) 263-8702</b></a> for pricing and what is in the case today."),
]


def menu_html(open_first=True):
    out = []
    for i, (name, price, teaser, flavors, seasonal, detail) in enumerate(MENU):
        chips = "".join(f"<li>{html.escape(f)}</li>" for f in flavors)
        chips += "".join(f'<li class="s">{html.escape(f)}</li>' for f in seasonal)
        out.append(
            f'\n        <details class="cat"{" open" if open_first and i == 0 else ""}>'
            f'<summary><h3>{html.escape(name)}</h3><span class="pr">{html.escape(price)}</span>'
            f'<span class="pk"><span>{html.escape(teaser)}</span></span></summary>'
            f'<div class="body"><ul class="chips">{chips}</ul><p class="pl2">{detail}</p></div></details>'
        )
    return "".join(out)


def pills(active, live):
    out = []
    for t in ("300", "750", "1250"):
        if t not in live:
            continue
        cur = ' aria-current="page"' if t == active else ""
        out.append(f'<a href="/{TIERS[t]["dir"]}/"{cur}><span class="nm">{TIERS[t]["name"]} </span>{TIERS[t]["price"]}</a>')
    return "".join(out)


def expand(text):
    # {{inc:file}} pulls in a fragment shared by more than one tier (may nest)
    return re.sub(r"\{\{inc:([\w.\-]+)\}\}", lambda m: expand((HERE / m.group(1)).read_text()), text)


def slot(tier, name, default=""):
    p = HERE / f"t{tier}.{name}"
    return expand(p.read_text()) if p.exists() else default


CALLBACK_FORM = """<form class="req rv" id="req" novalidate>
      <h3>Or have us call you</h3>
      <label>Your name<input name="name" autocomplete="name" required></label>
      <label>Phone<input name="phone" type="tel" inputmode="tel" autocomplete="tel" required></label>
      <label>What do you need?<select name="need"><option>Pies</option><option>Cookies</option><option>Coffeecakes</option><option>A decorated cake</option><option>Cupcakes</option><option>Something else</option></select></label>
      <label>Day you need it, and how many<textarea name="more" placeholder="Saturday morning, two apple pies"></textarea></label>
      <button class="btn dark" type="submit">Ask for a call back</button>
      <p class="sent" role="status" aria-live="polite"></p>
      <p class="fine">This is a preview, so nothing is sent yet.</p>
    </form>"""


def build(tier, live):
    nds = slot(tier, "nds.json")
    nds_tag = f'<script type="application/json" id="nds-shop">{json.dumps(json.loads(nds), separators=(",", ":"))}</script>' if nds else ""
    page = BASE
    rep = {
        "@@TIER@@": tier,
        "@@NDS@@": nds_tag,
        "@@CSS@@": slot(tier, "css"),
        "@@PILLS@@": pills(tier, live),
        "@@HEROBTN@@": slot(tier, "herobtn.html", '<a class="btn ghost" href="#menu">See the menu</a>'),
        "@@AFTERHERO@@": slot(tier, "afterhero.html"),
        "@@MENU@@": slot(tier, "menu.html") or menu_html(),
        "@@AFTERMENU@@": slot(tier, "aftermenu.html"),
        "@@ORDERFORM@@": slot(tier, "orderform.html", CALLBACK_FORM),
        "@@JS@@": ("<script>\n" + slot(tier, "js") + "\n</script>") if slot(tier, "js") else "",
    }
    for k, v in rep.items():
        page = page.replace(k, v)
    assert "@@" not in page, [w for w in page.split() if "@@" in w][:5]
    out = ROOT / TIERS[tier]["dir"] / "index.html"
    out.parent.mkdir(exist_ok=True)
    out.write_text(page)
    print("wrote", out.relative_to(ROOT), len(page), "bytes")


if __name__ == "__main__":
    want = sys.argv[1:] or [t for t in TIERS if t == "300" or (HERE / f"t{t}.css").exists()]
    live = [t for t in TIERS if t == "300" or (HERE / f"t{t}.css").exists()]
    for t in want:
        build(t, live)
