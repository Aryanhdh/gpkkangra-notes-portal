#!/usr/bin/env python3
"""Regenerate sitemap.xml from data/catalog.json.

The site itself needs no build step; this is a convenience so search engines
see every department, semester and subject URL. Run it after editing the
catalog:

    python tools/build-sitemap.py
"""

import json
import pathlib
import datetime

ROOT = pathlib.Path(__file__).resolve().parent.parent
BASE = "https://aryanhdh.github.io/gpkkangra-notes-portal"

STATIC = [
    ("index.html", "1.0", "weekly"),
    ("browse.html", "0.9", "weekly"),
    ("about.html", "0.5", "monthly"),
    ("contribute.html", "0.5", "monthly"),
]


def main() -> None:
    catalog = json.loads((ROOT / "data" / "catalog.json").read_text(encoding="utf-8"))
    today = datetime.date.today().isoformat()

    urls = [(f"{BASE}/{path}", prio, freq) for path, prio, freq in STATIC]

    for dept in catalog["departments"]:
        urls.append((f"{BASE}/browse.html?dept={dept['id']}", "0.8", "weekly"))
        for sem in dept["semesters"]:
            urls.append(
                (f"{BASE}/browse.html?dept={dept['id']}&amp;sem={sem['n']}", "0.7", "weekly")
            )
            for subject in sem["subjects"]:
                urls.append((
                    f"{BASE}/subject.html?dept={dept['id']}"
                    f"&amp;sem={sem['n']}&amp;sub={subject['id']}",
                    "0.6",
                    "monthly",
                ))

    body = "\n".join(
        f"  <url>\n"
        f"    <loc>{loc}</loc>\n"
        f"    <lastmod>{today}</lastmod>\n"
        f"    <changefreq>{freq}</changefreq>\n"
        f"    <priority>{prio}</priority>\n"
        f"  </url>"
        for loc, prio, freq in urls
    )

    xml = (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        f"{body}\n"
        "</urlset>\n"
    )

    (ROOT / "sitemap.xml").write_text(xml, encoding="utf-8", newline="\n")
    print(f"sitemap.xml written with {len(urls)} URLs")


if __name__ == "__main__":
    main()
