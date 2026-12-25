#!/usr/bin/env python3
"""Tests for scripts/. Run from the repository root:  python evals/test_scripts.py

The browser tests need Node, playwright-core and a Chromium-based browser. Without them they are
reported as SKIPPED, not passed.
"""
import json
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
failed = 0


def check(name, ok, detail=""):
    global failed
    failed += not ok
    print(("ok    " if ok else "FAIL  ") + name + ("" if ok else f"  {detail}"))


def contrast(*args):
    r = subprocess.run([sys.executable, str(ROOT / "scripts/contrast.py"), *args], capture_output=True, text=True)
    return r.returncode, r.stdout.split(":1")[0]


for args, want in [
    (("#000", "#fff"), (0, "21.00")),
    (("#767676", "#ffffff"), (0, "4.54")),             # the well-known AA boundary grays
    (("#777777", "#ffffff"), (1, "4.47")),
    (("#777", "#fff", "--min", "3"), (0, "4.47")),
    (("rgb(0 0 0 / 50%)", "#fff"), (1, "3.97")),       # translucent text is composited first
    (("#000", "rgb(255 255 255 / 0.68)"), (0, "9.40")),
    (("#0066db", "rgb(255 255 255 / 0.4)"), (1, "1.00")),  # some backdrop hides it completely
    (("#000", "#ffffff80", "--over", "#fff"), (0, "21.00")),
    (("red", "#fff"), (2, "")),
    (("#12", "#fff"), (2, "")),
]:
    got = contrast(*args)
    check(f"contrast {' '.join(args)}", got == want, f"got {got}, want {want}")


def inspect(job):
    page, *extra_args = job.split(" ")
    with tempfile.TemporaryDirectory() as d:
        try:
            r = subprocess.run(["node", str(ROOT / "scripts/inspect-web.mjs"), str(ROOT / page), "--out", d, *extra_args],
                               capture_output=True, text=True, encoding="utf-8", timeout=120)
        except FileNotFoundError:
            return 2, None, "node not found"
        report = Path(d) / "report.json"
        shots = len(list(Path(d).glob("*.png")))
        return r.returncode, (json.loads(report.read_text(encoding="utf-8")) if report.exists() else None), shots if report.exists() else r.stderr.strip()


pages = ["evals/inspect-fixture/broken.html", "examples/demo/dashboard.html", "examples/demo/sheet.html --click #open"]
with ThreadPoolExecutor(3) as pool:
    results = dict(zip(pages, pool.map(inspect, pages)))
code, rep, extra = results[pages[0]]
if rep is None:
    if "not found" in str(extra) or "could start" in str(extra):
        print(f"SKIPPED  browser tests: {extra}")
    else:
        check("inspector runs", False, extra)
else:
    found = [f"{f['level']} {f['check']}: {f['text']}" for f in rep["findings"]]
    for label, *parts in [
        ("accent text on a translucent bar", "FAIL contrast", "accent", "worst case"),
        ("pale text", "FAIL contrast", "pale", "2."),
        ("glass on content", "WARN glass", "card", "does not float"),
        ("glass on glass", "WARN glass", "chip", "glass on glass"),
        ("tiny text", "WARN text size", "tiny"),
        ("20 px target", "FAIL target", "small-btn"),
        ("unnamed button", "FAIL name", "small-btn"),
        ("missing alt", "FAIL name", "img"),
        ("missing lang", "FAIL name", "lang"),
        ("sideways scroll", "FAIL overflow"),
        ("motion under Reduce Motion", "FAIL reduced motion", "spin"),
        ("blur under Reduce Transparency", "FAIL reduced transparency", "bar"),
    ]:
        check(f"finds {label}", any(all(p in f for p in parts) for f in found), found)
    check("does not report passing text", not any("good" in f for f in found), found)
    check("lists the gradient as not measured", any("gradient" in k for k in rep["skips"]), rep["skips"])
    check("text over a drawing is listed, not failed", any("picture" in k for k in rep["skips"]) and not any("Label on drawing" in f for f in found), rep["skips"])
    check("still fails pale text on a solid layer over a drawing", any("Covered pale" in f for f in found), found)
    check("exits 1 on failures, 9 screenshots", code == 1 and extra == 9, (code, extra))
    for page in pages[1:]:
        code, rep, extra = results[page]
        bad = [f["text"] for f in rep["findings"] if f["level"] == "FAIL"] if rep else extra
        check(f"{page} has no failures", code == 0, bad)

print("OK" if not failed else f"FAILED ({failed})")
sys.exit(1 if failed else 0)
