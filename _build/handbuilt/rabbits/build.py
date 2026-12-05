# Assemble /rabbits1250/index.html from t1250.src.html plus the shared sections of /rabbits750/index.html.
import os, re
R = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(R, "../../.."))
sig = open(os.path.join(ROOT, "rabbits750/index.html")).read().split("\n")
def line(pat):
    hits = [l for l in sig if pat in l]; assert len(hits) == 1, pat; return hits[0]
def block(start, end):
    i = next(n for n, l in enumerate(sig) if start in l); j = next(n for n in range(i, len(sig)) if end in sig[n]); return "\n".join(sig[i:j + 1])
mark = re.search(r'<span class="mk">(<svg.*?</svg>)</span>', line('<a class="wm"') if any('<a class="wm"' in l and '<svg' in l for l in sig) else "\n".join(sig)).group(1)
shared = block('id="find"', '</section>') + "\n\n" + block('id="want"', '</section>') + "\n\n" + block('id="sell"', '</section>') + "\n\n" + block('id="reviews"', '</section>') + "\n\n" + block('id="visit"', '</section>')
foot = block('<footer class="foot">', '</footer>') + "\n\n" + block('<dialog class="lb"', '</dialog>')
src = open(os.path.join(R, "t1250.src.html")).read()
for k, v in {"@@ICON@@": line('<link rel="icon"'), "@@LD@@": line("application/ld+json"), "@@MARK@@": mark, "@@SHARED@@": shared, "@@FOOT@@": foot, "@@COUNT@@": line("/*nds-count*/")}.items():
    assert src.count(k) == 1, k; src = src.replace(k, v)
assert "@@" not in src
open(os.path.join(ROOT, "rabbits1250/index.html"), "w").write(src)
print("ok", len(src))
