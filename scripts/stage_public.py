"""Build an allowlisted Pages artifact without backend/admin/test sources."""
from pathlib import Path
import shutil

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "_site"
FILES = [
    "index.html", "manifest.webmanifest", "sw.js", "booking-widget.html",
    "pwa-updates.js", "cabinet-config.js", "cabinet-api.js", "cabinet-demo.js", "doctor-cabinet.js", "doctor-cabinet.css",
    "patient-cabinet.js", "patient-cabinet.css", ".nojekyll",
    "data/doctors.json",
]
if OUT.exists():
    shutil.rmtree(OUT)
OUT.mkdir()
for relative in FILES:
    source = ROOT / relative
    if not source.is_file():
        raise SystemExit(f"Required public file missing: {relative}")
    target = OUT / relative
    target.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(source, target)
# Medication PWA; isolated from the clinic root PWA.
medcab = ROOT / "lekarstvenny-kabinet"
if not (medcab / "index.html").is_file() or not (medcab / "sw.js").is_file():
    raise SystemExit("Medication PWA files missing")
shutil.copytree(medcab, OUT / "lekarstvenny-kabinet", ignore=shutil.ignore_patterns("README.md", ".nojekyll"))

# Public recruitment catalog: single-file standalone HTML, isolated from the clinic app.
medtalent = ROOT / "medtalent" / "index.html"
if medtalent.is_file():
    (OUT / "medtalent").mkdir(exist_ok=True)
    shutil.copy2(medtalent, OUT / "medtalent" / "index.html")

for relative in ("icons", "assets/doctors"):
    source = ROOT / relative
    if not source.is_dir():
        raise SystemExit(f"Required public assets missing: {relative}")
    shutil.copytree(source, OUT / relative)
# The original template remains available to the separate clinic build.
# Retain the public demo at a distinct URL, including its local browser data.
import re
import subprocess
from PIL import Image
(OUT / "index.html").rename(OUT / "cabinet.html")
v = ROOT / "vd18"
shutil.copy2(v / "home.html", OUT / "index.html")
shutil.copy2(v / "worker.js", OUT / "sw.js")
subprocess.run(["node", "--check", str(OUT / "sw.js")], check=True)
html = (OUT / "index.html").read_text(encoding="utf-8")
assets = set(re.findall(r"vd18/[a-f0-9]{20}\.(?:webp|woff)", html))
if len(assets) != 75 or "vd18/mark.png" not in html:
    raise SystemExit("Unexpected public asset manifest")
(OUT / "vd18").mkdir()
for relative in sorted(assets | {"vd18/mark.png"}):
    src = ROOT / relative
    if src.is_symlink() or not src.is_file():
        raise SystemExit("Missing public asset " + relative)
    shutil.copy2(src, OUT / relative)
with Image.open(v / "mark.png") as logo:
    for size, name in ((180, "apple-touch-icon"), (192, "icon-192"), (512, "icon-512")):
        logo.resize((size, size), Image.Resampling.LANCZOS).save(OUT / "icons" / (name + ".png"))
# The health committee page is an independent static project.
committee = ROOT / "komitet-zdravoohraneniya"
committee_out = OUT / "komitet-zdravoohraneniya"
committee_files = (
    "assets/Manrope-OFL.txt",
    "assets/adamova.webp",
    "assets/akulenak.webp",
    "assets/association-icon.png",
    "assets/association-mark.webp",
    "assets/lashchinina.webp",
    "assets/manrope-variable.woff",
    "assets/moscow-panorama.webp",
    "assets/nikolaishin.webp",
    "assets/pleshakov.webp",
    "assets/tkachenko.webp",
    "assets/voronin.webp",
    "index.html",
    "privacy.html",
    "site.js",
    "style.css",
)
for relative in committee_files:
    source = committee / relative
    if source.is_symlink() or not source.is_file():
        raise SystemExit(f"Missing public committee asset: {relative}")
    target = committee_out / relative
    target.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(source, target)

if any(OUT.rglob("*.php")):
    raise SystemExit("Server source must never be deployed to Pages")
print("Public Pages artifact prepared:", OUT)
