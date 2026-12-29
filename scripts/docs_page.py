"""Rebuild the two localized Claude Code docs snapshots and their parallel text.

Each language has its own official source and link targets. Numbered markup is
relative to that language's template, as some phrases change order in Chinese.
"""

from html import escape

from bs4 import BeautifulSoup
from source import files, sources


def page(i, lang, output):
    from render import translate

    doc = BeautifulSoup(
        (sources[i] / f"{lang}.html").read_text(encoding="utf-8"), "lxml"
    )
    units = doc.select("[data-unit]")
    rows = (sources[i] / f"{lang}.txt").read_text(encoding="utf-8").splitlines()
    for tag, row in zip(units, rows, strict=True):
        key, value = row.split(" ", 1)
        assert tag["data-unit"] == key
        translate(tag, value)

    for entry in doc.select("#table-of-contents-content a[href]"):
        entry.string = doc.find(id=entry["href"][1:]).get_text(strip=True)
    name = files[i].with_suffix(".zh.html").name if lang == "zh" else files[i].name
    html = str(doc).replace("viewbox=", "viewBox=")
    (output / name).write_text(html, encoding="utf-8")
    return doc


def table(tag):
    # The original table has a horizontal scrolling wrapper. Use the reader's
    # typography instead of bringing the docs CSS into the parallel template.
    rows = []
    for row in tag.select("tr"):
        cells = "".join(
            f"<{cell.name}>{cell.decode_contents()}</{cell.name}>"
            for cell in row.select("td, th")
        )
        rows.append(f"<tr>{cells}</tr>")
    return (
        '<div class="table-wrap" tabindex="0"><table>'
        + "".join(rows)
        + "</table></div>"
    )


def example(tag):
    title = tag.select_one("[data-component-part=code-block-header-filename]")
    name = title.get_text(strip=True) if title else tag.get("language", "")
    return (
        '<figure class="doc-example"><figcaption>'
        + escape(name)
        + '<button type="button" aria-label="复制代码">复制代码</button></figcaption>'
        + '<pre tabindex="0"><code>'
        + tag.pre.code.decode_contents()
        + "</code></pre></figure>"
    )


def build(i, output):
    """Write offline single-language pages and return content for the main reader."""
    from render import lists, pair

    zh, en = page(i, "zh", output), page(i, "en", output)
    toc = []
    units = [
        pair(
            zh.select_one("#header > .prose p").decode_contents(),
            en.select_one("#header > .prose p").decode_contents(),
            "p doc-lead",
        )
    ]
    for a, b in zip(zh.select("#content > *"), en.select("#content > *"), strict=True):
        assert a.name == b.name
        if b.name in ("h2", "h3"):
            assert a["id"] == b["id"]
            ch, eg = a.get_text(strip=True), b.get_text(strip=True)
            if b.name == "h2":
                toc.append((b["id"], ch, eg))
            block = pair(escape(ch), escape(eg), anchor=b["id"], tag=b.name)
        elif b.name == "span":
            block = pair(a.decode_contents(), b.decode_contents(), "p")
        elif b.name in ("ul", "ol"):
            assert len(a.select("li")) == len(b.select("li"))
            block = lists(a, b)
        elif b.table:
            assert len(a.select("td")) == len(b.select("td"))
            block = pair(table(a), table(b), "doc-table")
        elif b.pre:
            # Both source pages use the same examples, so render once.
            assert a.pre.text == b.pre.text
            block = example(b)
        elif b.has_attr("data-callout-type"):
            kind = b["data-callout-type"]
            content = '[data-component-part="callout-content"]'
            block = pair(
                a.select_one(content).decode_contents(),
                b.select_one(content).decode_contents(),
                f"doc-callout doc-{kind}",
            )
        else:
            raise ValueError(f"Unpaired section: {b.get_text(strip=True)[:50]}")
        units.append(block)
    return "\n".join(units), zh.h1.text, en.h1.text, toc
