#!/usr/bin/env python3
"""Structure check for the apple-fluid-design skill. Run from the repository root:

    python evals/validate.py

Checks SKILL.md frontmatter against the Agent Skills rules, that every file path mentioned in
any Markdown file exists, that every reference/workflow/checklist/example is reachable from
SKILL.md, and that code fences are balanced. Standard library only.
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
errors, warnings = [], []


def frontmatter(text):
    m = re.match(r"^---\n(.*?)\n---\n", text, re.S)
    if not m:
        return None
    data, key = {}, None
    for line in m.group(1).splitlines():
        top = re.match(r"^([A-Za-z_-]+):\s*(.*)$", line)
        if top:
            key, val = top.group(1), top.group(2).strip()
            data[key] = "" if val in (">", "|", ">-", "|-") else val.strip("\"'")
        elif key and line.startswith(" "):
            data[key] = (data[key] + " " + line.strip()).strip()
    return data


skill = ROOT / "SKILL.md"
text = skill.read_text(encoding="utf-8")
fm = frontmatter(text)
if fm is None:
    errors.append("SKILL.md: missing YAML frontmatter")
else:
    name, desc = fm.get("name", ""), fm.get("description", "")
    if not re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", name) or len(name) > 64:
        errors.append(f"SKILL.md: invalid name {name!r}")
    if name != ROOT.name:
        warnings.append(f"name {name!r} differs from directory {ROOT.name!r}")
    if not 1 <= len(desc) <= 1024:
        errors.append(f"SKILL.md: description length {len(desc)} outside 1-1024")
    if re.search(r"[<>]", desc):
        errors.append("SKILL.md: description contains angle brackets")
    print(f"name={name}  description={len(desc)} chars  SKILL.md={len(text.splitlines())} lines")

md_files = sorted(ROOT.rglob("*.md"))
path_re = re.compile(
    r"(?<![\w/.-])((?:references|workflows|checklists|examples|evals|docs|security|scripts)/[\w./-]+\.(?:md|html|json|py|mjs|jpg|png)"
    r"|(?:SKILL|README|ATTRIBUTION|CHANGELOG|CONTRIBUTING)\.md|LICENSE)(?![\w-])"
)
mentioned = {}
for f in md_files:
    body = f.read_text(encoding="utf-8")
    if body.count("```") % 2:
        errors.append(f"{f.relative_to(ROOT)}: unbalanced code fences")
    for m in path_re.finditer(body):
        target = m.group(1)
        mentioned.setdefault(target, set()).add(str(f.relative_to(ROOT)).replace("\\", "/"))
        if not (ROOT / target).exists():
            errors.append(f"{f.relative_to(ROOT)}: broken reference -> {target}")
    # bare sibling references inside references/ (e.g. `typography.md`)
    for m in re.finditer(r"`([a-z-]+\.md)`", body):
        sib = m.group(1)
        if not any((ROOT / d / sib).exists() for d in ("references", "workflows", "checklists", "examples", "security")):
            errors.append(f"{f.relative_to(ROOT)}: unknown file `{sib}`")

# Reachability: walk links starting from SKILL.md
seen, queue = set(), ["SKILL.md"]
while queue:
    cur = queue.pop()
    if cur in seen or not (ROOT / cur).exists() or not cur.endswith(".md"):
        seen.add(cur)
        continue
    seen.add(cur)
    body = (ROOT / cur).read_text(encoding="utf-8")
    queue += [m.group(1) for m in path_re.finditer(body)]
    for m in re.finditer(r"`([a-z-]+\.md)`", body):
        for d in ("references", "workflows", "checklists", "examples", "security"):
            if (ROOT / d / m.group(1)).exists():
                queue.append(f"{d}/{m.group(1)}")
for d in ("references", "workflows", "checklists", "examples", "security"):
    for f in sorted((ROOT / d).glob("*.md")):
        rel = f"{d}/{f.name}"
        if rel not in seen:
            errors.append(f"orphan: {rel} is not reachable from SKILL.md")

evals = ROOT / "evals" / "evals.json"
if evals.exists():
    try:
        scenarios = json.loads(evals.read_text(encoding="utf-8"))["evals"]
        ids = [s["id"] for s in scenarios]
        if len(ids) != len(set(ids)):
            errors.append("evals/evals.json: duplicate scenario ids")
        for s in scenarios:
            fx = s.get("fixture")
            if fx and not (ROOT / fx).is_dir():
                errors.append(f"evals/evals.json: scenario {s['id']} fixture missing -> {fx}")
        print(f"evals.json: {len(scenarios)} scenarios ({sum(1 for s in scenarios if s.get('fixture'))} with fixtures)")
    except Exception as e:  # noqa: BLE001
        errors.append(f"evals/evals.json: {e}")

print(f"{len(md_files)} markdown files, {len(mentioned)} distinct file references checked")
for w in warnings:
    print("WARN ", w)
for e in errors:
    print("ERROR", e)
print("OK" if not errors else f"FAILED ({len(errors)} errors)")
sys.exit(1 if errors else 0)
