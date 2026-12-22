#!/usr/bin/env python3
"""WCAG contrast calculator. Standard library only.

    python scripts/contrast.py "#5c5c61" "#f2f2f7"
    python scripts/contrast.py "#000" "rgb(255 255 255 / 0.68)"      # translucent: worst case
    python scripts/contrast.py "#000" "#ffffffad" --over "#0066db"   # translucent over a known color

Colors: #rgb, #rgba, #rrggbb, #rrggbbaa, rgb()/rgba(). A translucent background without --over is
measured for any backdrop from black to white. If the text's own brightness falls inside that
range, some backdrop hides it completely, so the worst case is 1:1. Blend modes are not modeled.
Exit code: 0 passes 4.5:1, 1 fails, 2 bad input. Use --min 3 for large text and non-text.
"""
import argparse
import re
import sys


def parse(text):
    s = text.strip().lower()
    m = re.fullmatch(r"#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})", s)
    if m:
        h = m.group(1)
        if len(h) < 6:
            h = "".join(c * 2 for c in h)
        v = [int(h[i:i + 2], 16) for i in range(0, len(h), 2)]
        return (*v[:3], v[3] / 255 if len(v) == 4 else 1.0)
    m = re.fullmatch(r"rgba?\(([^)]*)\)", s)
    if m:
        p = [x for x in re.split(r"[\s,/]+", m.group(1).strip()) if x]
        if len(p) in (3, 4):
            try:
                num = lambda x, top: float(x[:-1]) / 100 * top if x.endswith("%") else float(x)
                c = [num(x, 255) for x in p[:3]] + [num(p[3], 1) if len(p) == 4 else 1.0]
            except ValueError:
                c = None
            if c and all(0 <= x <= 255 for x in c[:3]) and 0 <= c[3] <= 1:
                return tuple(c)
    raise ValueError(f"cannot read color {text!r}")


def over(top, bottom):
    a = top[3]
    return tuple(top[i] * a + bottom[i] * (1 - a) for i in range(3)) + (1.0,)


def luminance(c):
    lin = [x / 255 / 12.92 if x / 255 <= 0.04045 else ((x / 255 + 0.055) / 1.055) ** 2.4 for x in c[:3]]
    return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2]


def ratio(fg, bg):
    """bg must be opaque; a translucent fg is composited over it first."""
    a, b = luminance(over(fg, bg)), luminance(bg)
    return (max(a, b) + 0.05) / (min(a, b) + 0.05)


def main():
    ap = argparse.ArgumentParser(description="WCAG contrast ratio")
    ap.add_argument("foreground")
    ap.add_argument("background")
    ap.add_argument("--over", help="opaque color behind a translucent background")
    ap.add_argument("--min", type=float, default=4.5, help="required ratio (default 4.5)")
    a = ap.parse_args()
    try:
        fg, bg = parse(a.foreground), parse(a.background)
        behind = [parse(a.over)] if a.over else [(0, 0, 0, 1.0), (255, 255, 255, 1.0)]
        if a.over and behind[0][3] < 1:
            raise ValueError("--over must be opaque")
    except ValueError as e:
        print(e, file=sys.stderr)
        return 2
    if bg[3] == 1:
        worst, note = ratio(fg, bg), ""
    else:
        shown_bg = [over(bg, b) for b in behind]
        rs = [ratio(fg, b) for b in shown_bg]
        lighter = {luminance(over(fg, b)) > luminance(b) for b in shown_bg}
        worst = min(rs) if len(lighter) == 1 else 1.0  # text is lighter than one end, darker than the other
        note = f"  over {a.over}" if a.over else f"  worst case (over black {rs[0]:.2f}, over white {rs[1]:.2f})"
    ok = worst >= a.min
    shown = int(worst * 100) / 100  # truncate, so 4.499 never prints as a passing 4.50
    print(f"{shown:.2f}:1  {'PASS' if ok else 'FAIL'} (needs {a.min:g}:1){note}")
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
