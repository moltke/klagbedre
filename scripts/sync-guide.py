#!/usr/bin/env python3
"""Hold vejledningen ens alle steder.

VEJLEDNING.md er master. Uden argumenter kopieres den ud til de andre steder.
Med --check ændres intet, og scriptet fejler, hvis en kopi afviger.
"""
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
MASTER = ROOT / "VEJLEDNING.md"
COPIES = [
    ROOT / "skills/klag-bedre/references/VEJLEDNING.md",
    ROOT / "site/vejledning.md",
    ROOT / "site/vejledning.txt",
]
PAGE = ROOT / "site/index.html"
GUIDE = re.compile(r'(<script type="text/plain" id="guide">)(.*?)(</script>)', re.S)


def main() -> int:
    check = "--check" in sys.argv
    text = MASTER.read_text(encoding="utf-8")
    bad = []
    for path in COPIES:
        if path.read_text(encoding="utf-8") != text:
            bad.append(path)
            if not check:
                path.write_text(text, encoding="utf-8")
    page = PAGE.read_text(encoding="utf-8")
    match = GUIDE.search(page)
    if match is None:
        print("Fandt ikke vejledningen i site/index.html", file=sys.stderr)
        return 1
    if match.group(2) != text:
        bad.append(PAGE)
        if not check:
            PAGE.write_text(page[:match.start(2)] + text + page[match.end(2):], encoding="utf-8")
    for path in bad:
        print(("Afviger: " if check else "Opdateret: ") + str(path.relative_to(ROOT)))
    return 1 if (check and bad) else 0


if __name__ == "__main__":
    sys.exit(main())
