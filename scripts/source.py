"""Read the ordered catalog and extract numbered English passages from local HTML."""

import argparse
import json
import re
from pathlib import Path

from bs4 import BeautifulSoup as BS
from bs4 import NavigableString

PROJECT = Path(__file__).resolve().parents[1]
CONTENT = PROJECT / "content"
ASSETS = PROJECT / "assets"
DIST = PROJECT / "dist"
articles = json.loads((CONTENT / "catalog.json").read_text(encoding="utf-8"))
slugs = [a["slug"] for a in articles]
if not slugs or len(slugs) != len(set(slugs)):
    raise ValueError("The catalog must contain unique article slugs")
for item in articles:
    if (
        not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", item["slug"])
        or item["slug"] == "index"
    ):
        raise ValueError(f"Invalid slug: {item['slug']}")
    if item["layout"] not in {"claude", "docs", "research"}:
        raise ValueError(f"Unknown layout: {item['layout']}")
sources = [CONTENT / slug for slug in slugs]
files = [DIST / f"{slug}.html" for slug in slugs]


def is_docs(i):
    return articles[i]["layout"] == "docs"


def is_claude(i):
    return articles[i]["layout"] == "claude"


def parse(i):
    s = BS((sources[i] / "en.html").read_text(encoding="utf-8"), "lxml")
    body = s.select_one('[data-article-body], [class*="__W3addq__content"]')
    areas = [s.article.h1]
    if is_claude(i):
        areas.extend([s.article.header.p])
    boxes = [body] + s.select("article .EaEYjq_Footnotes, article .UxquqW_Section")
    for box in boxes:
        for e in box.select("h2,h3,h4,p,li,figcaption,blockquote,button[role=tab]"):
            if e.name == "blockquote" and e.p:
                continue
            if e.name == "li" and e.select_one("p,h2,h3"):
                continue
            if e.name == "figcaption":
                if e.p:
                    continue
                if e.div:
                    e = e.div
            if not e.get_text(strip=True).replace("\u200d", ""):
                continue
            if re.fullmatch("[0-9. –=+%-]+", e.text):
                continue
            areas.append(e)
    return s, areas


def parts(e):
    tags = {}

    def rec(node):
        if isinstance(node, NavigableString):
            return str(node)
        if node.name in ["ul", "ol"]:
            return ""
        key = str(len(tags) + 1)
        tags[key] = node
        if node.name in ["br", "sup"] or node.svg:
            return f"[{key}/]"
        return f"[{key}]" + "".join(rec(n) for n in node.children) + f"[/{key}]"

    text = "".join(rec(n) for n in e.children).strip()
    return re.sub(r"[\r\n\t]+", " ", text), tags


def numbered_text(elements):
    return "".join(f"{n} {parts(el)[0]}\n" for n, el in enumerate(elements))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("slug", choices=slugs)
    args = parser.parse_args()
    i = slugs.index(args.slug)
    if is_docs(i):
        parser.error("The docs layout uses two separately numbered official templates.")
    _, elements = parse(i)
    print(numbered_text(elements), end="")
